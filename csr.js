/*
  CSR page
  Event filter: clicking a tab shows only the events of that category.
  The "All" tab shows every event.
*/

(function () {
  "use strict";

  const tabs = [...document.querySelectorAll(".cs-tab")];
  const events = [...document.querySelectorAll(".cs-ev")];

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.f;

      tabs.forEach((other) => {
        other.classList.toggle("on", other === tab);
      });

      events.forEach((card) => {
        const isOtherCategory = filter !== "All" && card.dataset.cat !== filter;
        card.hidden = isOtherCategory;
      });
    });
  });
})();
