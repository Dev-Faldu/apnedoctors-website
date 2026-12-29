/* ApneDoctors on the web: the bar's edge, the menu, things rising as they come into view, the headline's rolling
   word, and whether the Android download exists yet. It reads nothing about the visitor and sends nothing anywhere;
   the only request is GitHub's public list of releases. */
(function () {
  var html = document.documentElement;
  html.classList.add("js");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var top = document.querySelector(".top");
  function edge() { if (top) top.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", edge, { passive: true });
  edge();

  var btn = document.querySelector(".menu-btn");
  var sheet = document.getElementById("menu");
  if (btn && sheet) {
    btn.addEventListener("click", function () {
      var open = sheet.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { sheet.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });
  }

  var parts = document.querySelectorAll(".reveal");
  if (still || !("IntersectionObserver" in window)) {
    parts.forEach(function (p) { p.classList.add("seen"); });
  } else {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    parts.forEach(function (p) { seen.observe(p); });
  }

  var roll = document.querySelector(".roll");
  if (roll && !still) {
    var words = JSON.parse(roll.getAttribute("data-words") || "[]");
    var w = roll.querySelector(".word");
    var i = 0;
    setInterval(function () {
      if (!w || words.length < 2) return;
      w.classList.add("out");
      setTimeout(function () {
        i = (i + 1) % words.length;
        w.textContent = words[i];
        w.classList.remove("out");
        w.classList.add("in");
        void w.offsetWidth;
        w.classList.remove("in");
      }, 450);
    }, 2800);
  }

  function apk(ok) {
    document.querySelectorAll("[data-apk]").forEach(function (e) { e.hidden = !ok; });
    document.querySelectorAll("[data-soon]").forEach(function (e) { e.hidden = ok; });
  }
  if (document.querySelector("[data-apk]")) {
    fetch("https://api.github.com/repos/Dev-Faldu/apnedoctors_app/releases/latest")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) { apk(!!rel && (rel.assets || []).some(function (a) { return a.name === "ApneDoctors.apk"; })); })
      .catch(function () {});
  }
})();
