/*
 ---Table of Contents Js ------
 --- TechinDetail.com ------
*/

function toc(tocId, selectorType, articleSelector, headingSelector) {
  window.addEventListener("DOMContentLoaded", () => {
    let article;

    if (selectorType == 'id') {
      article = document.getElementById(articleSelector);
    } else {
      article = document.getElementsByClassName(articleSelector)[0];
    }

    if (!article) {
      console.warn('Table of Contents: article not found for selector [' + selectorType + '="' + articleSelector + '"]');
      return;
    }

    const toc = document.getElementById(tocId);

    if (!toc) {
      console.warn('Table of Contents: container #' + tocId + ' not found');
      return;
    }

    const headings = article.querySelectorAll(headingSelector);
    const totalHeadings = headings.length;

    let tocOl = document.createElement("ol");
    tocOl.setAttribute('aria-labelledby', tocId + '-heading');

    let tocFragment = new DocumentFragment();
    let mainLi = null;
    let subUl = null;
    let subLi = null;
    let isSibling = false;

    let h2Index = 0;
    let h3Index = 1;

    if (totalHeadings > 1) {
      for (let element of headings) {
        let anchor = document.createElement("a");
        let anchorText = element.textContent;
        anchor.innerText = anchorText;
        let level = element.nodeName;

        let elementId;

        if ("H2" === level) {
          h2Index++;
          elementId = tocId + "-" + h2Index;
          h3Index = 1;
        }
        if ("H3" === level) {
          elementId = tocId + "-" + h2Index + "-" + h3Index++;
        }

        element.id = elementId;
        anchor.href = "#" + elementId;

        if ("H3" === level) {
          if (mainLi) {
            subLi = document.createElement("li");
            subLi.appendChild(anchor);

            if (isSibling === false) {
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

      tocOl.append(tocFragment);
      toc.append(tocOl);

      if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      toc.style.display = "none";
    }
  });
}
