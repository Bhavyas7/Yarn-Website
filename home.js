/*
  Home page scripts (index.html)

  1. "Who we are" accordion
  2. Hero carousel: full-screen photos, captions and chevrons, rotates every 5 s
  3. Auto-rotating sliders: mission / vision / values box and factory gallery
*/

/* ------------------------------------------------------------------ */
/* 1. "Who we are": each question opens its own paragraph              */
/* ------------------------------------------------------------------ */

document.querySelectorAll(".mq").forEach((button) => {
  button.onclick = () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", !isOpen);
  };
});

/* ------------------------------------------------------------------ */
/* 2. Hero carousel: photos fade, captions ease in; moves on every 5 s */
/* ------------------------------------------------------------------ */

(() => {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const slides = [...hero.querySelectorAll(".hero-slide")];
  const captions = [...hero.querySelectorAll(".hero-cap")];

  const INTERVAL = 5000; // ms each slide stays on screen
  const INTRO = 2000; // ms the yarn intro covers the page
  const SWIPE_MIN = 50; // px a finger must travel to change slide

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const introWait = document.documentElement.classList.contains("intro")
    ? INTRO
    : 0;

  let current = 0;
  let timer;
  let touchX = null;

  // Switch photo and caption together (wraps round at both ends)
  const show = (n) => {
    const next = (n + slides.length) % slides.length;
    if (next === current) return;

    [slides, captions].forEach((group) => {
      group[current].classList.remove("on");
      group[next].classList.add("on");
    });

    current = next;
    hero.classList.remove("start"); // the first-load caption delay applies once
  };

  const stop = () => clearInterval(timer);

  // (Re)start the 5 second clock; a manual click calls this to reset it
  const play = () => {
    stop();
    if (calm || document.hidden) return;
    timer = setInterval(() => show(current + 1), INTERVAL);
  };

  hero.querySelector(".hero-prev").onclick = () => {
    show(current - 1);
    play();
  };
  hero.querySelector(".hero-next").onclick = () => {
    show(current + 1);
    play();
  };

  // Swipe on touch screens
  hero.addEventListener(
    "touchstart",
    (e) => {
      touchX = e.touches[0].clientX;
    },
    { passive: true },
  );
  hero.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const moved = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(moved) < SWIPE_MIN) return;
    show(current + (moved < 0 ? 1 : -1));
    play();
  });

  // No rotating while the tab is in the background
  document.addEventListener("visibilitychange", () => {
    document.hidden ? stop() : play();
  });

  // First slide gets its full 5 seconds after the yarn intro has finished
  setTimeout(play, introWait);
})();

/* ------------------------------------------------------------------ */
/* 3. Auto-rotating sliders                                            */
/* ------------------------------------------------------------------ */

// Shows one slide at a time and moves on by itself.
// Clicking an indicator jumps to that slide and restarts the timer.
function autoSlider(root, slideSelector, indicatorSelector, delay) {
  if (!root) return;

  const slides = root.querySelectorAll(slideSelector);
  const indicators = root.querySelectorAll(indicatorSelector);
  let current = 0;
  let timer;

  function show(n) {
    current = (n + slides.length) % slides.length;

    slides.forEach((el, k) => el.classList.toggle("on", k === current));
    indicators.forEach((el, k) => el.classList.toggle("on", k === current));
  }

  function start() {
    clearInterval(timer);
    timer = setInterval(() => show(current + 1), delay);
  }

  indicators.forEach((el, k) => {
    el.onclick = () => {
      show(k);
      start();
    };
  });

  start();
}

// Mission / vision / values box
autoSlider(document.querySelector(".mvbox"), ".mv-s", ".mv-dots button", 6000);

// Factory gallery
autoSlider(
  document.querySelector(".gal"),
  ".gal-imgs img",
  ".gal-lines button",
  5000,
);
