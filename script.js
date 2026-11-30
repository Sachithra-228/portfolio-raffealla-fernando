(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var nogalMQ = matchMedia("(max-width: 820px), (hover: none)");
  var animOn = root.classList.contains("anim");
  var vw = 0, vh = 0, ticking = false, resizeT = 0;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function setVar(el, name, val) { val = Math.round(val * 1000) / 1000; var k = "_" + name; if (el[k] !== val) { el[k] = val; el.style.setProperty(name, val); } }

  // a missing photo should never show a broken-image icon
  $$("img").forEach(function (img) { img.addEventListener("error", function () { img.style.visibility = "hidden"; }); });

  var bar = $("#bar"), sp = $("#sp");

  // ---------- mobile menu ----------
  var menu = $("#menu"), sheet = $("#sheet");
  function setMenu(open) {
    sheet.hidden = !open; menu.setAttribute("aria-expanded", String(open)); bar.classList.toggle("open", open);
    menu.querySelector("span").textContent = open ? "Close" : "Menu";
    doc.body.style.overflow = open ? "hidden" : "";
  }
  menu.addEventListener("click", function () { setMenu(sheet.hidden); });
  sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) { setMenu(false); menu.focus(); } });

  // ---------- reveal + counters ----------
  var items = $$(".rv");
  items.forEach(function (el) {
    var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains("rv"); }) : [];
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 5) * 0.08 + "s");
  });
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }
  function count(b) {
    var to = Number(b.dataset.count), suf = b.dataset.suffix || "", t0 = null, dur = 1400;
    function step(t) { if (t0 === null) t0 = t; var p = Math.min((t - t0) / dur, 1); b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { count(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    $$("[data-count]").forEach(function (b) { b.textContent = "0" + (b.dataset.suffix || ""); co.observe(b); });
  }

  // ---------- manifesto: wrap words so they can light up ----------
  var mtxt = $("#mtxt"), words = [], lit = -1;
  if (mtxt && animOn) {
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(doc.createTextNode(p));
            else { var s = doc.createElement("span"); s.className = "w"; s.textContent = p; frag.appendChild(s); words.push(s); }
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    })(mtxt);
  }
  function lightWords(s) {
    var n = Math.round(clamp((s - 0.06) / 0.8, 0, 1) * words.length);
    if (n === lit) return; lit = n;
    words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
  }

  // ---------- ticker: two rows, repeated so they can wrap ----------
  var rows = $$(".tick .row");
  if (animOn) rows.forEach(function (r) {
    var kids = Array.prototype.slice.call(r.children);
    for (var i = 0; i < 3; i++) kids.forEach(function (k) { r.appendChild(k.cloneNode(true)); });
  });

  // ---------- registries ----------
  var stages = $$("[data-stage]"), views = $$("[data-view]"), arts = $$("[data-art]"), lines = $$("[data-line]");
  var cards = $$(".acard"), hg = $("[data-hgal]"), track = $("#htrack"), frames = $$(".gf"), gc = $("#gc"), hintT = $(".hint-t");
  var badge = $(".badge svg"), cue = $(".cue");
  var pinnedGal = false;

  function measure() {
    vw = root.clientWidth; vh = window.innerHeight;
    root.classList.toggle("nogal", nogalMQ.matches);
    pinnedGal = animOn && !nogalMQ.matches;
    if (hg) {
      if (pinnedGal) {
        // distance = where the last item ends (plus the side padding) minus the screen width
        var last = track.lastElementChild, padR = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        hg.style.setProperty("--dist", Math.max(0, last.offsetLeft + last.offsetWidth + padR - vw) + "px");
      }
      else hg.style.removeProperty("--dist");
      if (hintT) hintT.textContent = pinnedGal ? "Scroll to move through the work" : "Swipe to move through the work";
      var c = $(".ctr"); if (c) c.style.display = pinnedGal ? "" : "none";
    }
    cards.forEach(function (c) { c._stick = parseFloat(getComputedStyle(c).top) || 0; });
    rows.forEach(function (r) { r._W = r.scrollWidth / 4; });
  }

  // ---------- one loop drives every scroll effect ----------
  function tick() {
    ticking = false;
    var sy = window.pageYOffset || root.scrollTop;
    var docH = root.scrollHeight - vh;
    sp.style.transform = "scaleX(" + (docH > 0 ? clamp(sy / docH, 0, 1) : 0) + ")";
    bar.classList.toggle("on", sy > 24);
    if (!animOn) return;

    stages.forEach(function (el) {
      var r = el.getBoundingClientRect(), span = r.height - vh, s = span > 4 ? clamp(-r.top / span, 0, 1) : 0;
      setVar(el, "--s", s); el._s = s;
    });
    if (words.length) lightWords(stages.filter(function (e) { return e.classList.contains("mani"); })[0]._s || 0);

    views.forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      var v = clamp((vh - r.top) / (vh + r.height), 0, 1); setVar(el, "--v", v);
      if (el.dataset.speed) { var py = Math.round((v - 0.5) * Number(el.dataset.speed)); if (el._py !== py) { el._py = py; el.style.setProperty("--py", py + "px"); } }
    });
    arts.forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      setVar(el, "--d", clamp((vh * 0.9 - r.top) / (r.height * 0.8), 0, 1));
    });
    lines.forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      setVar(el, "--d", clamp((vh * 0.7 - r.top) / r.height, 0, 1));
    });

    // ticker rows run opposite ways with the scroll
    rows.forEach(function (r, i) {
      if (!r._W) return;
      var off = (sy * (i ? 0.5 : 0.38)) % r._W;
      r.style.transform = "translate3d(" + (i ? off - r._W : -off) + "px,0,0)";
    });

    // hero extras
    if (badge) badge.style.transform = "rotate(" + (sy * 0.2) + "deg)";
    if (cue && stages[0]) cue.style.opacity = String(1 - clamp((stages[0]._s || 0) * 6, 0, 1));

    // awards: earlier cards shrink and dim as the next one covers them
    cards.forEach(function (c, i) {
      var nx = cards[i + 1], k = 0;
      if (nx) { var cr = c.getBoundingClientRect(), nr = nx.getBoundingClientRect(); k = clamp(1 - (nr.top - c._stick) / Math.max(cr.height, 1), 0, 1); }
      setVar(c, "--k", k);
    });

    // film strip: counter + parallax inside each frame
    if (pinnedGal && hg) {
      var s = hg._s || 0;
      if (gc) { var n = Math.min(frames.length, Math.floor(s * frames.length) + 1); gc.textContent = (n < 10 ? "0" : "") + n; }
      frames.forEach(function (f) {
        var r = f.getBoundingClientRect(); if (r.right < -100 || r.left > vw + 100) return;
        var fx = Math.round(clamp(-(r.left + r.width / 2 - vw / 2) * 0.07, -r.width * 0.06, r.width * 0.06) * 10) / 10;
        if (f._fx !== fx) { f._fx = fx; f.style.setProperty("--fx", fx + "px"); }
      });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  function onResize() { clearTimeout(resizeT); resizeT = setTimeout(function () { measure(); tick(); }, 120); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
  if (nogalMQ.addEventListener) nogalMQ.addEventListener("change", onResize);
  window.addEventListener("load", function () { measure(); tick(); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { measure(); tick(); });
  measure(); tick();

  // ---------- cursor (mouse only) ----------
  if (fine && !reduce) {
    root.classList.add("has-cur");
    var cur = $("#cur"), cx = 0, cy = 0, tx = 0, ty = 0, raf = 0, shown = false;
    var loop = function () {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      raf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; cx = tx; cy = ty; cur.style.opacity = "1"; }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    doc.addEventListener("mouseover", function (e) { cur.classList.toggle("big", !!(e.target.closest && e.target.closest("[data-lb]"))); });
    doc.addEventListener("mouseleave", function () { cur.style.opacity = "0"; shown = false; });
  }

  // ---------- lightbox ----------
  var lbItems = $$("[data-lb]"), lb = $("#lb"), lbi = $("#lbi"), lbc = $("#lbc"), lbIdx = 0, lastFocus = null;
  function lbShow(i) {
    lbIdx = (i + lbItems.length) % lbItems.length;
    var it = lbItems[lbIdx], img = it.querySelector("img");
    lbi.src = img.currentSrc || img.src; lbi.alt = img.alt;
    lbc.textContent = it.dataset.title + " · " + it.dataset.note;
  }
  function lbOpen(i) { lastFocus = doc.activeElement; lbShow(i); lb.hidden = false; doc.body.style.overflow = "hidden"; $("#lbx").focus(); }
  function lbClose() { lb.hidden = true; doc.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  lbItems.forEach(function (it, i) {
    it.addEventListener("click", function () { lbOpen(i); });
    it.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lbOpen(i); } });
  });
  $("#lbx").addEventListener("click", lbClose);
  $("#lbp").addEventListener("click", function () { lbShow(lbIdx - 1); });
  $("#lbn").addEventListener("click", function () { lbShow(lbIdx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lbClose(); });
  doc.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    else if (e.key === "ArrowLeft") lbShow(lbIdx - 1);
    else if (e.key === "ArrowRight") lbShow(lbIdx + 1);
    else if (e.key === "Tab") { // keep focus inside the viewer
      var f = $$("button", lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var sx = 0;
  lb.addEventListener("touchstart", function (e) { sx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1)); }, { passive: true });
})();
