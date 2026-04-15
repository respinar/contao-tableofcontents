<?php

declare(strict_types=1);

/*
 * This file is part of Contao Table of Contents Bundle.
 *
 * (c) Hamid Peywasti
 *
 * @license MIT
 */

namespace Respinar\TableOfContentsBundle\EventListener;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\ResponseEvent;

#[AsEventListener(event: 'kernel.response', method: 'onKernelResponse')]
final class TocResponseListener
{
    public function onKernelResponse(ResponseEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $response = $event->getResponse();
        $content = $response->getContent();

        if ($content === false || !str_contains($content, 'toc__nav')) {
            return;
        }

        $currentUrl = explode('#', $event->getRequest()->getUri())[0];

        $doc = new \DOMDocument('1.0', 'UTF-8');
        libxml_use_internal_errors(true);
        $doc->loadHTML('<?xml encoding="UTF-8"?>' . $content);
        libxml_clear_errors();

        $xpath = new \DOMXPath($doc);
        $tocNavs = $xpath->query("//nav[contains(concat(' ', normalize-space(@class), ' '), ' toc__nav ')]");

        if ($tocNavs === false || $tocNavs->count() === 0) {
            return;
        }

        foreach ($tocNavs as $tocNav) {
            /** @var \DOMElement $tocNav */
            $this->buildToc($doc, $xpath, $tocNav, $currentUrl);
        }

        $html = $doc->saveHTML();
        if ($html !== false) {
            // Remove the XML encoding declaration that DOMDocument prepends
            $html = preg_replace('/<\?xml encoding="UTF-8"\?>/', '', $html, 1);
            $response->setContent($html);
        }
    }

    private function buildToc(\DOMDocument $doc, \DOMXPath $xpath, \DOMElement $tocNav, string $baseUrl): void
    {
        $selectorType = $tocNav->getAttribute('data-selector-type') ?: 'id';
        $articleSelector = $tocNav->getAttribute('data-article-selector') ?: 'main';
        $headingSelector = $tocNav->getAttribute('data-heading-selector') ?: 'h2';

        $headings = $this->findHeadings($doc, $xpath, $selectorType, $articleSelector, $headingSelector);

        if (empty($headings)) {
            $tocNav->setAttribute('style', 'display: none;');
            return;
        }

        $tocOl = $doc->createElement('ol');
        $mainLi = null;
        $subUl = null;
        $isSibling = false;

        $h2Index = 0;
        $h3Index = 1;

        foreach ($headings as $heading) {
            $anchor = $doc->createElement('a');
            $anchor->textContent = $heading->textContent;
            $level = strtoupper($heading->tagName);

            $isNested = ($level === 'H3') && ($mainLi !== null);

            if ($isNested) {
                $elementId = 'toc-' . $h2Index . '-' . $h3Index++;
            } else {
                ++$h2Index;
                $elementId = 'toc-' . $h2Index;
                $h3Index = 1;
            }

            if (!$heading->hasAttribute('id')) {
                $heading->setAttribute('id', $elementId);
            }
            $anchor->setAttribute('href', $baseUrl . '#' . $heading->getAttribute('id'));

            if ($isNested) {
                $subLi = $doc->createElement('li');
                $subLi->appendChild($anchor);

                if (!$isSibling) {
                    $subUl = $doc->createElement('ul');
                    $isSibling = true;
                }
                $subUl->appendChild($subLi);
                $mainLi->appendChild($subUl);
            } else {
                $mainLi = $doc->createElement('li');
                $mainLi->appendChild($anchor);
                $tocOl->appendChild($mainLi);
                $isSibling = false;
                $subUl = null;
            }
        }

        $tocNav->appendChild($tocOl);
    }

    /**
     * @return \DOMElement[]
     */
    private function findHeadings(\DOMDocument $doc, \DOMXPath $xpath, string $selectorType, string $articleSelector, string $headingSelector): array
    {
        if ($selectorType === 'id') {
            $article = $doc->getElementById($articleSelector);
        } else {
            $nodes = $xpath->query("//*[contains(concat(' ', normalize-space(@class), ' '), ' " . $articleSelector . " ')]");
            $article = ($nodes && $nodes->count() > 0) ? $nodes->item(0) : null;
        }

        if ($article === null) {
            return [];
        }

        $headings = [];
        $tagNames = array_map('trim', explode(',', $headingSelector));

        foreach ($tagNames as $tag) {
            $tag = strtolower($tag);
            $nodes = $article->getElementsByTagName($tag);
            foreach ($nodes as $node) {
                $headings[] = $node;
            }
        }

        // Sort headings by their document order (appearance order in the article)
        usort($headings, static function (\DOMElement $a, \DOMElement $b): int {
            return $a->compareDocumentPosition($b) & \DOMNode::DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        });

        return $headings;
    }
}
