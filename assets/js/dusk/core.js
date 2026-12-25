/*! Kheema Bisht Inter College: Dusk, the light engine (core.js)
 *
 * Load deferred, after main.js and theme-c.js, before the page script:
 *   <script src="assets/js/dusk/core.js" defer></script>
 * Pairs with assets/css/theme-c-fx.css. Adds light, motion and touch only:
 * no words, no links, no tab stops. Every layer it adds is aria-hidden,
 * pointer-events:none and carries the class kb-deco.
 *
 * WHAT IT DOES ON EVERY PAGE
 *   --eve          one number on <html>, 0 (last gold light) .. 1 (night), from
 *                  the scroll position, written in 24 steps. <body data-eve-start
 *                  data-eve-end data-eve-clock="off">, or ?eve=0.5 to pin it.
 *   first screen   whatever starts on the first screen is never hidden. Only
 *                  elements below it are armed (.kb-arm) and revealed in view.
 *   grain          <i class="kb-grain"> in each dark ground (data-kb-grain="off").
 *   stars          title bands and footer (data-kb-stars="off"), plus any
 *                  data-fx="starfield" host in the markup.
 *   pointer lamp   a brass light on dark grounds, mouse and pen only
 *                  (data-kb-lamp="off", or data-kb-lamp="300,0.3" = size,intensity).
 *   tap ring       one brass ring where a finger taps a dark ground.
 *   fx modules     starfield, tilt, petals, busroute, inkletters, ridge are
 *                  loaded after the page load, only when a data-fx host asks
 *                  for them and the device passes the gates.
 *
 * ATTRIBUTES (finished state = the resting CSS)
 *   data-kb-shutter   photo frame opens bottom to top
 *   data-kb-arch      arched frame opens from a slit
 *   data-kb-lit       card or arch gets .is-lit once 40% in view
 *   data-kb-switch    lamp flickers on ("settle": bus yellow, then brass-light)
 *   data-kb-rim=".card"  on a grid: the border of each card warms near the pointer
 *                     (empty value = the element itself)
 *   data-kb-stagger   sets --i (0, 1, 2 ..) on each child; ="40" sets the step in ms
 *   data-kb-read      paragraphs fill with light as they are read (scroll-driven)
 *   data-kb-lens      statement heading comes into focus (scroll-driven, one per page)
 *   data-kb-ink       strokes of an inline SVG draw in
 *   data-kb-rule      a brass rule draws from its start edge (see theme-c-fx.css)
 *   data-kb-seal      a rank chip lands like a seal
 *   data-kb-marks     four brass register marks at the corners of a frame
 *   data-kb-tabs      one brass bar glides under the active tab of a tab row
 *   data-kb-odo       number rolls (KBFX.odometer), then gets .is-rolled
 *   data-kb-hi="..."  Hindi text for an element main.js does not translate
 *                     (also data-kb-hi-placeholder, -label, -alt)
 *   data-kb-static    on an h2: no heading rise
 *
 * SCRIPT API (window.KB, ready as soon as this file has run)
 *   KB.gate   {motion, fine, touch, lowPower, saveData, lite}
 *   KB.eve    the current number (0..1)
 *   KB.inView(el, fn, {once: true, ratio: 0.4})   fn(el, isIn, entry)
 *                     (the browser cannot see an element that is fully clipped or
 *                     scaled to zero: hide a waiting element with opacity)
 *   KB.once(key)      true the first time in a browser session
 *   KB.load('petals') promise for KBFX.petals (also 'spotlight', 'odometer')
 *   KB.scan(root)     run the attributes again on content added later (a list or
 *                     grid that main.js fills): pass the parent of the new nodes
 *   KB.onScroll(fn)   fn(scrollY, progress) inside the engine's one scroll frame
 *   KB.buzz()         Android only: one short buzz for a tap that commits something
 *                     (already wired to the admission and contact forms; never on fees)
 *   KB.ready          true once kb:ready has fired
 * EVENTS on document
 *   kb:ready          at DOMContentLoaded (every deferred page script has run)
 *   kb:lang           detail {lang}, after every language switch
 *   kb:idle, kb:wake  from theme-c.js: 40 s without input, and the next input.
 *                     Star canvases freeze to a still picture in between.
 * LIGHT TIER (html.kb-lite): Save-Data, a low-power device, or a measured slow
 *   start (under ~30 fps over 2.6 s, measured only in the top window; ?kbfull resets it). Stars become one still frame; no tilt, pointer lamp or page cut.
 */
