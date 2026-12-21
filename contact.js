/* ==========================================================================
   contact.js  -  Contact form on contact.html
   --------------------------------------------------------------------------
   The form posts straight to a Google Form through a hidden iframe, so the
   page never reloads. This script only shows the "message sent" note and
   clears the fields once the form has been submitted.
   ========================================================================== */

(() => {
  const SHOW_SUCCESS_DELAY = 600; // ms to wait after submit before confirming

  const form = document.getElementById("gform");
  if (!form) return;

  form.addEventListener("submit", () => {
    setTimeout(() => {
      form.classList.add("sent"); // styles.css reveals .ct-ok when .sent is set
      form.reset();
    }, SHOW_SUCCESS_DELAY);
  });
})();
