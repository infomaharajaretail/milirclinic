/* Site-wide behaviour: back-to-top button. Keep this file small; page-specific scripts live in their own files. */
(function () {
  "use strict";
  var btn = document.getElementById("backToTop");
  if (!btn) return;
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      btn.classList.toggle("show", window.scrollY > 1500);
      ticking = false;
    });
  }, { passive: true });
  btn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();
