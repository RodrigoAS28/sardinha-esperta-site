// The games also have es + fr: that choice is kept for the links to them, and this site is then shown in English.
// Language: pt (the page as written) or en (texts replaced from /en.json). The choice lives in localStorage («lang») and goes along to the games.
(function () {
  var me = document.currentScript, root = document.documentElement, dict = null, done = [], lang = "pt", title = document.title;
  function get() { try { return localStorage.getItem("lang"); } catch (e) { return null; } }
  function put(l) { try { localStorage.setItem("lang", l); } catch (e) {} }
  var lg = /[?&]app=lg/.test(location.search);
  if (lg || /Sardinha(TV|App)/.test(navigator.userAgent)) root.className = "app";   // the Android and LG apps open only the privacy page: no menu, no shop links
  if (lg) document.addEventListener("keydown", function (e) { if (e.keyCode === 461) { e.preventDefault(); history.back(); } else if (e.keyCode === 40 || e.keyCode === 38) { e.preventDefault(); window.scrollBy(0, e.keyCode === 40 ? 240 : -240); } });   // LG remote
  if (lg) document.addEventListener("DOMContentLoaded", function () { [].forEach.call(document.querySelectorAll("a[href]"), function (e) { e.removeAttribute("href"); }); });   // from another site the remote could not come back
  if (lg) ["wheel", "mousewheel"].forEach(function (n) {   // the wheel of LG's pointer remote; both names, once each turn
    window.addEventListener(n, function (e) { var d = e.deltaY || -e.wheelDelta || 0, now = Date.now(); if (e.cancelable) e.preventDefault(); if (!d || now - (window.lgw || 0) < 40) return; window.lgw = now; window.scrollBy(0, d > 0 ? 160 : -160); }, { passive: false });
  });
  if (lg) document.addEventListener("DOMContentLoaded", function () { document.body.style.zoom = 1.6; });   // read from the sofa
  var u = new URL(location.href), q = u.searchParams.get("lang");
  if (/^(pt|en|es|fr)$/.test(q || "")) put(q);
  if (q !== null) { u.searchParams.delete("lang"); history.replaceState(null, "", u.pathname + u.search + u.hash); }
  function shown() { var l = get(); return !l || l === "pt" ? "pt" : "en"; }
  function tr(s) {
    var k = s.replace(/\s+/g, " ").trim(); if (!k) return null;
    if (dict[k]) return s.replace(/^(\s*)[\s\S]*?(\s*)$/, function (m, a, b) { return a + dict[k] + b; });
    var n = k.match(/^(.*) (#\d+)$/); return n && dict[n[1]] ? dict[n[1]] + " " + n[2] : null;
  }
  function apply() {
    root.lang = lang === "en" ? "en" : "pt-PT";
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    document.querySelectorAll('a[href^="https://jogos.sardinha."]').forEach(function (a) { var x = new URL(a.href); if (get()) x.searchParams.set("lang", get()); a.href = x.href; });
    document.querySelectorAll("img[data-en]").forEach(function (i) { i.dataset.pt = i.dataset.pt || i.getAttribute("src"); i.src = lang === "en" ? i.dataset.en : i.dataset.pt; });
    done.forEach(function (d) { d[0].nodeValue = d[1]; }); done = []; document.title = title;
    if (lang !== "en" || !dict) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, t;
    while ((n = w.nextNode())) { if (n.parentElement.closest(".word, .brand, .lang, script")) continue; t = tr(n.nodeValue); if (t) { done.push([n, n.nodeValue]); n.nodeValue = t; } }
    document.title = title.split(" | ").map(function (p) { return tr(p) || p; }).join(" | ");
  }
  function set(l) {
    lang = l; if (l !== "en" || dict) return apply();
    fetch(me.dataset.en).then(function (r) { return r.json(); }).then(function (d) { dict = d; apply(); }, apply);
  }
  document.querySelectorAll(".lang button").forEach(function (b) { b.addEventListener("click", function () { put(b.dataset.lang); set(b.dataset.lang); }); });
  addEventListener("storage", function (e) { if (e.key === "lang") set(shown()); });
  set(shown());
})();
// Click-to-play: the YouTube player (privacy-enhanced domain) loads only after the click.
document.querySelectorAll(".player").forEach(function (a) {
  a.addEventListener("click", function (e) {
    e.preventDefault();
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + a.dataset.id + "?autoplay=1&rel=0";
    f.title = "Vídeo da Sardinha Esperta";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    a.replaceWith(Object.assign(document.createElement("div"), { className: "player" }));
    document.querySelector("div.player").appendChild(f);
  });
});
document.querySelectorAll(".print").forEach(function (b) {
  b.addEventListener("click", function () { window.print(); });
});
