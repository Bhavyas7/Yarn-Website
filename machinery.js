/*
  Machinery and quality page

  1. Machine carousel (auto-rotating)
  2. Our Processes: sideways scrolling columns on phones, with arrows and counter
  3. Quality stats: numbers count up when scrolled into view
*/

(function () {
  "use strict";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ */
  /* 1. Machine carousel                                                 */
  /* ------------------------------------------------------------------ */

  (function () {
    const carousel = document.querySelector(".mq-car");
    if (!carousel) return;

    const ROTATE_MS = 5000;

    const slides = [...document.querySelectorAll(".mq-slide")];
    const infos = [...document.querySelectorAll(".mq-info")];
    const titles = [...document.querySelectorAll(".mq-t")];
    const counter = carousel.querySelector(".mq-count i");

    let current = 0;
    let timer = null;
    let paused = false;

    function show(index) {
      current = (index + slides.length) % slides.length;

      [slides, infos, titles].forEach((group) => {
        group.forEach((el, k) => {
          el.classList.toggle("on", k === current);
        });
      });

      counter.textContent = current + 1;
    }

    function play() {
      clearInterval(timer);
      if (reduceMotion) return;

      timer = setInterval(() => {
        if (!paused && !document.hidden) show(current + 1);
      }, ROTATE_MS);
    }

    function go(index) {
      show(index);
      play();
    }

    carousel
      .querySelector(".mq-prev")
      .addEventListener("click", () => go(current - 1));
    carousel
      .querySelector(".mq-next")
      .addEventListener("click", () => go(current + 1));

    carousel.addEventListener("mouseenter", () => (paused = true));
    carousel.addEventListener("mouseleave", () => (paused = false));
    carousel.addEventListener("focusin", () => (paused = true));
    carousel.addEventListener("focusout", () => (paused = false));

    show(0);
    play();
  })();

  /* ------------------------------------------------------------------ */
  /* 2. Our Processes: columns scroll sideways on phones                 */
  /* ------------------------------------------------------------------ */

  (function () {
    document.querySelectorAll(".mq-wrap").forEach((wrap) => {
      const track = wrap.querySelector(".mq-cols");
      if (!track) return;

      const total = track.children.length;
      const counter = wrap.querySelector(".mq-cn i");

      // Which column is currently in view
      function currentIndex() {
        return Math.round(track.scrollLeft / track.clientWidth);
      }

      function scrollToColumn(index) {
        const clamped = Math.max(0, Math.min(total - 1, index));

        track.scrollTo({
          left: clamped * track.clientWidth,
          behavior: "smooth",
        });
      }

      track.addEventListener("scroll", () => {
        counter.textContent = currentIndex() + 1;
      });

      wrap
        .querySelector(".mq-cprev")
        .addEventListener("click", () => scrollToColumn(currentIndex() - 1));

      wrap
        .querySelector(".mq-cnext")
        .addEventListener("click", () => scrollToColumn(currentIndex() + 1));
    });
  })();

  /* ------------------------------------------------------------------ */
  /* 3. Quality stats: count up when scrolled into view                  */
  /* ------------------------------------------------------------------ */

  (function () {
    const COUNT_MS = 1300;

    const numbers = [...document.querySelectorAll(".qc-stat i[data-n]")];
    const canObserve = "IntersectionObserver" in window;

    if (!numbers.length || !canObserve || reduceMotion) return;

    // Count one number up from 0 (eases out); data-s is an optional suffix such as "%"
    function countUp(el) {
      const end = Number(el.dataset.n);
      const suffix = el.dataset.s || "";
      let startTime = null;

      function tick(now) {
        startTime = startTime || now;
        const progress = Math.min(1, (now - startTime) / COUNT_MS);
        const eased = 1 - Math.pow(1 - progress, 3);

        el.textContent = Math.round(end * eased) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }

      el.textContent = "0" + suffix;
      requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          countUp(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 },
    );

    numbers.forEach((el) => observer.observe(el));
  })();
})();
