/*
 * Shared page chrome, loaded on every page:
 *   1. Navbar   - built here so every page gets identical markup
 *   2. Footer   - headline is sized to run edge to edge on one line
 *   3. Navbar colour - light or dark text, depending on what sits under it
 */

/* ------------------------------------------------------------------ */
/* 1. Navbar                                                          */
/* ------------------------------------------------------------------ */
(() => {
  const MOBILE_MAX = 680; // px: at or below this width the menu becomes a full-screen drawer

  if (!document.querySelector(".top")) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      `
      <nav class="top" aria-label="Main">
        <div class="bar">
          <a class="logo" href="index.html" aria-label="Filora home">
            <img class="logo-light" src="white-logo-navbar.png" alt="" height="38" />
            <img class="logo-dark" src="dark-logo-navbar.png" alt="" height="38" />
          </a>
          <button class="burger" type="button" aria-expanded="false">Menu</button>
          <div class="links"></div>
          <a class="cta" href="contact.html#contactus">Contact Us <b>→</b></a>
          <div class="drop" hidden></div>
          <div class="dim"></div>
        </div>
      </nav>`,
    );
  }

  /*
   * Menu content.
   *   string -> plain link
   *   array  -> dropdown; each item is [title, description, href]
   */
  const menu = {
    Home: "index.html",
    About: [
      ["Our people", "The team behind the mill.", "about.html#ab-hero"],
      ["Our journey", "Where we began.", "about.html#journey"],
      ["Vision and values", "How we choose to work.", "about.html#vm"],
      ["Gallery", "Inside our mill.", "about.html#ab-gal"],
    ],
    "Group Companies": [
      [
        "Head Company",
        "Group overview and all three units.",
        "group-companies.html",
      ],
      ["Company One", "Spinning division.", "company-one.html"],
      ["Company Two", "Dyeing division.", "company-two.html"],
      ["Company Three", "Trading and exports.", "company-three.html"],
    ],
    Products: [
      ["Catalog", "Every yarn we make.", "products.html"],
      ["Cotton", "Soft and breathable.", "product-tfo.html"],
      ["Polyester", "Hard-wearing and quick to dry.", "product-tfo.html"],
      ["Viscose", "Fluid and lustrous.", "product-tfo.html"],
      ["Blends", "Texture and heathered colour.", "product-tfo.html"],
      ["Nylon", "Strong and stretchy.", "product-tfo.html"],
    ],
    Infrastructure: [
      ["Machinery", "Spinning to winding.", "machinery-quality.html"],
      [
        "Quality control",
        "Tested at every stage.",
        "machinery-quality.html#quality",
      ],
      ["Production capacity", "What we can deliver.", "capacity-rd.html"],
      ["R&D", "New yarns and finishes.", "capacity-rd.html#rd"],
    ],
    CSR: [
      ["ESG", "Water, energy and people.", "csr.html#esg"],
      ["Events", "Drives and gatherings.", "csr.html#events"],
    ],
    Certifications: "certifications.html",
  };

  // Where clicking a dropdown's own label goes on desktop (mouse users)
  const parentPage = {
    About: "about.html",
    "Group Companies": "group-companies.html",
    Products: "products.html",
    Infrastructure: "machinery-quality.html",
    CSR: "csr.html",
  };

  const itemIcon = `
    <i>
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none"
           stroke="#e50914" stroke-width="1.5">
        <path d="M5 4h12M5 18h12M7 4v14M15 4v14M7 8l8 3M7 12l8 3"/>
      </svg>
    </i>`;

  const nav = document.querySelector(".top");
  const bar = nav.querySelector(".bar");
  const links = nav.querySelector(".links");
  const drop = nav.querySelector(".drop");
  const burger = nav.querySelector(".burger");
  const dim = bar.querySelector(".dim");

  const isDesktop = () => innerWidth > MOBILE_MAX;

  let openButton = null; // the dropdown button currently open (or null)

  /* Open the dropdown for `button`, or close everything when null. */
  function show(button) {
    openButton = button;

    links.querySelectorAll("[aria-expanded]").forEach((el) => {
      el.setAttribute("aria-expanded", el === button);
    });

    // Phones: the dropdown opens inline under its button.
    // Desktop: it lives in the bar, under the links.
    if (button && !isDesktop()) {
      button.after(drop);
    } else if (drop.parentElement !== bar) {
      bar.insertBefore(drop, dim);
    }

    drop.hidden = !button;

    if (!button) return;

    if (isDesktop()) {
      drop.style.left = Math.max(0, button.getBoundingClientRect().left) + "px";
      drop.style.minWidth = Math.max(240, button.offsetWidth) + "px";
    }

    const items = menu[button.dataset.k]
      .map(
        ([title, description, href]) => `
          <a href="${href}">
            ${itemIcon}
            <span>${title}<em>${description}</em></span>
          </a>`,
      )
      .join("");
    drop.innerHTML = `<div class="group">${items}</div>`;
  }

  /* Close the dropdown and the mobile drawer. */
  function shut() {
    show(null);
    bar.classList.remove("open");
    burger.setAttribute("aria-expanded", false);
    document.body.style.overflow = "";
  }

  /* Top-level links and dropdown buttons */
  Object.entries(menu).forEach(([name, target]) => {
    const isLink = typeof target === "string";
    const el = document.createElement(isLink ? "a" : "button");
    el.textContent = name;

    if (isLink) {
      el.href = target;
      el.onclick = shut;
      el.onpointerenter = () => show(null);
    } else {
      el.type = "button";
      el.className = "has";
      el.dataset.k = name;
      el.setAttribute("aria-expanded", false);
      el.onpointerenter = (e) => {
        if (e.pointerType === "mouse" && isDesktop()) show(el);
      };
      el.onclick = (e) => {
        if (e.pointerType === "mouse" && isDesktop()) {
          location.href = parentPage[name];
        } else {
          show(openButton === el ? null : el);
        }
      };
    }
    links.append(el);
  });

  /* Mobile drawer extras: "Contact Us" link and a close button */
  const mobileContact = document.createElement("a");
  mobileContact.className = "mcta";
  mobileContact.href = "contact.html#contactus";
  mobileContact.innerHTML = 'Contact Us <span aria-hidden="true">→</span>';
  mobileContact.onclick = shut;
  links.append(mobileContact);

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "dclose";
  closeButton.setAttribute("aria-label", "Close menu");
  closeButton.textContent = "×";
  closeButton.onclick = shut;
  links.prepend(closeButton);

  /* Open / close behaviour */
  dim.onclick = shut;

  burger.onclick = () => {
    const isOpen = bar.classList.toggle("open");
    burger.setAttribute("aria-expanded", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (!isOpen) show(null);
  };

  bar.onpointerleave = (e) => {
    if (e.pointerType === "mouse" && isDesktop()) show(null);
  };

  drop.onclick = (e) => {
    if (e.target.closest("a")) shut();
  };

  addEventListener("click", (e) => {
    if (!e.composedPath().includes(nav)) shut();
  });

  addEventListener("keydown", (e) => {
    if (e.key === "Escape") shut();
  });

  addEventListener("resize", () => {
    if (isDesktop() && bar.classList.contains("open")) {
      shut();
    } else if (isDesktop() && drop.parentElement !== bar) {
      show(null);
    }
  });

  /*
   * After scrolling, the bar shrinks: the links stay put while the logo
   * and the Contact button travel in towards them (--in-l / --in-r).
   */
  const SCROLL_THRESHOLD = 40; // px scrolled before the bar shrinks
  const GAP = 10; // px left between logo / links / contact when shrunk
  const LOGO_ICON = 36; // px width of the logo icon

  function shrink() {
    const scrolled = scrollY > SCROLL_THRESHOLD;
    const logo = bar.querySelector(".logo");
    const cta = bar.querySelector(".cta");
    let moveLogo = 0;
    let moveCta = 0;

    nav.classList.toggle("small", scrolled);

    if (scrolled && isDesktop()) {
      const logoWidth =
        LOGO_ICON + parseFloat(getComputedStyle(logo).paddingLeft);
      moveLogo = Math.max(
        0,
        links.offsetLeft - GAP - logoWidth - logo.offsetLeft,
      );
      moveCta = Math.max(
        0,
        cta.offsetLeft - (links.offsetLeft + links.offsetWidth + GAP),
      );
    }

    bar.style.setProperty("--in-l", moveLogo + "px");
    bar.style.setProperty("--in-r", moveCta + "px");
  }

  addEventListener("scroll", shrink, { passive: true });
  addEventListener("resize", shrink);
  document.fonts.ready.then(shrink);
  shrink();
})();

