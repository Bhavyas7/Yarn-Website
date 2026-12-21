/*
  Our Presence: map pins, routes, hover-zoom and facility card.

  To change a place, edit FACILITIES below.
  x / y are positions on the map (0-500 across).
  Tip: add ?pick to the page address and click the map; x / y print in the console.

  1. Build pins and routes
  2. Scroll reveal
  3. Selecting a facility (zoom the map, show the card)
  4. Events
*/

(function () {
  "use strict";

  /* ---------------------------------------------------------------- */
  /* Settings                                                          */
  /* ---------------------------------------------------------------- */

  const FACILITIES = [
    {
      company: "Prateek Group",
      url: "company-one.html",
      role: "Spinning, cotton & blended yarn",
      place: "Bhiwandi, Maharashtra",
      x: 85.6,
      y: 319.0,
      side: "left", // which side of the pin its label sits on
      img: "", // photo for the card (optional)
    },
    {
      company: "GB Yarn",
      url: "company-two.html",
      role: "Dyeing & finishing",
      place: "Palsana, Gujarat",
      x: 83.7,
      y: 282.3,
      side: "left",
      img: "",
    },
    {
      company: "KK Spintex",
      url: "company-three.html",
      role: "Trading, packing & export",
      place: "Guntur, Andhra Pradesh",
      x: 225.6,
      y: 375.5,
      side: "right",
      img: "",
    },
  ];

  // Dashed lines between facilities: [from, to, curve]
  const ROUTES = [
    [0, 2, 0.16],
    [0, 1, 0.12],
    [1, 2, 0.16],
  ];

  const ZOOM = 4.4; // map scale while a facility is selected
  const CLOSE_DELAY = 260; // ms before the map resets after the pointer leaves
  const PIN_LOCK = 800; // ms pins ignore new selections after a change
  const MOVE_MS = 900; // camera travel time (matches the CSS transition)
  const DROP_MS = 300; // time an open card takes to drop away

  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------------------------------------------------------------- */
  /* Elements                                                          */
  /* ---------------------------------------------------------------- */

  const root = document.getElementById("our-presence");
  if (!root) return;

  const svg = root.querySelector(".pm-svg");
  const world = document.getElementById("pm-g");
  const pinLayer = document.getElementById("pm-pins");
  const routeLayer = document.getElementById("pm-routes");
  const routeMask = document.getElementById("pm-rmask-g");
  const card = document.getElementById("pm-card");
  const mapBox = document.getElementById("pm-map");
  const items = [...root.querySelectorAll(".pm-item")];

  if (!svg || !world || !pinLayer || !card || !mapBox) return;

  const isTouch = matchMedia("(hover: none)").matches;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const view = svg.viewBox.baseVal;
  const centreX = view.x + view.width / 2;
  const centreY = view.y + view.height / 2;

  // Create an SVG element with attributes and (optionally) add it to a parent
  function svgEl(name, attrs, parent) {
    const el = document.createElementNS(SVG_NS, name);

    for (const key in attrs) el.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(el);

    return el;
  }

  /* ---------------------------------------------------------------- */
  /* 1. Build pins and routes                                          */
  /* ---------------------------------------------------------------- */

  FACILITIES.forEach((facility, i) => {
    const pin = svgEl(
      "a",
      {
        class: "pm-pin",
        href: facility.url,
        transform: `translate(${facility.x} ${facility.y})`,
        "aria-label": `${facility.company}, ${facility.place}. ${facility.role}`,
      },
      pinLayer,
    );

    // The dot, its glow, pulse ring and a larger invisible hit area
    const body = svgEl("g", { class: "pm-in2" }, pin);
    svgEl("circle", { class: "pm-halo", r: 11 }, body);
    svgEl("circle", { class: "pm-ring", r: 7, style: `--d:${i * 0.8}s` }, body);
    svgEl("circle", { class: "pm-dot", r: 4.2 }, body);
    svgEl("circle", { class: "pm-hit", r: 15 }, body);

    // Label: company name, then the town underneath
    const offset = facility.side === "left" ? -10 : 10;
    const anchor = facility.side === "left" ? "end" : "start";
    const label = svgEl("text", { class: "pm-lab", "text-anchor": anchor }, pin);

    svgEl("tspan", { class: "n", x: offset, y: -1 }, label).textContent = facility.company;
    svgEl("tspan", { class: "c", x: offset, dy: 12 }, label).textContent =
      facility.place.split(",")[0];

    facility.pin = pin;

    // Match the list entry by company name, not by position
    facility.item = items.find((li) => li.getAttribute("data-co") === facility.company) || null;
  });

  // Each route is drawn twice: the visible dashed line, and a mask that "draws" it in
  if (routeLayer && routeMask) {
    ROUTES.forEach(([from, to, curve]) => {
      const a = FACILITIES[from];
      const b = FACILITIES[to];
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;

      const d = `M${a.x} ${a.y} Q${midX - dy * curve} ${midY + dx * curve} ${b.x} ${b.y}`;

      svgEl("path", { d }, routeLayer);
      svgEl("path", { d, class: "pm-rm", pathLength: 1 }, routeMask);
    });
  }

  // ?pick: click the map to print x / y for a new pin
  if (/[?&]pick/.test(location.search)) {
    svg.addEventListener("click", (event) => {
      const box = svg.getBoundingClientRect();
      const x = view.x + ((event.clientX - box.left) / box.width) * view.width;
      const y = view.y + ((event.clientY - box.top) / box.height) * view.height;

      console.log(`x: ${x.toFixed(1)}, y: ${y.toFixed(1)}`);
    });
  }

  /* ---------------------------------------------------------------- */
  /* 2. Scroll reveal (hidden only once JS is running)                 */
  /* ---------------------------------------------------------------- */

  root.classList.add("pm-js");

  function reveal() {
    root.classList.add("pm-in-view");
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;

        reveal();
        observer.disconnect();
      },
      { threshold: 0.15 },
    );

    observer.observe(root);
  } else {
    reveal();
  }

  /* ---------------------------------------------------------------- */
  /* 3. Selecting a facility                                           */
  /* ---------------------------------------------------------------- */

  let current = -1; // index of the selected facility, -1 for none
  let step = 0; // counts selections so stale timers can tell they are out of date
  let lockUntil = 0;
  let closeTimer = 0;
  let cardOpen = false;
  let timers = [];

  // setTimeout that can be cancelled all at once (and runs at once if motion is reduced)
  function later(fn, ms) {
    timers.push(setTimeout(fn, reduceMotion ? 0 : ms));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function fillCard(facility) {
    card.innerHTML = `
      <div class="pm-cimg">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2"/>
          <circle cx="9" cy="10" r="1.6"/>
          <path d="M3 17l5-4 4 3 3-2 6 4"/>
        </svg>
      </div>
      <div class="pm-cb">
        <p class="pm-cp"></p>
        <h3 class="pm-cn"></h3>
        <p class="pm-cr"></p>
        <a class="pm-cl" href="">View facility <span aria-hidden="true">\u2192</span></a>
      </div>`;

    card.querySelector(".pm-cp").textContent = facility.place;
    card.querySelector(".pm-cn").textContent = facility.company;
    card.querySelector(".pm-cr").textContent = facility.role;
    card.querySelector(".pm-cl").href = facility.url;

    if (facility.img) {
      const photo = new Image();
      photo.alt = "";
      photo.src = facility.img;
      photo.onerror = () => photo.remove(); // keep the placeholder icon if the photo is missing
      card.querySelector(".pm-cimg").appendChild(photo);
    }
  }

  // Mark the selected pin and its list entry
  function highlight(index) {
    FACILITIES.forEach((facility, k) => {
      facility.pin.classList.toggle("on", k === index);
      if (facility.item) facility.item.classList.toggle("on", k === index);
    });
  }

  function showCard(facility) {
    fillCard(facility);
    card.classList.add("on");
    cardOpen = true;
  }

  // source: "pin" (hover or focus on a map pin), "list" (the list), or "tap" (touch)
  function select(index, source) {
    if (index === current) return;

    // Zooming slides the pin out from under the cursor, which fires mouseenter again.
    // So pins ignore new selections for a moment after each change, to stop flicker.
    const now = Date.now();
    if (source === "pin" && now < lockUntil) return;
    lockUntil = now + PIN_LOCK;

    clearTimeout(closeTimer);
    clearTimers(); // cancels any step still in flight from the previous selection

    const facility = FACILITIES[index];
    const wasOpen = cardOpen;
    const mine = ++step;
    current = index;

    // Step 2: the camera moves and the facility lands in the centre
    function travel() {
      if (mine !== step) return;

      highlight(index);
      mapBox.classList.add("pm-zoom");

      const shiftX = centreX - ZOOM * facility.x;
      const shiftY = centreY - ZOOM * facility.y;
      world.style.transform = `translate(${shiftX}px,${shiftY}px) scale(${ZOOM})`;

      // Step 3: the card rises once the camera has settled
      later(() => {
        if (mine === step) showCard(facility);
      }, MOVE_MS);
    }

    // Step 1: an open card drops away first
    if (wasOpen) {
      card.classList.remove("on");
      cardOpen = false;
      later(travel, DROP_MS);
    } else {
      travel();
    }
  }

  function reset() {
    step++;
    clearTimers();
    clearTimeout(closeTimer);

    current = -1;
    cardOpen = false;

    card.classList.remove("on");
    mapBox.classList.remove("pm-zoom");
    world.style.transform = "translate(0px,0px) scale(1)";
    highlight(-1);
  }

  function closeSoon() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(reset, CLOSE_DELAY);
  }

  function keepOpen() {
    clearTimeout(closeTimer);
  }

  /* ---------------------------------------------------------------- */
  /* 4. Events                                                         */
  /* ---------------------------------------------------------------- */

  FACILITIES.forEach((facility, i) => {
    const { pin, item } = facility;

    if (!isTouch) {
      pin.addEventListener("mouseenter", () => select(i, "pin"));
      pin.addEventListener("focus", () => select(i, "pin"));
    }

    // Touch: first tap opens the card, a second tap on the same pin follows the link
    pin.addEventListener("click", (event) => {
      if (isTouch && !(current === i && cardOpen)) {
        event.preventDefault();
        select(i, "tap");
      }
    });

    if (!item) return;

    if (!isTouch) {
      item.addEventListener("mouseenter", () => {
        keepOpen();
        select(i, "list");
      });
      item.addEventListener("focus", () => select(i, "list"));
      item.addEventListener("mouseleave", closeSoon);
    }

    item.addEventListener("click", () => {
      if (isTouch) select(i, "tap");
    });

    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(i, "list");
      }
    });
  });

  // Closing is tied to the whole map area (card included), never to a single pin
  if (!isTouch) {
    mapBox.addEventListener("mouseenter", keepOpen);
    mapBox.addEventListener("mouseleave", closeSoon);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") reset();
  });

  document.addEventListener("click", (event) => {
    const outside = !event.target.closest(".pm-pin, .pm-card, .pm-item");
    if (isTouch && current > -1 && outside) reset();
  });
})();
