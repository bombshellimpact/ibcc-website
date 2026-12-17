// Corex-style cursor: a dot at the pointer and a ring that follows it.
(function () {
  if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var css = document.createElement("style");
  css.textContent =
    "html.cx-cursor, html.cx-cursor *{cursor:none !important}" +
    "html.cx-cursor input, html.cx-cursor textarea, html.cx-cursor select, html.cx-cursor [contenteditable]{cursor:auto !important}" +
    ".cx-ring,.cx-dot{position:fixed;top:0;left:0;pointer-events:none;z-index:2147483647;border-radius:50%;opacity:0;transition:opacity .2s}" +
    ".cx-ring{width:38px;height:38px;margin:-19px 0 0 -19px;background:rgba(255,255,255,.9);border:1px solid #D5D9DE;box-shadow:0 2px 10px rgba(0,0,0,.08);transition:opacity .2s,transform .25s,border-color .25s,background-color .25s}" +
    ".cx-dot{width:6px;height:6px;margin:-3px 0 0 -3px;background:#000}" +
    ".cx-on .cx-ring,.cx-on .cx-dot{opacity:1}" +
    ".cx-hover .cx-ring{transform:scale(1.5);background:rgba(185,152,92,.18);border-color:#b9985c}" +
    ".cx-hover .cx-dot{background:#b9985c}";
  document.head.appendChild(css);
  var ring = document.createElement("div"), dot = document.createElement("div");
  ring.className = "cx-ring"; dot.className = "cx-dot";
  ring.setAttribute("aria-hidden", "true"); dot.setAttribute("aria-hidden", "true");
  function mount() { document.body.appendChild(ring); document.body.appendChild(dot); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  var x = -100, y = -100, rx = -100, ry = -100, raf = null;
  function place(el, px, py, extra) { el.style.transform = "translate(" + px + "px," + py + "px)" + (extra || ""); }
  function loop() {
    var k = reduce.matches ? 1 : 0.18;
    rx += (x - rx) * k; ry += (y - ry) * k;
    var s = document.documentElement.classList.contains("cx-hover") ? " scale(1.5)" : "";
    place(ring, rx, ry, s);
    raf = (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) ? requestAnimationFrame(loop) : null;
  }
  document.addEventListener("mousemove", function (e) {
    x = e.clientX; y = e.clientY;
    var root = document.documentElement;
    root.classList.add("cx-cursor", "cx-on");
    place(dot, x, y);
    var t = e.target && e.target.closest ? e.target.closest("a,button,[role=button],label,summary") : null;
    root.classList.toggle("cx-hover", !!t);
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener("mouseleave", function () { document.documentElement.classList.remove("cx-on"); });
  window.addEventListener("blur", function () { document.documentElement.classList.remove("cx-on"); });
})();
