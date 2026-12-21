/*
  Production Capacity page
  Stat card carousel: titles, panels and dots stay in step.
  Numbers in the active panel count up. Rotation pauses on hover and focus.
*/

(function () {
  "use strict";

  const card = document.querySelector(".cp-card");
  if (!card) return;

  const ROTATE_MS = 6000; // time each panel stays up
  const COUNT_MS = 1100; // length of the count-up

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const titles = [...card.querySelectorAll(".cp-t")];
  const panels = [...card.querySelectorAll(".cp-pan")];
  const dots = [...card.querySelectorAll(".cp-dot")];

  let current = 0;
  let timer = null;
  let paused = false;

  // Count the numbers in a panel up from 0 (eases out)
  function countUp(panel) {
    if (reduceMotion) return;

    panel.querySelectorAll("i[data-n]").forEach((el) => {
      const end = Number(el.dataset.n);
      let startTime = null;

      function tick(now) {
        startTime = startTime || now;
        const progress = Math.min(1, (now - startTime) / COUNT_MS);
        const eased = 1 - Math.pow(1 - progress, 3);

        el.textContent = Math.round(end * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }

      el.textContent = "0";
      requestAnimationFrame(tick);
    });
  }

  function show(index) {
    current = (index + panels.length) % panels.length;

    [titles, panels, dots].forEach((group) => {
      group.forEach((el, k) => {
        el.classList.toggle("on", k === current);
      });
    });

    countUp(panels[current]);
  }

  function play() {
    clearInterval(timer);
    if (reduceMotion) return;

    timer = setInterval(() => {
      if (!paused && !document.hidden) show(current + 1);
    }, ROTATE_MS);
  }

  // Manual controls restart the timer so the panel is not changed straight away
  function go(index) {
    show(index);
    play();
  }

  card
    .querySelector(".cp-prev")
    .addEventListener("click", () => go(current - 1));
  card
    .querySelector(".cp-next")
    .addEventListener("click", () => go(current + 1));
  dots.forEach((dot, k) => dot.addEventListener("click", () => go(k)));

  card.addEventListener("mouseenter", () => (paused = true));
  card.addEventListener("mouseleave", () => (paused = false));
  card.addEventListener("focusin", () => (paused = true));
  card.addEventListener("focusout", () => (paused = false));

  play();
})();
