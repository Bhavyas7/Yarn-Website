/*
  Group companies page

  1. Facility spotlight (same behaviour as on the home page)
  2. Company links that point to "#" do nothing yet
  3. Company blocks fade in as they scroll into view
*/

/* ------------------------------------------------------------------ */
/* 1. Facility spotlight                                               */
/* ------------------------------------------------------------------ */

(() => {
  const DELAY_DESKTOP_MS = 5000;
  const DELAY_PHONE_MS = 3000;

  const backgrounds = [...document.querySelectorAll(".spot .bg")];
  const columns = [...document.querySelectorAll(".spot .col")];
  const dots = [...document.querySelectorAll(".spot .dots button")];

  const phone = matchMedia("(max-width: 760px)");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let current = 0;
  let timer;

  function show(index) {
    current = index;

    [backgrounds, columns, dots].forEach((group) => {
      group.forEach((el, n) => el.classList.toggle("on", n === index));
    });
  }

  function stop() {
    clearInterval(timer);
  }

  function play() {
    stop();
    if (reduceMotion.matches) return;

    const delay = phone.matches ? DELAY_PHONE_MS : DELAY_DESKTOP_MS;
    timer = setInterval(() => show((current + 1) % columns.length), delay);
  }

  columns.forEach((column, index) => {
    // Mouse: hovering a column holds it; touch is left to the dots and the timer
    column.onpointerenter = (event) => {
      if (event.pointerType !== "mouse") return;
      stop();
      show(index);
    };

    column.onpointerleave = (event) => {
      if (event.pointerType === "mouse") play();
    };

    column.onfocusin = () => {
      stop();
      show(index);
    };

    column.onfocusout = play;
  });

  dots.forEach((dot, index) => {
    dot.onclick = () => {
      show(index);
      play();
    };
  });

  phone.onchange = play;
  play();
})();

/* ------------------------------------------------------------------ */
/* 2. Placeholder links                                                */
/* ------------------------------------------------------------------ */

document.querySelectorAll(".gx-v").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.getAttribute("href") === "#") event.preventDefault();
  });
});

/* ------------------------------------------------------------------ */
/* 3. Fade-in on scroll                                                */
/* ------------------------------------------------------------------ */

(() => {
  const blocks = [...document.querySelectorAll(".gx-t, .gx-m")];
  if (!blocks.length || !("IntersectionObserver" in window)) return;

  blocks.forEach((el) => el.classList.add("rv"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // Also reveal blocks already scrolled past (e.g. after a jump to an anchor)
        const seen = entry.isIntersecting || entry.boundingClientRect.top < 0;
        if (!seen) return;

        entry.target.classList.add("shown");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );

  blocks.forEach((el) => observer.observe(el));
})();
