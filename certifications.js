/*
  Certifications page

  1. Inline page-flip viewer on each certificate card
  2. Full-screen viewer with zoom, opened from a card

  Needs page-flip.browser.js (StPageFlip, loaded before this file).
  Without it, cards show a single static image.
*/

(function () {
  "use strict";

  const A4 = { w: 1000, h: 1414 }; // page proportions of the scanned certificates
  const ZOOM_STEPS = [1, 1.5, 2, 2.75];
  const SPREAD_MIN_WIDTH = 900; // two pages side by side only when there is room

  const cards = [...document.querySelectorAll(".cv")];
  const hasFlip = Boolean(window.St && window.St.PageFlip);

  // Create a page-flip book inside `el` from a list of image URLs
  function makeBook(el, pages, options) {
    const book = new St.PageFlip(el, {
      width: A4.w,
      height: A4.h,
      size: "stretch",
      minWidth: options.portrait ? Math.ceil(options.width / 2) + 2 : 120,
      maxWidth: 2400,
      minHeight: 170,
      maxHeight: 3400,
      showCover: true,
      usePortrait: options.portrait,
      maxShadowOpacity: 0.45,
      flippingTime: 750,
      mobileScrollSupport: false,
      drawShadow: true,
    });

    book.loadFromImages(pages);
    return book;
  }

  function icon(paths) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  }

  /* ---------------------------------------------------------------- */
  /* 2. Full-screen viewer (built once, shared by every card)          */
  /* ---------------------------------------------------------------- */

  const root = document.createElement("div");
  root.className = "cm";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.innerHTML = `
    <div class="cm-top">
      <h2></h2>
      <span class="cm-count"></span>
      <button type="button" class="cm-out" aria-label="Zoom out">
        ${icon('<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>')}
      </button>
      <button type="button" class="cm-in" aria-label="Zoom in">
        ${icon('<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>')}
      </button>
      <button type="button" class="cm-x" aria-label="Close">
        ${icon('<path d="M6 6l12 12M18 6L6 18"/>')}
      </button>
    </div>
    <div class="cm-stage">
      <div class="cm-scroll"></div>
      <button type="button" class="cm-nav cm-p" aria-label="Previous page">
        ${icon('<path d="M15 4l-8 8 8 8"/>')}
      </button>
      <button type="button" class="cm-nav cm-n" aria-label="Next page">
        ${icon('<path d="M9 4l8 8-8 8"/>')}
      </button>
    </div>`;
  document.body.appendChild(root);

  const $ = (selector) => root.querySelector(selector);

  const viewer = (function () {
    const holder = $(".cm-scroll");
    const count = $(".cm-count");

    let pages = [];
    let current = 0; // page showing
    let zoomLevel = 0; // index into ZOOM_STEPS
    let book = null; // element the page-flip book lives in
    let flip = null; // the page-flip instance
    let lastFocus = null; // element to give focus back to on close

    function destroyFlip() {
      if (!flip) return;

      try {
        flip.destroy();
      } catch (e) {
        // already torn down
      }
      flip = null;
    }

    function freshBook() {
      holder.innerHTML = "";
      book = document.createElement("div");
      book.className = "cm-book";
      holder.appendChild(book);
    }

    // Book size that fits the window at the current zoom
    function bookSize() {
      const availH = holder.clientHeight - 48;
      const availW = holder.clientWidth - 48;
      const spread = pages.length > 1 && availW >= SPREAD_MIN_WIDTH;

      const pageH = Math.min(
        availH,
        ((spread ? availW / 2 : availW) * A4.h) / A4.w,
      );
      const pageW = (pageH * A4.w) / A4.h;
      const zoom = ZOOM_STEPS[zoomLevel];

      return {
        width: Math.round((spread ? pageW * 2 : pageW) * zoom),
        height: Math.round(pageH * zoom),
        spread,
      };
    }

    function showCount() {
      count.textContent = `${current + 1}/${pages.length}`;
    }

    function build() {
      destroyFlip();
      freshBook();

      const size = bookSize();
      book.style.width = `${size.width}px`;
      book.style.height = `${size.height}px`;

      $(".cm-out").disabled = zoomLevel === 0;
      $(".cm-in").disabled = zoomLevel === ZOOM_STEPS.length - 1;

      const showArrows = pages.length > 1;
      $(".cm-p").style.display = showArrows ? "" : "none";
      $(".cm-n").style.display = showArrows ? "" : "none";

      // A single page, or no page-flip library: show a plain image
      if (pages.length === 1 || !hasFlip) {
        book.style.height = "auto";
        book.innerHTML = `<img src="${pages[0]}" alt="">`;
        count.textContent = `1/${pages.length}`;
        return;
      }

      flip = makeBook(book, pages, {
        portrait: !size.spread,
        width: size.width,
      });
      flip.on("flip", (event) => {
        current = event.data;
        showCount();
      });

      if (current) flip.turnToPage(current);
      showCount();
    }

    function zoom(direction) {
      const next = zoomLevel + direction;
      zoomLevel = Math.max(0, Math.min(ZOOM_STEPS.length - 1, next));
      build();
    }

    function close() {
      root.classList.remove("open");
      document.body.classList.remove("cm-lock");

      destroyFlip();
      holder.innerHTML = "";

      if (lastFocus) lastFocus.focus();
    }

    $(".cm-x").addEventListener("click", close);
    $(".cm-in").addEventListener("click", () => zoom(1));
    $(".cm-out").addEventListener("click", () => zoom(-1));
    $(".cm-p").addEventListener("click", () => flip && flip.flipPrev());
    $(".cm-n").addEventListener("click", () => flip && flip.flipNext());

    document.addEventListener("keydown", (event) => {
      if (!root.classList.contains("open")) return;

      if (event.key === "Escape") close();
      else if (event.key === "ArrowLeft" && flip) flip.flipPrev();
      else if (event.key === "ArrowRight" && flip) flip.flipNext();
    });

    window.addEventListener("resize", () => {
      if (root.classList.contains("open")) build();
    });

    return {
      open(title, imageList, startPage) {
        lastFocus = document.activeElement;
        pages = imageList;
        current = startPage || 0;
        zoomLevel = 0;

        $(".cm-top h2").textContent = title;
        root.classList.add("open");
        document.body.classList.add("cm-lock");

        build();
        $(".cm-x").focus();
      },
    };
  })();

  /* ---------------------------------------------------------------- */
  /* 1. Inline cards                                                   */
  /* ---------------------------------------------------------------- */

  cards.forEach((card) => {
    const pages = card.dataset.pages.split(",");
    const counter = card.querySelector(".cv-count");
    const bookBox = card.querySelector(".cv-book");
    let flip = null;

    // More than one page: swap the static preview for a flippable book
    if (pages.length > 1 && hasFlip) {
      bookBox.classList.add("flip");
      bookBox.innerHTML = "";

      const inner = document.createElement("div");
      inner.className = "cv-pf";
      bookBox.appendChild(inner);

      flip = makeBook(inner, pages, {
        portrait: true,
        width: inner.clientWidth,
      });
      flip.on("flip", (event) => {
        counter.textContent = `${event.data + 1}/${pages.length}`;
      });

      card
        .querySelector(".cv-p")
        .addEventListener("click", () => flip.flipPrev());
      card
        .querySelector(".cv-n")
        .addEventListener("click", () => flip.flipNext());
    }

    function openViewer() {
      const startPage = flip ? flip.getCurrentPageIndex() : 0;
      viewer.open(card.dataset.title, pages, startPage);
    }

    card.querySelector(".cv-zoom").addEventListener("click", openViewer);
    card.querySelector(".cv-full").addEventListener("click", openViewer);
  });
})();
