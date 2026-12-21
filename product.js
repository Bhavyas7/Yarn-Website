/*
  Product page

  1. FAQ rows: one row open at a time in each list
  2. Photo thumbnails: zoom the main photo to a spot
  3. Info card: tabs with previous / next arrows
  4. Spec FAQ: reserve room for the tallest answer so the divider never moves
*/

/* ------------------------------------------------------------------ */
/* 1 and 2. FAQ rows and photo thumbnails                              */
/* ------------------------------------------------------------------ */

(function () {
  "use strict";

  const ZOOM = 2.2;

  // FAQ rows: click to open or close; each list keeps one row open at a time
  document.querySelectorAll(".fq").forEach((list) => {
    const rows = [...list.querySelectorAll(".fq-i")];

    rows.forEach((row) => {
      const button = row.querySelector(".fq-q");

      button.addEventListener("click", () => {
        const willOpen = !row.classList.contains("open");

        rows.forEach((r) => {
          r.classList.remove("open");
          r.querySelector(".fq-q").setAttribute("aria-expanded", "false");
        });

        if (willOpen) {
          row.classList.add("open");
          button.setAttribute("aria-expanded", "true");
        }
      });
    });
  });

  // Thumbnails: click zooms the main photo to that spot, click again to zoom out
  const main = document.querySelector(".pd-main img");
  const thumbs = [...document.querySelectorAll(".pd-th")];
  if (!main || !thumbs.length) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const willZoom = !thumb.classList.contains("on");

      thumbs.forEach((t) => t.classList.remove("on"));

      if (willZoom) {
        thumb.classList.add("on");
        main.style.transformOrigin = thumb.dataset.o;
        main.style.transform = `scale(${ZOOM})`;
      } else {
        main.style.transform = "";
      }
    });
  });
})();

/* ------------------------------------------------------------------ */
/* 3. Info card: tabs, plus previous / next arrows                     */
/* ------------------------------------------------------------------ */

(function () {
  "use strict";

  const card = document.querySelector(".pd-card");
  if (!card) return;

  const tabs = [...card.querySelectorAll(".pd-tab")];
  const panels = [...card.querySelectorAll(".pd-pan")];
  let current = 0;

  function show(index) {
    current = (index + tabs.length) % tabs.length;

    tabs.forEach((tab, k) => {
      const active = k === current;

      tab.classList.toggle("on", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      panels[k].classList.toggle("on", active);
    });
  }

  tabs.forEach((tab, k) => tab.addEventListener("click", () => show(k)));
  card
    .querySelector(".pd-prev")
    .addEventListener("click", () => show(current - 1));
  card
    .querySelector(".pd-next")
    .addEventListener("click", () => show(current + 1));
})();

/* ------------------------------------------------------------------ */
/* 4. Spec FAQ: reserve room for the tallest open answer               */
/* ------------------------------------------------------------------ */

(function () {
  "use strict";

  const STACKED_MAX_WIDTH = 860; // below this the layout is stacked and needs no fix

  const list = document.querySelector("#pd-spec .fq");
  if (!list) return;

  function reserveHeight() {
    list.style.minHeight = "";
    if (window.innerWidth <= STACKED_MAX_WIDTH) return;

    const rows = [...list.querySelectorAll(".fq-i")];
    let questionsHeight = 0;
    let tallestAnswer = 0;

    rows.forEach((row) => {
      questionsHeight += row.querySelector(".fq-q").offsetHeight + 1; // +1 for the row border
      const answer = row.querySelector(".fq-a > div");
      tallestAnswer = Math.max(tallestAnswer, answer.scrollHeight);
    });

    list.style.minHeight = `${questionsHeight + tallestAnswer + 1}px`;
  }

  reserveHeight();
  window.addEventListener("resize", reserveHeight);
  window.addEventListener("load", reserveHeight);
})();
