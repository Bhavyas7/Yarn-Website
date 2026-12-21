/*
  Company pages (one, two, three)

  1. Facility card tabs
  2. Product topics: hover or tap a topic to change the panel
  3. Range bars grow in when scrolled to
  4. Metric counters
  5. Gallery: soft shimmer until each photo has loaded
*/

/* ------------------------------------------------------------------ */
/* 1. Facility card tabs                                               */
/* ------------------------------------------------------------------ */

(() => {
  const tabs = [...document.querySelectorAll(".ft")];
  const panels = [...document.querySelectorAll(".fp")];

  tabs.forEach((tab, index) => {
    tab.onclick = () => {
      tabs.forEach((t, n) => t.classList.toggle("on", n === index));
      panels.forEach((p, n) => p.classList.toggle("on", n === index));
    };
  });
})();

/* ------------------------------------------------------------------ */
/* 2. Product topics                                                   */
/* ------------------------------------------------------------------ */

(() => {
  const topics = [...document.querySelectorAll(".tp")];
  const panels = [...document.querySelectorAll(".tpan")];
  if (!topics.length) return;

  function show(index) {
    topics.forEach((t, n) => t.classList.toggle("on", n === index));
    panels.forEach((p, n) => p.classList.toggle("on", n === index));
  }

  topics.forEach((topic, index) => {
    topic.onclick = () => show(index);

    // Hover only changes the panel for a real mouse; touch uses the tap above
    topic.onpointerenter = (event) => {
      if (event.pointerType === "mouse") show(index);
    };
  });
})();

/* ------------------------------------------------------------------ */
/* 3. Range bars                                                       */
/* ------------------------------------------------------------------ */

(() => {
  const bars = [...document.querySelectorAll(".rc")];
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const seen = entry.isIntersecting || entry.boundingClientRect.top < 0;
        if (!seen) return;

        entry.target.classList.add("grown");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.2 },
  );

  bars.forEach((bar) => observer.observe(bar));
})();

/* ------------------------------------------------------------------ */
/* 4. Metric counters                                                  */
/* ------------------------------------------------------------------ */

(() => {
  const COUNT_MS = 1600;

  const counters = [...document.querySelectorAll(".nums span[data-to]")];
  if (!counters.length) return;

  // Count up from 0 to data-to (eases out), written with Indian digit grouping
  function countUp(el) {
    const end = Number(el.dataset.to);
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - startTime) / COUNT_MS);
      const eased = 1 - Math.pow(1 - progress, 3);

      el.textContent = Math.round(end * eased).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(tick);
    }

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
    { threshold: 0.4 },
  );

  counters.forEach((el) => observer.observe(el));
})();

/* ------------------------------------------------------------------ */
/* 5. Gallery: shimmer until each photo has loaded                     */
/* ------------------------------------------------------------------ */

(() => {
  const ERROR_DELAY_MS = 300;

  document.querySelectorAll(".gi2").forEach((tile) => {
    const img = tile.querySelector("img");
    if (!img || (img.complete && img.naturalWidth)) return;

    const done = () => tile.classList.remove("wait");

    tile.classList.add("wait");
    img.addEventListener("load", done);
    img.addEventListener("error", () => setTimeout(done, ERROR_DELAY_MS));
  });
})();
