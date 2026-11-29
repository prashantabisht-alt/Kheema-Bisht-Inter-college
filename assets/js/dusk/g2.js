/*! Kheema Bisht Inter College: Dusk, page group 2 (g2.js)
 * Academics, Facilities and Gallery. Load deferred, right after dusk/core.js.
 * Adds light and motion only: every layer is aria-hidden, pointer-events none,
 * class kb-deco. Pairs with the "DUSK LIGHT LAYER" block of theme-c-g2.css.
 *
 *   academics   the climb: a brass line draws along the five stage cards, its
 *               lamp-head reaches the summit and the summit lamp switches on
 *   facilities  the sun sets (CSS, scroll-driven); then the six room windows
 *               switch on one after another; the safety lamps light in pairs
 *   gallery     album tabs get the gliding bar, the grid rises row by row,
 *               album changes cross-fade, the videos panel arms when shown
 *
 * Title bands carry a photo of the school, so they take no stars (the school
 * is never covered). Finished state = resting CSS. Reduced motion: everything
 * lit, nothing moves.
 */
(function (w, d) {
  'use strict';
  var KB = w.KB, body = d.body;
  if (!KB || !body) return;
  var gate = KB.gate, motion = gate.motion, NS = 'http://www.w3.org/2000/svg',
    SDA = !!(w.CSS && CSS.supports && CSS.supports('animation-timeline: view()')),
    raf = w.requestAnimationFrame.bind(w);

  function $(s, r) { return (r || d).querySelectorAll(s); }
  function each(l, f) { for (var i = 0; i < l.length; i++) f(l[i], i); }
  function pg(n) { return body.classList.contains('pg-' + n); }
  function vh() { return w.innerHeight || 1; }
  function docTop(el) { return el.getBoundingClientRect().top + (w.scrollY || w.pageYOffset || 0); }
  function below(el) { return el.getBoundingClientRect().top >= vh(); }
  function svgEl(tag, attrs) {
    var e = d.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  /* run fn now and again (once per frame) when the layout may have moved */
  function relayout(fn, watch) {
    var q = 0, go = function () { if (!q) { q = 1; raf(function () { q = 0; fn(); }); } };
    w.addEventListener('resize', go, { passive: true });
    w.addEventListener('load', go);
    d.addEventListener('kb:lang', go);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(go, function () {});
    if (watch && w.ResizeObserver) new ResizeObserver(go).observe(watch);
    fn();
  }

  /* =====================================================================
     ACADEMICS: the climb
     ===================================================================== */
  function climb() {
    var row = d.querySelector('.journey-row');
    if (!row) return;
    var cards = [].filter.call(row.children, function (c) { return c.classList.contains('stage-card'); }),
      lamp = row.querySelector('.stage-lamp');
    if (cards.length < 2) return;

    var svg = svgEl('svg', { 'class': 'kb-climb kb-deco', 'aria-hidden': 'true', focusable: 'false' }),
      defs = svgEl('defs', {}),
      grad = svgEl('linearGradient', { id: 'kb-climb-g', gradientUnits: 'userSpaceOnUse' }),
      paths = ['glow', 'line', 'halo', 'head'].map(function (n) {
        return svgEl('path', { 'class': 'kb-climb-' + n, pathLength: '1' });
      });
    grad.appendChild(svgEl('stop', { offset: '0', 'stop-color': '#d2a24c' }));
    grad.appendChild(svgEl('stop', { offset: '0.7', 'stop-color': '#e3b35a' }));
    grad.appendChild(svgEl('stop', { offset: '1', 'stop-color': '#ffc72c' }));
    defs.appendChild(grad);
    svg.appendChild(defs);
    each(paths, function (p) { svg.appendChild(p); });
    row.appendChild(svg);
    row.classList.add('kb-climb-on');

    /* the climb plays when the row starts in the lower part of the first screen or
       below it; a stage already on the first screen stays lit (nothing visible changes) */
    var armed = motion && row.getBoundingClientRect().top >= 0.6 * vh(), drawn = false, lit = false,
      marks = [], tLamp = Infinity, frac = [], keep = cards.map(function (c) { return c.getBoundingClientRect().top < vh(); });
    if (armed) {
      row.classList.add('kb-climb-arm');
      if (SDA) row.classList.add('kb-climb-sd');
      each(cards, function (c, i) { if (keep[i]) c.classList.add('is-passed'); });
      if (lamp && lamp.getBoundingClientRect().top < vh()) { lit = true; lamp.classList.add('is-on'); }
    }

    function geometry() {
      /* layout boxes (offset*), so a card that is still mid-reveal does not shift the line */
      var W = row.offsetWidth, H = row.offsetHeight,
        rects = cards.map(function (c) { return { l: c.offsetLeft, r: c.offsetLeft + c.offsetWidth, t: c.offsetTop }; }),
        stack = Math.abs(rects[1].l - rects[0].l) < 2, pts = [], starts = [], i, r, x, y, L = 0, h = vh(), s, e, cs, ce;
      function add(px, py) {
        var p = pts[pts.length - 1];
        if (p) L += Math.abs(px - p[0]) + Math.abs(py - p[1]);
        pts.push([px, py]);
      }
      if (!stack) {
        /* along the treads (the brass top border) and up each riser */
        for (i = 0; i < rects.length; i++) {
          r = rects[i]; y = r.t + 1;
          if (i) add(r.l + 0.5, pts[pts.length - 1][1]);
          add(i ? r.l + 0.5 : r.l, y);
          starts.push(L);
          if (i < rects.length - 1) add(r.r, y);
          else {
            x = lamp && lamp.offsetParent === cards[i] ? r.l + lamp.offsetLeft + lamp.offsetWidth / 2 : r.r - 30;
            add(x, y);
          }
        }
        s = pts[0][1]; e = pts[pts.length - 1][1];
        cs = 0.1 * h + s; ce = cs + 0.42 * h;
        grad.setAttribute('x1', '0'); grad.setAttribute('x2', String(W)); grad.setAttribute('y1', '0'); grad.setAttribute('y2', '0');
      } else {
        /* down the left rail, through the diamond node of each stage */
        x = rects[0].l + 1;
        for (i = 0; i < rects.length; i++) { add(x, rects[i].t + 31); starts.push(L); }
        s = pts[0][1]; e = pts[pts.length - 1][1];
        cs = 0.38 * h + s; ce = Math.max(cs + 200, 0.5 * h + e);
        grad.setAttribute('x1', '0'); grad.setAttribute('x2', '0'); grad.setAttribute('y1', String(Math.round(s))); grad.setAttribute('y2', String(Math.round(e)));
      }
      var dStr = 'M' + pts.map(function (p) { return Math.round(p[0] * 10) / 10 + ' ' + Math.round(p[1] * 10) / 10; }).join('L');
      svg.setAttribute('width', String(W));
      svg.setAttribute('height', String(H));
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      each(paths, function (p) { p.setAttribute('d', dStr); });
      row.style.setProperty('--kb-cs', Math.round(cs) + 'px');
      row.style.setProperty('--kb-ce', Math.round(ce) + 'px');
      /* scroll positions where the drawing end reaches each stage and the summit */
      var base = docTop(row) - h;
      frac = starts.map(function (v) { return L ? v / L : 0; });
      marks = frac.map(function (f) { return base + cs + f * (ce - cs); });
      tLamp = base + ce - 2;
    }
    relayout(geometry, row);
    if (!armed) return;

    function setLamp() { if (!lit && lamp) { lit = true; lamp.classList.add('is-on'); } }
    if (SDA) {
      KB.onScroll(function (y) {
        for (var i = 0; i < cards.length; i++) {
          var on = keep[i] || y >= marks[i] - 1;
          if (on !== cards[i].classList.contains('is-passed')) cards[i].classList.toggle('is-passed', on);
        }
        if (y >= tLamp) setLamp();
      });
    } else {
      /* no scroll timelines: the line draws once, over 1.6 s */
      KB.inView(row, function () {
        if (drawn) return;
        drawn = true;
        row.classList.add('is-drawn');
        each(cards, function (c, i) { setTimeout(function () { c.classList.add('is-passed'); }, frac[i] * 1600); });
        setTimeout(setLamp, 1600);
      }, { ratio: 0.4 });
    }
  }

  /* =====================================================================
     FACILITIES: the sun sets, the lights stay on
     ===================================================================== */
  function windows() {
    var bento = d.querySelector('.fac-bento'), solar = bento && bento.querySelector('.fac-card--solar');
    if (!solar) return;
    var cards = [].filter.call(bento.children, function (c) { return c !== solar && c.classList.contains('fac-card'); });
    bento.classList.add('kb-win');
    if (!motion || !below(bento)) return;
    bento.classList.add('kb-win-arm');
    function light(c) { c.classList.add('is-on'); }
    var phone = w.matchMedia && w.matchMedia('(max-width: 720px)').matches;
    if (phone || !SDA) {
      /* the cards stack (or the sun is simply set): each window lights as its card comes in */
      each(cards, function (c) { KB.inView(c, light, { ratio: 0.4 }); });
      return;
    }
    var T = Infinity, fired = false;
    relayout(function () { T = docTop(solar) - vh() + 0.6 * (vh() + solar.offsetHeight); }, bento);
    KB.onScroll(function (y) {
      if (fired || y < T) return;
      fired = true;
      /* the moment the sun is gone, the rooms switch on one after another;
         a room that is off screen at its turn lights when it comes into view */
      each(cards, function (c, i) {
        setTimeout(function () {
          var r = c.getBoundingClientRect();
          if (r.bottom > 0 && r.top < vh()) light(c); else KB.inView(c, light, { ratio: 0.2 });
        }, i * 120);
      });
    });
  }

  function safety() {
    var grid = d.querySelector('.fac-safety .safety-grid'), lamp = d.querySelector('.fac-safety .safety-lamp');
    if (!grid) return;
    var items = $('.safety-item', grid), start = 0;
    grid.classList.add('kb-safe');
    if (!motion || !below(grid)) return;
    grid.classList.add('kb-safe-arm');
    /* someone walks the campus switching lights on: the big lamp first, then
       the icons two at a time, 80 ms apart (a pair still off screen waits) */
    function begin() { if (!start) start = Date.now() + 650; }
    if (lamp) KB.inView(lamp, begin, { ratio: 0.4 }); else begin();
    each(items, function (it, i) {
      var k = i >> 1;
      KB.inView(it, function () {
        begin();
        var wait = Math.max(0, start + k * 80 - Date.now());
        setTimeout(function () { it.classList.add('is-on'); }, wait);
      }, { ratio: 0.5 });
    });
  }

  /* =====================================================================
     GALLERY
     ===================================================================== */
  var VT = typeof d.startViewTransition === 'function';
  function crossFade(sel) {
    /* replay the click inside a short view transition: main.js and the page
       script still do the switch, the grid only cross-fades */
    var replaying = false;
    d.addEventListener('click', function (e) {
      /* only the visitor's own clicks (the page's #videos deep link clicks during load) */
      if (replaying || !e.isTrusted || !VT || !motion || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var t = e.target && e.target.closest ? e.target.closest(sel) : null;
      if (!t || t.classList.contains('active') || d.documentElement.hasAttribute('data-fx-vt-busy')) return;
      e.stopImmediatePropagation();
      var html = d.documentElement, vt;
      html.classList.add('kb-xfade');
      try {
        vt = d.startViewTransition(function () { replaying = true; try { t.click(); } finally { replaying = false; } });
      } catch (x) { html.classList.remove('kb-xfade'); replaying = true; t.click(); replaying = false; return; }
      var done = function () { html.classList.remove('kb-xfade'); };
      vt.finished.then(done, done);
      if (vt.ready) vt.ready.then(null, function () {});
      if (vt.updateCallbackDone) vt.updateCallbackDone.then(null, function () {});
    }, true);
  }

  function riseGrid(grid) {
    if (!motion || !grid || grid.__kbRise) return;
    grid.__kbRise = 1;
    var h = vh(), rows = {}, keys = [];
    /* read */
    each(grid.children, function (f) {
      var r = f.getBoundingClientRect(), k;
      if (r.top < h) return;
      k = Math.round(r.top);
      if (!rows[k]) { rows[k] = []; keys.push(k); }
      rows[k].push(f);
    });
    /* write */
    each(keys, function (k) {
      each(rows[k], function (f, i) { f.style.setProperty('--i', i); f.classList.add('kb-rise'); });
      KB.inView(rows[k][0], function () { each(rows[k], function (f) { f.classList.add('is-in'); }); }, { ratio: 0.12 });
    });
  }

  function gallery() {
    var root = d.getElementById('gallery-root');
    crossFade('.gallery-tab, .gallery-mode-tab');
    if (root && w.MutationObserver) {
      var look = function () {
        var tabs = root.querySelector('.gallery-tabs');
        if (tabs && !tabs.hasAttribute('data-kb-tabs')) { tabs.setAttribute('data-kb-tabs', ''); KB.scan(root); }
        riseGrid(root.querySelector('.gallery-grid'));
      };
      new MutationObserver(look).observe(root, { childList: true, subtree: true });
      look();
    }

    /* videos: a small arched window with the play mark sits beside the film's
       notes (never over the poster, which shows the students); it lights with
       the frame and turns to a lit window while the film plays */
    each($('.video-card'), function (card) {
      var v = card.querySelector('video'), bodyEl = card.querySelector('.video-card-body'), i;
      if (!v || !bodyEl) return;
      i = d.createElement('i');
      i.className = 'kb-play kb-deco';
      i.setAttribute('aria-hidden', 'true');
      bodyEl.appendChild(i);
      var sync = function () { card.classList.toggle('is-playing', !v.paused && !v.ended); };
      v.addEventListener('play', sync); v.addEventListener('pause', sync); v.addEventListener('ended', sync);
    });

    /* the videos panel is hidden at load, so the engine never armed it:
       arm its titles and cards the first time it is shown */
    var panel = d.getElementById('panel-videos'), armedV = false;
    function armVideos() {
      if (armedV || !panel || panel.style.display === 'none' || !panel.offsetHeight) return;
      armedV = true;
      if (!motion) return;
      var h = vh(), jobs = [];
      each($('.video-group-title, .video-gallery-grid > .video-card', panel), function (el) {
        if (el.getBoundingClientRect().top >= h) jobs.push(el);
      });
      each(jobs, function (el) {
        if (el.classList.contains('video-card')) el.style.setProperty('--i', [].indexOf.call(el.parentNode.children, el));
        el.classList.add('kb-g2-wait');
        KB.inView(el, function () { el.classList.add('is-in'); }, { ratio: 0.15 });
      });
    }
    if (panel && w.MutationObserver) {
      new MutationObserver(function () { raf(armVideos); }).observe(panel, { attributes: true, attributeFilter: ['style'] });
      armVideos();
    }
  }

  if (pg('academics')) climb();
  if (pg('facilities')) { windows(); safety(); }
  if (pg('gallery')) gallery();
})(window, document);
