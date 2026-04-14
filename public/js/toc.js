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

      let elementId;

      if ("H2" === level) {
        h2Index++;
        elementId = "toc-" + h2Index;
        h3Index = 1;
      } else if ("H3" === level) {
        elementId = "toc-" + h2Index + "-" + h3Index++;
      } else {
        continue;
      }

      element.id = elementId;
      // Build from the full current URL so the Contao <base> tag cannot
      // resolve the fragment against the site root (which would send the
      // browser to the homepage). Preserves any existing query string.
      anchor.href = window.location.href.split('#')[0] + "#" + elementId;

      if ("H3" === level) {
        if (mainLi) {
          const subLi = document.createElement("li");
          subLi.appendChild(anchor);

          if (!isSibling) {
            subUl = document.createElement("ul");
          }
          subUl.appendChild(subLi);
          mainLi.appendChild(subUl);

          isSibling = true;
        }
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
