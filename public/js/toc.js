/*
 * Table of Contents JS
 */

function toc(tocId, selectorType, articleSelector, headingSelector) {
  const buildToc = () => {
    let article;

    if (selectorType === 'id') {
      article = document.getElementById(articleSelector);
    } else {
      article = document.getElementsByClassName(articleSelector)[0];
    }

    if (!article) {
      return;
    }

    const tocElement = document.getElementById(tocId);
    if (!tocElement) {
      return;
    }

    const headings = Array.from(article.querySelectorAll(headingSelector));
    const totalHeadings = headings.length;

    if (totalHeadings < 1) {
      tocElement.style.display = "none";
      return;
    }

    const tocOl = document.createElement("ol");
    const tocFragment = new DocumentFragment();
    let mainLi = null;
    let subUl = null;
    let isSibling = false;

    let h2Index = 0;
    let h3Index = 1;

    for (const element of headings) {
      const anchor = document.createElement("a");
      anchor.innerText = element.textContent;
      const level = element.nodeName;

      // An H3 with no preceding H2 cannot be nested under a top-level item,
      // so promote it to a top-level entry instead of silently dropping it.
      const isNested = ("H3" === level) && !!mainLi;

      let elementId;

      if (isNested) {
        elementId = "toc-" + h2Index + "-" + h3Index++;
      } else {
        h2Index++;
        elementId = "toc-" + h2Index;
        h3Index = 1;
      }

      // Do not overwrite an existing anchor id on the heading.
      if (!element.id) {
        element.id = elementId;
      }

      // Build from the full current URL so the Contao <base> tag cannot
      // resolve the fragment against the site root (which would send the
      // browser to the homepage). Preserves any existing query string.
      anchor.href = window.location.href.split('#')[0] + "#" + element.id;

      if (isNested) {
        const subLi = document.createElement("li");
        subLi.appendChild(anchor);

        if (!isSibling) {
          subUl = document.createElement("ul");
          isSibling = true;
        }
        subUl.appendChild(subLi);
        mainLi.appendChild(subUl);
      } else {
        mainLi = document.createElement("li");
        mainLi.appendChild(anchor);
        tocFragment.appendChild(mainLi);
        isSibling = false;
        subUl = null;
      }
    }

    tocOl.appendChild(tocFragment);
    tocElement.appendChild(tocOl);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildToc);
  } else {
    buildToc();
  }
}
