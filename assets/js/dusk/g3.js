/*! Kheema Bisht Inter College: Dusk, page group 3 (g3.js)
 * Admissions, contact, fees and news. Loads after core.js (and forms.js):
 *   <script src="../assets/js/dusk/g3.js" defer></script>
 * The look lives in theme-c-g3.css. Every layer added here is aria-hidden,
 * pointer-events:none and carries the class kb-deco. No words, no tab stops.
 *
 *   admissions  the school bus drives the admission route (busroute.js, used as
 *               it is): the road runs along the rule over the four steps on wide
 *               screens and down their left edge when they stack. When the bus
 *               reaches a stop, the lamp beside that step number switches on.
 *   contact     the road to the gate: a dotted brass road from the Address card
 *               down to the map, then a pin drops onto the map frame.
 *   news        the cinema screen: the film's light spills onto the wall around it
 *               (drawn once from the poster, 4 times a second while it plays).
 *               Notices rise in when main.js fills the list.
 *   fees        the rules' ticks draw in as the desk comes into view (CSS lamp).
 */
(function (w, d) {
  'use strict';
  var KB = w.KB;
  if (!KB) return;
  var gate = KB.gate, body = d.body, raf = w.requestAnimationFrame.bind(w), NS = 'http://www.w3.org/2000/svg';

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function svg(tag, attrs, parent) {
    var e = d.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function below(el) { var r = el.getBoundingClientRect(); return r.top >= (w.innerHeight || 1); }
  function afterLoad(fn) { if (d.readyState === 'complete') fn(); else w.addEventListener('load', fn); }
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

  /* ======================================================================
     ADMISSIONS: the bus route
     ====================================================================== */
  function admissions() {
    var host = $('.adm-steps[data-fx~="busroute"]');
    if (!host) return;
    var nums = $$('.process-step-num', host), mode = '', mo = null, layerMO = null, waiting = false;

    function want() { return w.innerWidth >= 1100 ? 'across' : 'side'; }
    function setAttrs(m) {
      mode = m;
      host.setAttribute('data-fx-path', m);
      host.classList.toggle('kb-bus-across', m === 'across');
      host.classList.toggle('kb-bus-side', m === 'side');
      if (m === 'across') {
        /* the road lies on the brass rule above the numbers */
        host.setAttribute('data-fx-offset', '0');
        host.setAttribute('data-fx-amp', '3');
      } else {
        host.removeAttribute('data-fx-offset');
        host.setAttribute('data-fx-amp', '9');
      }
    }
    /* the stop the bus is at rests in bus yellow; stops already passed rest in brass */
    function sync(stops) {
      var cur = -1;
      stops.forEach(function (c, i) { if (c.classList.contains('on')) cur = i; });
      nums.forEach(function (n, i) {
        var now = i === cur, past = i < cur && stops[i].classList.contains('on');
        if (now && !n.classList.contains('kb-stop-on')) {
          n.classList.remove('kb-stop-on'); void n.offsetWidth; /* replay the flicker */
        }
        n.classList.toggle('kb-stop-on', now);
        n.classList.toggle('kb-stop-past', past);
      });
    }
    function hook() {
      var lay = $('.kbfx-br', host);
      if (!lay) return false;
      host.classList.add('kb-bus');
      var stops = $$('circle.st', lay);
      if (mo) mo.disconnect();
      if (w.MutationObserver) {
        mo = new MutationObserver(function () { sync($$('circle.st', lay)); });
        mo.observe(lay, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      }
      sync(stops);
      /* the road draws itself once, the first time it is seen */
      if (waiting) KB.inView(host, function () {
        host.classList.remove('kb-road-wait');
        host.classList.add('kb-road-in');
        waiting = false;
      }, { ratio: 0.2 });
      return true;
    }

    setAttrs(want());
    if (gate.motion && below(host)) { waiting = true; host.classList.add('kb-road-wait'); }
    /* core.js loads busroute.js after the page load; the module adds its layer as the host's first child */
    if (w.MutationObserver) {
      layerMO = new MutationObserver(function () { if (hook()) layerMO.disconnect(); });
      layerMO.observe(host, { childList: true });
    }
    hook();

    /* a layout change (wide row <-> stacked steps) needs the other road */
    w.addEventListener('resize', debounce(function () {
      var m = want(), B = w.KBFX && w.KBFX.busroute;
      if (m === mode || !B) return;
      B.destroy(host);
      setAttrs(m);
      B.init(host);
      hook();
    }, 200), { passive: true });
    /* Hindi text changes the step heights: measure the road again */
    d.addEventListener('kb:lang', function () {
      var inst = host.__kbfxBus;
      if (inst) setTimeout(inst.refresh, 60);
    });
  }

  /* ======================================================================
     CONTACT: the road to the gate
     ====================================================================== */
  function contact() {
    var main = $('#main-content'), addr = $('.reach-side .reach-item'), map = $('.contact-map'),
      sec = $('.contact-map-section'), num = $('.reach-number a');
    if (!main || !addr || !map) return;

    /* the phone number rolls in once, only when it starts below the first screen */
    if (num && gate.motion && below(num)) {
      num.setAttribute('data-kb-odo', '');
      num.setAttribute('data-fx-duration', '1100');
      num.setAttribute('data-fx-stagger', '90');
      num.setAttribute('data-fx-turns', '1');
      KB.scan(num.parentNode);
    }

    main.classList.add('kb-pos');
    var box = d.createElement('div'), id = 'kb-road-m' + Math.round(Math.random() * 1e6);
    box.className = 'kb-road kb-deco';
    box.setAttribute('aria-hidden', 'true');
    var s = svg('svg', { focusable: 'false', 'aria-hidden': 'true' }, box),
      defs = svg('defs', {}, s), mask = svg('mask', { id: id, maskUnits: 'userSpaceOnUse' }, defs),
      reveal = svg('path', { 'class': 'kb-road-reveal', fill: 'none', stroke: '#fff', 'stroke-width': '14', 'stroke-linecap': 'round', pathLength: '1' }, mask),
      bed = svg('path', { 'class': 'kb-road-bed', fill: 'none', mask: 'url(#' + id + ')' }, s),
      dots = svg('path', { 'class': 'kb-road-dots', fill: 'none', mask: 'url(#' + id + ')' }, s),
      start = svg('circle', { 'class': 'kb-road-start', r: '4' }, s),
      pin = svg('g', { 'class': 'kb-road-pin' }, s),
      ring = svg('circle', { 'class': 'kb-road-ring', r: '16', cx: '0', cy: '0' }, pin),
      drop = svg('g', { 'class': 'kb-road-drop' }, pin);
    svg('ellipse', { 'class': 'kb-road-shadow', cx: '0', cy: '0', rx: '7', ry: '2.4' }, pin);
    svg('path', { 'class': 'kb-road-pinbody', d: 'M0 0 C-2 -7 -11 -13 -11 -21 A11 11 0 0 1 11 -21 C11 -13 2 -7 0 0 Z' }, drop);
    svg('circle', { 'class': 'kb-road-pindot', cx: '0', cy: '-21', r: '4' }, drop);
    pin.insertBefore(pin.lastChild, drop); /* shadow under the pin */
    main.appendChild(box);

    function build() {
      var m = main.getBoundingClientRect(), a = addr.getBoundingClientRect(), p = map.getBoundingClientRect(),
        W = Math.round(m.width), H = Math.round(m.height);
      if (!W || !a.width || !p.width) return;
      /* lane: in the margin right of the cards, never wider than the gutter */
      var gutter = W - (p.right - m.left), lane = (p.right - m.left) + Math.max(6, Math.min(30, gutter * 0.45)),
        x0 = a.right - m.left - 6, y0 = a.top - m.top + Math.min(a.height * 0.5, 44),
        top = p.top - m.top, px = p.left - m.left + p.width * 0.82, py = top + 10,
        r = Math.min(36, (lane - px) * 0.5), dd;
      dd = 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
        ' C' + (x0 + (lane - x0) * 0.7).toFixed(1) + ' ' + y0.toFixed(1) + ' ' + lane.toFixed(1) + ' ' + (y0 + 8).toFixed(1) + ' ' + lane.toFixed(1) + ' ' + (y0 + 34).toFixed(1) +
        ' L' + lane.toFixed(1) + ' ' + (top - 34 - r).toFixed(1) +
        ' C' + lane.toFixed(1) + ' ' + (top - 30).toFixed(1) + ' ' + px.toFixed(1) + ' ' + (top - 44).toFixed(1) + ' ' + px.toFixed(1) + ' ' + (py - 18).toFixed(1);
      s.setAttribute('width', W); s.setAttribute('height', H); s.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      [reveal, bed, dots].forEach(function (e) { e.setAttribute('d', dd); });
      start.setAttribute('cx', x0.toFixed(1)); start.setAttribute('cy', y0.toFixed(1));
      pin.setAttribute('transform', 'translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')');
    }
    var later = debounce(function () { raf(build); }, 80);
    build();
    if (w.ResizeObserver) new w.ResizeObserver(later).observe(main);
    w.addEventListener('resize', later, { passive: true });
    d.addEventListener('kb:lang', later);
    afterLoad(later);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(later, function () {});

    if (!gate.motion) { box.classList.add('is-drawn'); return; }
    box.classList.add('is-waiting');
    KB.inView(sec || map, function () {
      box.classList.remove('is-waiting');
      box.classList.add('is-drawing');
    }, { ratio: 0.3 });
  }

  /* ======================================================================
     NEWS: the cinema screen and the notice board
     ====================================================================== */
  function news() {
    var frame = $('.news-feature .video-frame'), video = frame && $('video', frame);
    if (frame && video && w.HTMLCanvasElement) cinema(frame, video);

    var list = $('#news-list');
    if (list && w.MutationObserver) {
      var armed = false;
      new MutationObserver(function () {
        if (!list.querySelector('li:not(.news-loading)')) return;
        if (!gate.motion) return;
        list.classList.remove('is-in', 'kb-news-rise');
        if (below(list)) {
          if (armed) return;
          armed = true;
          list.classList.add('kb-arm');
          KB.inView(list, function () { list.classList.add('is-in', 'kb-news-rise'); }, { ratio: 0.1 });
        } else {
          void list.offsetWidth;
          list.classList.add('is-in', 'kb-news-rise');
        }
      }).observe(list, { childList: true });
    }

    var stamp = $('#news-last-updated');
    if (stamp && w.MutationObserver && gate.motion) {
      new MutationObserver(function () {
        stamp.classList.remove('kb-fresh'); void stamp.offsetWidth; stamp.classList.add('kb-fresh');
      }).observe(stamp, { childList: true, characterData: true, subtree: true });
    }
  }

  /* the glow: a 16 x 9 canvas, blurred by CSS. Colours are pulled toward the
     evening (no pink or violet spill on the navy wall, the photo itself is untouched) */
  function cinema(frame, video) {
    var c = d.createElement('canvas'), g, live = 0, timer = 0, onScreen = false, drawn = false;
    c.width = 16; c.height = 9;
    c.className = 'kb-news-glow kb-deco';
    c.setAttribute('aria-hidden', 'true');
    try { g = c.getContext('2d', { willReadFrequently: true }); } catch (e) { g = null; }
    if (!g) return;
    frame.insertBefore(c, frame.firstChild);

    function tone() {
      var img, px, i, r, gg, b, mx, mn, l, s, h, k;
      try { img = g.getImageData(0, 0, 16, 9); } catch (e) { return; }
      px = img.data;
      for (i = 0; i < px.length; i += 4) {
        r = px[i] / 255; gg = px[i + 1] / 255; b = px[i + 2] / 255;
        mx = Math.max(r, gg, b); mn = Math.min(r, gg, b); l = (mx + mn) / 2; s = mx - mn; h = 0;
        if (s > 0) {
          h = mx === r ? ((gg - b) / s) % 6 : mx === gg ? (b - r) / s + 2 : (r - gg) / s + 4;
          h = (h * 60 + 360) % 360;
        }
        /* magenta, pink and violet lose their colour; everything is softened and warmed toward brass */
        k = (h > 250 && h < 350) ? 0.92 : 0.5;
        r = r + (l - r) * k; gg = gg + (l - gg) * k; b = b + (l - b) * k;
        r = r * 0.72 + 0.82 * 0.28; gg = gg * 0.72 + 0.64 * 0.28; b = b * 0.72 + 0.3 * 0.28;
        px[i] = r * 255; px[i + 1] = gg * 255; px[i + 2] = b * 255; px[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    }
    function paint(src) {
      try { g.drawImage(src, 0, 0, 16, 9); } catch (e) { return false; }
      tone();
      if (!drawn) { drawn = true; c.classList.add('is-on'); }
      return true;
    }
    function poster() {
      if (drawn || !video.poster) return;
      var im = new Image();
      im.decoding = 'async';
      im.onload = function () { if (!live) paint(im); };
      im.src = video.poster;
    }
    function tick() {
      timer = 0;
      if (!live || !onScreen || d.hidden) return;
      if (video.readyState >= 2) paint(video);
      timer = setTimeout(tick, 250);
    }
    function run() { if (!timer && live && onScreen && !d.hidden) tick(); }
    var moving = gate.motion && !gate.lite;
    video.addEventListener('play', function () { live = moving ? 1 : 0; run(); });
    video.addEventListener('playing', run);
    ['pause', 'ended', 'emptied'].forEach(function (t) { video.addEventListener(t, function () { live = 0; if (timer) { clearTimeout(timer); timer = 0; } }); });
    d.addEventListener('visibilitychange', run);
    /* the poster glow is drawn after the page load, once the screen is near */
    afterLoad(function () {
      if (!w.IntersectionObserver) { onScreen = true; poster(); return; }
      new IntersectionObserver(function (es) {
        onScreen = es[es.length - 1].isIntersecting;
        if (onScreen) { poster(); run(); }
      }, { rootMargin: '200px 0px' }).observe(frame);
    });
  }

  /* ======================================================================
     FEES: the rules' ticks draw in as the desk comes into view
     ====================================================================== */
  function fees() {
    var rules = $('.fee-rules');
    if (!rules || !gate.motion) return;
    if (below(rules)) {
      rules.classList.add('kb-arm');
      KB.inView(rules, function () { rules.classList.add('is-in'); }, { ratio: 0.3 });
    }
  }

  var cls = body.className;
  if (/\bpage-admissions\b/.test(cls)) admissions();
  if (/\bpage-contact\b/.test(cls)) contact();
  if (/\bpage-news\b/.test(cls)) news();
  if (/\bpage-fees\b/.test(cls)) fees();
})(window, document);