/* ------------------------------------------------------------------ */
/* 2. Footer headline: sized so it fills its row on a single line      */
/* ------------------------------------------------------------------ */
(() => {
  const headline = document.querySelector(".foot h2");
  if (!headline) return;

  const MAX_SIZE = 28; // px
  const MEASURE_SIZE = 100; // px: oversized probe used to measure the text width

  function fit() {
    headline.style.fontSize = "";
    if (innerWidth <= 700) return; // phones use the stylesheet size

    headline.style.fontSize = MEASURE_SIZE + "px";

    const row = headline.parentElement;
    const rowStyle = getComputedStyle(row);
    const room =
      row.clientWidth -
      parseFloat(rowStyle.paddingLeft) -
      parseFloat(rowStyle.paddingRight) -
      headline.nextElementSibling.offsetWidth -
      parseFloat(rowStyle.columnGap);

    const size =
      Math.floor(((MEASURE_SIZE * room) / headline.scrollWidth) * 100) / 100;
    headline.style.fontSize = Math.min(MAX_SIZE, size) + "px";
  }

  addEventListener("resize", fit);
  document.fonts.ready.then(fit);
  fit();
})();

/* ------------------------------------------------------------------ */
/* 3. Navbar colour: light or dark text, from what sits under the bar  */
/* ------------------------------------------------------------------ */
(() => {
  const nav = document.querySelector(".top");

  /* Perceived brightness (0-1) of an rgb()/rgba() colour; null if transparent. */
  function brightness(color) {
    const parts = color.match(/[\d.]+/g);
    if (!parts || (parts.length > 3 && +parts[3] === 0)) return null;
    return (0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]) / 255;
  }

  function check() {
    const x = innerWidth / 2;
    const y = (nav.offsetHeight || 70) + 4;
    let el = document.elementFromPoint(x, y);
    let dark = false;

    while (el && el !== document.documentElement) {
      if (nav.contains(el)) {
        el = el.parentElement;
        continue;
      }
      const style = getComputedStyle(el);

      // a photo background counts as dark
      if (/url/.test(style.backgroundImage)) {
        dark = true;
        break;
      }

      const level = brightness(style.backgroundColor);
      if (level !== null) {
        dark = level < 0.5;
        break;
      }
      el = el.parentElement;
    }

    nav.classList.toggle("dark", dark);
  }

  addEventListener("load", check);
  addEventListener("resize", check);
  check();
  setTimeout(check, 600);
})();
