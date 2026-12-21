/*
  Product catalog page
  Each fibre section has a gallery: clicking a thumbnail puts that photo in the
  main frame, and the expand button opens it full screen (Esc or click to close).
*/

(function () {
  "use strict";

  document.querySelectorAll(".ctl-gal").forEach((gallery) => {
    const main = gallery.querySelector(".ctl-big");
    const thumbs = [...gallery.querySelectorAll(".ctl-th")];

    // Show a thumbnail's photo in the main frame
    function show(thumb) {
      thumbs.forEach((t) => t.classList.toggle("on", t === thumb));

      const img = thumb.querySelector("img");
      main.innerHTML = "";

      // A hidden image means the photo failed to load, so leave the frame blank
      if (img && img.style.display !== "none") {
        const copy = img.cloneNode(true);
        copy.removeAttribute("loading");
        main.appendChild(copy);
      }
    }

    // Full-screen view of the photo currently in the main frame
    function openFullScreen() {
      const img = main.querySelector("img");
      if (!img || img.style.display === "none") return;

      const overlay = document.createElement("div");
      overlay.className = "ctl-lb";
      overlay.appendChild(img.cloneNode());

      function close() {
        overlay.remove();
        document.removeEventListener("keydown", onKey);
      }

      function onKey(event) {
        if (event.key === "Escape") close();
      }

      overlay.addEventListener("click", close);
      document.addEventListener("keydown", onKey);
      document.body.appendChild(overlay);
    }

    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => show(thumb));
    });

    gallery.querySelector(".ctl-exp").addEventListener("click", openFullScreen);

    show(thumbs[0]);
  });
})();
