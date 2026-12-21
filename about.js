/*
  About page

  1. Journey: previous / next arrows move one year at a time
  2. Team carousel: previous / next arrows move one card at a time
*/

/* ------------------------------------------------------------------ */
/* 1. Journey                                                          */
/* ------------------------------------------------------------------ */

(() => {
  const RETURN_DELAY_MS = 10000; // wait at the last year, then slide back to the first
  const END_TOLERANCE = 3; // px of slack when checking for the end of the track

  const track = document.querySelector(".jtrack");
  if (!track) return;

  const firstItem = track.querySelector(".jitem");
  let returnTimer;

  function step(direction) {
    track.scrollBy({
      left: direction * firstItem.offsetWidth,
      behavior: "smooth",
    });
  }

  function atEnd() {
    return track.scrollLeft + track.clientWidth >= track.scrollWidth - END_TOLERANCE;
  }

  document.querySelector(".jprev").onclick = () => step(-1);
  document.querySelector(".jnext").onclick = () => step(1);

  // Left alone at the last year, the track slides back to the start
  track.addEventListener(
    "scroll",
    () => {
      clearTimeout(returnTimer);
      if (!atEnd()) return;

      returnTimer = setTimeout(() => {
        if (atEnd()) track.scrollTo({ left: 0, behavior: "smooth" });
      }, RETURN_DELAY_MS);
    },
    { passive: true },
  );
})();

/* ------------------------------------------------------------------ */
/* 2. Team carousel                                                    */
/* ------------------------------------------------------------------ */

(() => {
  const END_TOLERANCE = 3;

  const track = document.querySelector(".tmtrack");
  if (!track) return;

  // Moves one card; wraps round at either end
  function step(direction) {
    const cardWidth = track.querySelector(".tm").offsetWidth;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - END_TOLERANCE;
    const atStart = track.scrollLeft < END_TOLERANCE;

    if (direction > 0 && atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction < 0 && atStart) {
      track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    } else {
      track.scrollBy({ left: direction * cardWidth, behavior: "smooth" });
    }
  }

  document.querySelector(".tprev").onclick = () => step(-1);
  document.querySelector(".tnext").onclick = () => step(1);
})();