(function (w, d) {
  'use strict';
  if (w.KB && w.KB.v) return;

  var root = d.documentElement, nav = w.navigator,
    src = (d.currentScript && d.currentScript.src) || '',
    FX = src.replace(/dusk\/core\.js.*$/, 'fx/'),
    raf = w.requestAnimationFrame ? w.requestAnimationFrame.bind(w) : function (f) { return setTimeout(f, 16); },
    PASSIVE = { passive: true };

  function $(s, r) { return (r || d).querySelectorAll(s); }
  function each(l, f) { for (var i = 0; i < l.length; i++) f(l[i], i); }
  function mm(q) { return !!(w.matchMedia && w.matchMedia(q).matches); }
  function store(k, v) {
    try { if (v === undefined) return w.sessionStorage.getItem(k); w.sessionStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function fire(name, detail) {
    var ev;
    try { ev = new CustomEvent(name, { detail: detail || {} }); } catch (e) { return; }
    d.dispatchEvent(ev);
  }
  function has(el, token) { return (' ' + (el.getAttribute('data-fx') || '') + ' ').indexOf(' ' + token + ' ') >= 0; }

  /* ---------- gates ---------- */
  var conn = nav.connection || {}, gate = {
    motion: !mm('(prefers-reduced-motion: reduce)'),
    fine: mm('(hover: hover) and (pointer: fine)'),
    touch: false,
    lowPower: nav.hardwareConcurrency <= 4 || nav.deviceMemory <= 4,
    saveData: !!conn.saveData,
    lite: false
  };
  gate.touch = !gate.fine;
  gate.lite = gate.saveData || gate.lowPower || store('kb-lite2') === '1';
  if (/[?&]kbfull\b/.test(w.location.search)) { gate.lite = false; store('kb-lite2', '0'); }

  /* dark grounds: where the focus ring is brass and a tap leaves a ring */
  var DARK = '.site-header, .announcement-bar, .hero, .dusk-band, .why-panorama, .fame, .helpdesk-band, .voices, ' +
      '.site-footer, .on-dusk, .breadcrumbs, .page-title, .page-band, .section-dusk, .section-night, .cta-band, .photo-band',
    /* dark grounds that take grain and the pointer lamp (no photo behind them) */
    GROUNDS = '.dusk-band, .fame, .section-night, .section-dusk, .cta-band, .helpdesk-band, .site-footer, .page-title, .page-band:not(.has-photo)',
    STAR_BANDS = '.page-title, .page-band, .site-footer',
    CONTROLS = 'a, button, input, select, textarea, summary, label, [role="button"], [tabindex], img, picture, video, canvas, figure, iframe';

  /* ---------- sky light: --eve ---------- */
  var E = { start: 0, end: 1, pin: null, step: -1, val: 0 },
    meta = d.querySelector('meta[name="theme-color"]'), scrollFns = [], ticking = 0;

  function eveSetup() {
    var b = d.body, s = parseFloat(b.getAttribute('data-eve-start')), e = parseFloat(b.getAttribute('data-eve-end')),
      m = /[?&]eve=([\d.]+)/.exec(w.location.search), t, h, n;
    E.start = isFinite(s) ? s : 0;
    E.end = Math.max(E.start, isFinite(e) ? e : 1);
    if (m) E.pin = Math.min(1, Math.max(0, +m[1] || 0));
    else if (b.getAttribute('data-eve-clock') !== 'off' && !nav.webdriver) {
      /* evening clock: between 18:00 and 05:00 in Khatima (UTC+5:30) the page starts a little later */
      t = new Date(); h = (t.getUTCHours() + t.getUTCMinutes() / 60 + 5.5) % 24; n = (h + 6) % 24; /* hours since 18:00 */
      if (n < 11) E.start = Math.min(E.end, E.start + 0.25 * Math.min(1, n / 3, (11 - n) / 2));
    }
  }
  function progress() {
    var max = root.scrollHeight - w.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, (w.scrollY || w.pageYOffset || 0) / max)) : 0;
  }
  function eveWrite(y, p) {
    var v = E.pin != null ? E.pin
        : root.scrollHeight < 1.3 * w.innerHeight ? (E.start + E.end) / 2
        : E.start + (E.end - E.start) * p,
      s = Math.round(v * 24);
    if (s === E.step) return;
    E.step = s; E.val = s / 24;
    root.style.setProperty('--eve', String(Math.round(E.val * 1e4) / 1e4));
    /* the phone's browser bar follows the header ground (--dusk) */
    if (meta) meta.setAttribute('content', 'rgb(' + Math.round(38 - 13 * E.val) + ',' + Math.round(43 - 10 * E.val) + ',' + Math.round(82 - 14 * E.val) + ')');
  }
  function frame() {
    ticking = 0;
    var y = w.scrollY || w.pageYOffset || 0, p = progress();
    for (var i = 0; i < scrollFns.length; i++) scrollFns[i](y, p);
  }
  function onScroll() { if (!ticking) { ticking = 1; raf(frame); } }

  /* ---------- in view ---------- */
  var ios = {}, subs = w.WeakMap ? new WeakMap() : null;
  function observer(key) {
    return ios[key] || (ios[key] = new IntersectionObserver(function (ens, ob) {
      each(ens, function (en) {
        var el = en.target, list = subs.get(el) || [], keep = [], mine = 0,
          isIn = en.isIntersecting && en.intersectionRatio >= +key - 0.01;
        each(list, function (s) {
          if (s.key !== key) { keep.push(s); return; }
          if (isIn) { s.was = 1; s.fn(el, true, en); if (!s.once) { keep.push(s); mine = 1; } }
          else { if (s.was) { s.was = 0; s.fn(el, false, en); } keep.push(s); mine = 1; }
        });
        subs.set(el, keep);
        if (!mine) ob.unobserve(el);
      });
    }, { threshold: +key ? [0, +key] : [0] }));
  }
  /* fn(el, isIn, entry). once (default true): called a single time, when `ratio` of the element is in view.
     An element taller than the screen counts as in view when it fills `ratio` of the screen. */
  function inView(el, fn, o) {
    if (!el || !fn) return;
    o = o || {};
    if (!w.IntersectionObserver || !subs) { fn(el, true, null); return; }
    var ratio = o.ratio == null ? 0.4 : o.ratio, vh = w.innerHeight || 1,
      h = o.h != null ? o.h : el.getBoundingClientRect().height,
      key = Math.max(0.01, h > vh ? ratio * vh / h : ratio).toFixed(2),
      list = subs.get(el) || [];
    list.push({ fn: fn, once: o.once !== false, key: key, was: 0 });
    subs.set(el, list);
    observer(key).observe(el);
  }

  /* ---------- once per browser session ---------- */
  function once(key) {
    if (store('kb1:' + key)) return false;
    store('kb1:' + key, '1');
    return true;
  }

  /* ---------- fx modules ---------- */
  var files = {}, ALIAS = { spotlight: 'tilt', odometer: 'magnetic' };
  function load(name) {
    var file = ALIAS[name] || name, K = function () { return w.KBFX && w.KBFX[name]; };
    if (K()) return Promise.resolve(K());
    if (!files[file]) files[file] = new Promise(function (ok, no) {
      var s = d.createElement('script');
      s.src = FX + file + '.js'; s.async = true;
      s.onload = function () { ok(); };
      s.onerror = function () { delete files[file]; no(new Error('KB.load: ' + file)); };
      d.head.appendChild(s);
    });
    return files[file].then(K);
  }
  /* take one effect off a host that fails its gate, before the module starts itself */
  function strip(el, token) {
    var left = (el.getAttribute('data-fx') || '').split(/\s+/).filter(function (t) { return t && t !== token; });
    el.setAttribute('data-fx', left.join(' '));
    el.setAttribute('data-kb-gated', ((el.getAttribute('data-kb-gated') || '') + ' ' + token).trim());
  }
  function afterLoad(fn) {
    var go = function () { if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1500 }); else setTimeout(fn, 200); };
    if (d.readyState === 'complete') go(); else w.addEventListener('load', go);
  }

  /* ---------- reveals ---------- */
  var seen = {},
    TIMED = [['[data-kb-shutter]', 0.15], ['[data-kb-arch]', 0.15], ['[data-kb-seal]', 0.5],
      ['[data-kb-switch]', 0.4], ['[data-kb-ink]', 0.3], ['[data-kb-rule]', 0.3]];

  function show(el) {
    el.classList.add('is-in');
    /* once the reveal has played the element goes back to plain resting CSS */
    setTimeout(function () { el.classList.remove('kb-arm'); }, 2600 + 80 * (parseFloat(w.getComputedStyle(el).getPropertyValue('--i')) || 0));
  }
  function below(r, vh) { return (r.width || r.height) && r.top >= vh; }

  function scan(scope) {
    scope = scope && scope.querySelectorAll ? scope : d;
    var vh = w.innerHeight, jobs = [], motion = gate.motion,
      /* each attribute is handled once per element, however often scan() runs */
      fresh = function (sel) {
        var set = seen[sel] || (seen[sel] = new WeakSet()), out = [];
        each($(sel, scope), function (el) { if (!set.has(el)) { set.add(el); out.push(el); } });
        return out;
      };

    /* ----- read ----- */
    if (motion) {
      each(TIMED, function (t) {
        each(fresh(t[0]), function (el) {
          var r = el.getBoundingClientRect();
          if (!below(r, vh)) return;
          /* a rule drawn on the element itself waits at scale 0, which the in-view check cannot see: watch its parent */
          var self = t[0] === '[data-kb-rule]' && / self /.test(' ' + el.getAttribute('data-kb-rule') + ' ') && el.parentElement;
          jobs.push({ el: el, arm: 'kb-arm', ratio: self ? 0.1 : t[1], h: self ? null : r.height, watch: self || el, ink: t[0] === '[data-kb-ink]' });
        });
      });
      each(fresh('main h2'), function (el) {
        if (el.closest('[data-reveal], [data-kb-lens], [data-kb-static], .visually-hidden')) return;
        var r = el.getBoundingClientRect(), cs, k;
        if (!below(r, vh)) return;
        cs = w.getComputedStyle(el); k = el.previousElementSibling;
        jobs.push({ el: el, ratio: 0.3, h: r.height,
          arm: 'kb-arm kb-h' + (el.classList.contains('is-latin') && r.height < 1.6 * (parseFloat(cs.lineHeight) || 1e3) ? ' kb-w' : ''),
          kick: k && k.matches('.kicker, .section-eyebrow') ? k : null });
      });
      each(fresh('[data-kb-read]'), function (el) {
        var ps = el.matches('p') ? [el] : $('p', el);
        each(ps.length ? ps : [el], function (p) { if (below(p.getBoundingClientRect(), vh)) jobs.push({ el: p, sd: 'kb-sd kb-read' }); });
      });
      each(fresh('[data-kb-lens]'), function (el) { if (below(el.getBoundingClientRect(), vh)) jobs.push({ el: el, sd: 'kb-sd' }); });
      /* [data-reveal] on the first screen (or above it) is simply shown; theme-c.js reveals the rest */
      each(fresh('[data-reveal]'), function (el) { if (!below(el.getBoundingClientRect(), vh)) jobs.push({ el: el, vis: 1 }); });
    }
    each(fresh('[data-kb-lit]'), function (el) {
      var r = el.getBoundingClientRect();
      jobs.push(motion && below(r, vh) ? { el: el, arm: 'kb-arm', lit: 1, ratio: 0.4, h: r.height } : { el: el, cls: 'is-lit' });
    });
    var rims = fresh('[data-kb-rim]').map(rimRead), marks = fresh('[data-kb-marks]').map(function (el) {
        var cs = w.getComputedStyle(el);
        return { el: el, pos: cs.position === 'static', inside: cs.overflowX !== 'visible' || cs.overflowY !== 'visible' };
      }),
      tabRows = fresh('[data-kb-tabs]').map(function (el) { return { el: el, pos: w.getComputedStyle(el).position === 'static' }; }),
      grounds = fresh(GROUNDS).map(function (el) {
        var cs = w.getComputedStyle(el);
        /* a ground painted with a photo takes no grain: photos stay clean */
        return { el: el, pos: cs.position === 'static', photo: /url\((?!["']?data:)/.test(cs.backgroundImage) };
      }),
      stag = fresh('[data-kb-stagger]'), odos = fresh('[data-kb-odo]');

    /* ----- write ----- */
    each(jobs, function (j) {
      var c = j.el.classList;
      if (j.arm) c.add.apply(c, j.arm.split(' '));
      if (j.sd) c.add.apply(c, j.sd.split(' '));
      if (j.vis) c.add('is-visible');
      if (j.cls) c.add(j.cls);
      if (j.kick) j.kick.classList.add('kb-arm', 'kb-k');
      if (j.ink) each($('path, line, polyline, polygon, circle, ellipse, rect', j.el), function (s) {
        if (!s.hasAttribute('pathLength')) s.setAttribute('pathLength', '1');
      });
    });
    each(stag, index);
    each(rims, rimWrite);
    each(marks, function (m) {
      var i = d.createElement('i');
      i.className = 'kb-marks kb-deco' + (m.inside ? ' is-inside' : '');
      i.setAttribute('aria-hidden', 'true');
      if (m.pos) m.el.classList.add('kb-pos');
      m.el.appendChild(i);
    });
    each(grounds, function (g) {
      g.el.classList.add('kb-ground');
      if (g.pos) g.el.classList.add('kb-pos');
      if (g.photo || g.el.getAttribute('data-kb-grain') === 'off') return;
      var i = d.createElement('i');
      i.className = 'kb-grain kb-deco';
      i.setAttribute('aria-hidden', 'true');
      g.el.insertBefore(i, g.el.firstChild);
    });
    each(tabRows, tabsSetup);
    hindi(scope);

    /* ----- observe ----- */
    each(jobs, function (j) {
      if (!j.arm) return;
      inView(j.watch || j.el, function () {
        if (j.lit) { j.el.classList.add('is-lit'); return; }
        if (j.kick) show(j.kick);
        show(j.el);
      }, { ratio: j.ratio, h: j.h });
    });
    each(odos, odo);
  }

  /* ----- stagger: --i on each child, kept in step when children change ----- */
  var stagMO = w.MutationObserver ? new MutationObserver(function (recs) { each(recs, function (r) { index(r.target); }); }) : null;
  function index(el) {
    var step = parseFloat(el.getAttribute('data-kb-stagger'));
    if (step > 0) el.style.setProperty('--kb-step', step + 'ms');
    each(el.children, function (c, i) { if (c.style.getPropertyValue('--i') !== String(i)) c.style.setProperty('--i', i); });
    if (stagMO && !el.__kbStag) { el.__kbStag = 1; stagMO.observe(el, { childList: true }); }
  }

  /* ----- rim light ----- */
  function rimCards(g) {
    var sel = g.getAttribute('data-kb-rim');
    return sel ? [].slice.call($(sel, g)) : [g];
  }
  function rimCardRead(c) {
    var cs = w.getComputedStyle(c);
    return { el: c, pos: cs.position === 'static', b: parseFloat(cs.borderTopWidth) || 0,
      slot: w.getComputedStyle(c, '::before').content === 'none' ? 'b' : w.getComputedStyle(c, '::after').content === 'none' ? 'a' : 'i' };
  }
  function rimCardWrite(c) {
    var el = c.el, i;
    el.__kbRim = 1;
    el.classList.add('kb-rim');
    if (c.slot !== 'i') el.classList.add('kb-rim-' + c.slot);
    if (c.pos) el.classList.add('kb-pos');
    el.style.setProperty('--rim-o', -c.b + 'px');
    if (c.slot === 'i') {
      i = d.createElement('i'); i.className = 'kb-rim-i kb-deco'; i.setAttribute('aria-hidden', 'true'); el.appendChild(i);
    }
  }
  function rimRead(g) { return { el: g, cards: rimCards(g).map(rimCardRead) }; }
  function rimWrite(g) {
    var grid = g.el, cards = [], x = 0, y = 0, busy = 0;
    each(g.cards, function (c) { rimCardWrite(c); cards.push(c.el); });
    if (!gate.motion) return; /* still: the focus version only (CSS) */
    function sync() { /* cards added later (a grid main.js fills) */
      var late = rimCards(grid).filter(function (c) { return !c.__kbRim; }).map(rimCardRead);
      each(late, function (c) { rimCardWrite(c); cards.push(c.el); });
    }
    function paint() {
      busy = 0;
      var rs = cards.map(function (c) { return c.getBoundingClientRect(); });
      each(cards, function (c, i) {
        var r = rs[i], near = x > r.left - 240 && x < r.right + 240 && y > r.top - 240 && y < r.bottom + 240;
        if (near) {
          c.style.setProperty('--x', Math.round(x - r.left) + 'px');
          c.style.setProperty('--y', Math.round(y - r.top) + 'px');
          c.style.setProperty('--lit', '1');
          c.classList.add('is-near');
        } else if (c.classList.contains('is-near')) dim(c);
      });
    }
    function dim(c) { c.style.removeProperty('--lit'); c.classList.remove('is-near'); }
    grid.addEventListener('pointerenter', sync, PASSIVE);
    grid.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      if (!busy) { busy = 1; raf(paint); }
    }, PASSIVE);
    grid.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') each(cards, dim); }, PASSIVE);
    /* touch: the tapped card lights, then fades in 600 ms */
    grid.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch') return;
      sync();
      var c = cards.filter(function (k) { return k.contains(e.target); })[0], r;
      if (!c) return;
      r = c.getBoundingClientRect();
      c.style.setProperty('--x', Math.round(e.clientX - r.left) + 'px');
      c.style.setProperty('--y', Math.round(e.clientY - r.top) + 'px');
      c.style.setProperty('--lit', '1'); c.classList.add('is-near');
      setTimeout(function () { dim(c); }, 260);
    }, PASSIVE);
  }

  /* ----- tabs: one bar under the active tab ----- */
  var tabRows = [];
  function tabsSetup(t) {
    var row = t.el, lamp = d.createElement('i'), wait = 0;
    lamp.className = 'kb-tab-lamp kb-deco'; lamp.setAttribute('aria-hidden', 'true');
    row.classList.add('kb-tabs-on');
    if (t.pos) row.classList.add('kb-pos');
    row.appendChild(lamp);
    function place() {
      wait = 0;
      var a = row.querySelector('.active, [aria-selected="true"], .is-active'), cs, pl, pr, x, y, r, rr;
      if (!a || !a.offsetWidth) { lamp.classList.remove('is-set'); return; }
      cs = w.getComputedStyle(a); pl = parseFloat(cs.paddingLeft) || 0; pr = parseFloat(cs.paddingRight) || 0;
      if (a.offsetParent === row) { x = a.offsetLeft; y = a.offsetTop; }
      else { r = a.getBoundingClientRect(); rr = row.getBoundingClientRect(); x = r.left - rr.left + row.scrollLeft - row.clientLeft; y = r.top - rr.top + row.scrollTop - row.clientTop; }
      lamp.style.setProperty('--x', Math.round(x + pl) + 'px');
      lamp.style.setProperty('--y', Math.round(y + a.offsetHeight - 1) + 'px');
      lamp.style.setProperty('--w', Math.max(0, Math.round(a.offsetWidth - pl - pr)) + 'px');
      if (!lamp.classList.contains('is-set')) raf(function () { raf(function () { lamp.classList.add('is-set'); }); });
    }
    function later() { if (!wait) { wait = 1; raf(place); } }
    if (w.MutationObserver) new MutationObserver(function (recs) {
      /* main.js may rebuild the row: keep the bar as its last child */
      if (lamp.parentNode !== row) row.appendChild(lamp);
      for (var i = 0; i < recs.length; i++) if (recs[i].target !== lamp) { later(); break; }
    }).observe(row, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-selected'] });
    tabRows.push(later);
    later();
  }
  function tabsAll() { each(tabRows, function (f) { f(); }); }

  /* ----- numbers: roll, then glow ----- */
  function odo(el) {
    var O = w.KBFX && w.KBFX.odometer, n = (el.textContent.match(/\d/g) || []).length,
      ms = (parseFloat(el.getAttribute('data-fx-duration')) || 1500) + (parseFloat(el.getAttribute('data-fx-stagger')) || 160) * n + 120;
    if (!gate.motion || !O) { el.classList.add('is-rolled'); return; }
    O.init(el); /* does nothing if data-fx="odometer" already started it */
    inView(el, function () { setTimeout(function () { el.classList.add('is-rolled'); }, ms); }, { ratio: 0.4 });
  }

  /* ----- Hindi for text main.js does not know (data-kb-hi) ----- */
  function hindi(scope) {
    var hi = root.lang === 'hi';
    each($('[data-kb-hi]', scope || d), function (el) {
      if (!el.hasAttribute('data-kb-en')) el.setAttribute('data-kb-en', el.textContent);
      var t = el.getAttribute(hi ? 'data-kb-hi' : 'data-kb-en');
      if (el.textContent !== t) el.textContent = t;
    });
    each([['placeholder', 'placeholder'], ['label', 'aria-label'], ['alt', 'alt']], function (p) {
      each($('[data-kb-hi-' + p[0] + ']', scope || d), function (el) {
        var keep = 'data-kb-en-' + p[0];
        if (!el.hasAttribute(keep)) el.setAttribute(keep, el.getAttribute(p[1]) || '');
        el.setAttribute(p[1], el.getAttribute(hi ? 'data-kb-hi-' + p[0] : keep));
      });
    });
  }

  /* ---------- lamp light: tap ring ---------- */
  var ring;
  function tap(e) {
    if (e.pointerType !== 'touch' || !gate.motion) return;
    var t = e.target;
    if (!t || !t.closest || t.closest(CONTROLS) || t.closest('.on-paper, .whatsapp-popup') || !t.closest(DARK)) return;
    if (!ring) {
      ring = d.createElement('i');
      ring.className = 'kb-tap kb-deco'; ring.setAttribute('aria-hidden', 'true');
      d.body.appendChild(ring);
    }
    ring.classList.remove('is-on');
    ring.style.translate = e.clientX + 'px ' + e.clientY + 'px';
    void ring.offsetWidth; /* restart the one pooled ring */
    ring.classList.add('is-on');
  }

  /* ---------- sky light: stars ---------- */
  var stars = [], measured = 0;
  function starDress(el, base, opts) {
    var inst = el.__kbStar, c = inst && inst.canvas, wait;
    if (!c || c.__kb) return;
    c.__kb = 1;
    stars.push(el);
    base = el.getAttribute('data-kb-star-base') || base;
    el.__kbStarBase = base; el.__kbStarOpt = opts;
    wait = parseFloat(el.getAttribute('data-kb-star-delay')) || 0;
    c.classList.add('kb-star', 'kb-deco');
    c.style.setProperty('--star-base', base);
    setTimeout(function () { raf(function () { c.classList.add('is-on'); if (gate.lite) still(el); else measure(); }); }, wait + 30);
  }
  /* light tier: keep one drawn frame and stop the module */
  function still(el, tries) {
    var inst = el.__kbStar, c = inst && inst.canvas, s;
    if (!c) return;
    if (!c.width || !c.height) { if ((tries || 0) < 20) setTimeout(function () { still(el, (tries || 0) + 1); }, 100); return; }
    s = d.createElement('canvas');
    s.width = c.width; s.height = c.height;
    try { s.getContext('2d').drawImage(c, 0, 0); } catch (e) { return; }
    s.className = c.className + ' kb-still'; s.style.cssText = c.style.cssText;
    s.setAttribute('aria-hidden', 'true');
    c.parentNode.insertBefore(s, c);
    inst.destroy();
  }

  /* a frozen host starts again (after idle) */
  function thaw(el) {
    var S = w.KBFX && w.KBFX.starfield, old = [].slice.call($('canvas.kb-still', el)), inst, c;
    if (!S || el.__kbStar || gate.lite) return;
    inst = S.init(el, el.__kbStarOpt); c = inst && inst.canvas;
    if (c) { c.__kb = 1; c.classList.add('kb-star', 'kb-deco', 'kb-now', 'is-on'); c.style.setProperty('--star-base', el.__kbStarBase); }
    setTimeout(function () { each(old, function (o) { if (o.parentNode) o.parentNode.removeChild(o); }); }, 120);
  }
  /* measured light tier: average frame time over the first 2 s of the first running canvas.
     Above 22 ms the session drops to the light tier. Automated browsers skip this (?kbmeasure turns it on). */
  function measure() {
    if (measured || gate.lite || !gate.motion || (nav.webdriver && !/[?&]kbmeasure/.test(w.location.search))) return;
    try { if (w.top !== w) return; } catch (e) { return; }  /* inside a preview frame: never judge speed there */
    measured = 1;
    var t0 = 0, last = 0, sum = 0, n = 0;
    raf(function f(t) {
      if (!t0) t0 = t;
      if (last && !d.hidden && t - last < 250) { sum += t - last; n++; }
      last = t;
      if (t - t0 < 600) { sum = 0; n = 0; }  /* ignore the busy first moments of page load */
      if (t - t0 < 3200) raf(f); else if (n > 40 && sum / n > 34) lite();  /* only a truly slow device (under ~30 fps) */
    });
  }
  function lite() {
    var K = w.KBFX || {};
    gate.lite = true; store('kb-lite2', '1'); root.classList.add('kb-lite');
    each(stars, function (el) { still(el); });
    if (K.tilt) K.tilt.destroy();
  }
  /* Android only: a short buzz on a tap that commits something. Never under reduced motion, never on fees. */
  function buzz() {
    if (gate.motion && nav.vibrate && /Android/i.test(nav.userAgent || '') && !d.getElementById('fee-form')) try { nav.vibrate(8); } catch (e) {}
  }

  function decorate() {
    var want = {}, lampOk = gate.fine && gate.motion && !gate.lite, bands = [], lamps = [];

    /* gates for effects asked for in the markup */
    each($('[data-fx]'), function (el) {
      if (!lampOk) { if (has(el, 'tilt')) strip(el, 'tilt'); if (has(el, 'spotlight')) strip(el, 'spotlight'); }
      /* phones: stars in title bands and the footer only (data-kb-phone on a host lets it through) */
      if (gate.touch && has(el, 'starfield') && !el.matches(STAR_BANDS) && !el.hasAttribute('data-kb-phone')) strip(el, 'starfield');
      each(['starfield', 'tilt', 'spotlight', 'petals', 'busroute', 'inkletters', 'ridge'], function (n) { if (has(el, n)) want[n] = 1; });
    });
    /* the engine's own star hosts: title bands without a photo, and the footer */
    each($(STAR_BANDS), function (el) {
      if (!has(el, 'starfield') && !el.classList.contains('has-photo') && el.getAttribute('data-kb-stars') !== 'off' &&
        !/starfield/.test(el.getAttribute('data-kb-gated') || '')) bands.push(el);
    });
    if (lampOk) each($(GROUNDS), function (el) {
      if (!has(el, 'spotlight') && el.getAttribute('data-kb-lamp') !== 'off') lamps.push(el);
    });

    if (want.starfield || bands.length) load('starfield').then(function (S) {
      if (!S) return;
      each($('[data-fx~="starfield"]'), function (el) { starDress(el, '0.6'); });
      each(bands, function (el) {
        var foot = el.classList.contains('site-footer');
        var o = foot
          ? { density: 0.4, band: '0,0.55', speed: 0.35, twinkle: 0.6, intensity: 0.5, links: false, z: -1 }
          : { density: 0.35, band: '0,0.7', speed: 0.35, twinkle: 0.6, intensity: 0.5, links: false, z: -1 };
        S.init(el, o);
        starDress(el, foot ? '0' : '0.35', o);
      });
    }, function () {});

    if (lamps.length || want.tilt || want.spotlight) load('spotlight').then(function (S) {
      if (!S) return;
      each(lamps, function (el) {
        var v = (el.getAttribute('data-kb-lamp') || '').split(',');
        S.init(el, { color: '#ebcb8a', size: parseFloat(v[0]) || 420, intensity: parseFloat(v[1]) || 0.16, idle: 0, ease: 0.14, blend: 'screen', trail: 1 });
      });
    }, function () {});

    each(['petals', 'busroute', 'inkletters', 'ridge'], function (n) { if (want[n]) load(n).then(null, function () {}); });
  }

  /* ---------- boot ---------- */
  var KB = w.KB = {
    v: 1, gate: gate, fx: FX, ready: false,
    inView: inView, once: once, load: load, scan: scan, buzz: buzz,
    onScroll: function (fn) { scrollFns.push(fn); fn(w.scrollY || 0, progress()); }
  };
  try { Object.defineProperty(KB, 'eve', { get: function () { return E.val; }, enumerable: true }); } catch (e) { KB.eve = 0; }

  eveSetup();
  eveWrite(0, progress());
  scrollFns.push(eveWrite);
  w.addEventListener('scroll', onScroll, PASSIVE);
  w.addEventListener('resize', function () { onScroll(); tabsAll(); }, PASSIVE);
  w.addEventListener('load', function () { onScroll(); tabsAll(); });

  /* first-screen rule: marks and the kb-on class land in the same task, so the first screen never changes */
  scan(d);
  root.classList.add('kb-on', 'kb-boot');
  if (gate.touch) root.classList.add('kb-touch');
  if (gate.lite) root.classList.add('kb-lite');
  setTimeout(function () { root.classList.remove('kb-boot'); }, 120);

  /* language: main.js sets <html lang> first and rewrites the text in the same task */
  if (w.MutationObserver) new MutationObserver(function () {
    hindi(d);
    each($('.kb-w'), function (el) { el.classList.remove('kb-w'); });
    tabsAll();
    fire('kb:lang', { lang: root.lang || 'en' });
  }).observe(root, { attributes: true, attributeFilter: ['lang'] });

  /* idle (theme-c.js keeps the one 40 s timer): running canvases become still pictures until the next input */
  d.addEventListener('kb:idle', function () { if (gate.motion && !gate.lite) each(stars, function (el) { still(el); }); });
  d.addEventListener('kb:wake', function () { each(stars, thaw); });
  /* light tier: no page cut, the next page simply loads */
  w.addEventListener('pageswap', function (e) { if (gate.lite && e.viewTransition) try { e.viewTransition.skipTransition(); } catch (x) {} });
  d.addEventListener('submit', function (e) { if (e.target && e.target.matches && e.target.matches('#admission-form, #contact-form')) buzz(); });

  d.addEventListener('pointerdown', tap, PASSIVE);
  d.addEventListener('touchstart', function () {}, PASSIVE); /* lets iOS show :active */
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(tabsAll, function () {});

  afterLoad(decorate);

  /* kb:ready waits for DOMContentLoaded, so page scripts that load after this file never miss it.
     (A deferred script runs while readyState is "interactive", before that event.) */
  var me = d.currentScript, early = d.readyState === 'loading' || (d.readyState === 'interactive' && me && me.defer && !me.async);
  function ready() { if (KB.ready) return; KB.ready = true; fire('kb:ready', { gate: gate }); }
  if (early) { d.addEventListener('DOMContentLoaded', ready); w.addEventListener('load', ready); } else setTimeout(ready, 0);
})(window, document);
