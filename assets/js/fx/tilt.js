/* KBFX tilt + spotlight. Vanilla, self-initialising, decorative only.
 * Load: <script src="/assets/js/fx/tilt.js" defer></script>
 * TILT  <div class="topper-card" data-fx="tilt">..</div>
 *   or a grid: <div data-fx="tilt" data-fx-items=".topper-card">..</div>
 *   data-fx-max      max tilt, degrees (8)
 *   data-fx-perspective  px (900)
 *   data-fx-scale    lift while hovered (1.02; 1 = none)
 *   data-fx-glare    glare strength 0-1 (0.45; 0 = off)
 *   data-fx-glare-color  CSS colour (#fff)
 *   data-fx-glare-blend  mix-blend-mode of the glare (overlay: lights photos, keeps text dark)
 *   data-fx-target   child selector to tilt instead of the card, e.g. ".photo"
 *                    (keeps text flat; must hold children, not an <img>)
 *   data-fx-touch    touch tilt as a fraction of max (0.5; 0 = off)
 *   data-fx-spring   "stiffness,damping" (170,18)
 * SPOTLIGHT  <section data-fx="spotlight">..</section> (soft light behind content)
 *   data-fx-color #f3c56b | data-fx-size radius px 360 | data-fx-intensity 0.4
 *   data-fx-idle opacity at rest 0.25 | data-fx-rest "70% 20%"
 *   data-fx-ease follow speed 0-1 (0.12) | data-fx-blend screen | data-fx-trail 1
 * JS: KBFX.tilt.init(el, {max:6, glare:0}); KBFX.tilt.destroy(el) (no arg = all);
 *     KBFX.tilt.scan(root); KBFX.spotlight.init(el, opts). Options = camelCase.
 * Reduced motion: tilt off; spotlight shows a static light at rest. */
(function (w, d) {
  'use strict';
  var K = (w.KBFX = w.KBFX || {}), all = [], live = [], raf = 0, last = 0, epoch = 1;
  var rm = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var io = 'IntersectionObserver' in w ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var i = find(e.target); if (i) { i.vis = e.isIntersecting; if (!i.vis) i.rest(); else if (i.lights) wake(i); } });
  }) : null;
  var P = { passive: true };
  function find(el) { for (var i = 0; i < all.length; i++) if (all[i].el === el) return all[i]; }
  function opt(el, o, k, def) {
    var v = o && o[k] != null ? o[k] : el.getAttribute('data-fx-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }));
    return v == null || v === '' ? def : (typeof def === 'number' ? parseFloat(v) : v);
  }
  function wake(i) { if (live.indexOf(i) < 0) live.push(i); if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(t) {
    var dt = last ? Math.min((t - last) / 1000, 1 / 30) : 1 / 60, j; last = t;
    for (j = 0; j < live.length; j++) live[j].read();
    for (j = live.length - 1; j >= 0; j--) { var it = live[j]; if (it && !it.write(dt)) { var q = live.indexOf(it); if (q >= 0) live.splice(q, 1); } }
    raf = live.length ? requestAnimationFrame(tick) : 0;
  }
  function css(e, s) { for (var k in s) e.style[k] = s[k]; return e; }
  function layer(host, z) {
    var p = d.createElement('span'); p.setAttribute('aria-hidden', 'true'); p.className = 'kbfx-layer';
    css(p, { position: 'absolute', inset: '0', overflow: 'hidden', pointerEvents: 'none', borderRadius: 'inherit', zIndex: z, contain: 'strict' });
    host.appendChild(p); return p;
  }
  function blob(p, c, edge) {
    var b = d.createElement('i');
    css(b, { position: 'absolute', left: '0', top: '0', borderRadius: '50%', opacity: '0',
      background: 'radial-gradient(circle closest-side,' + c + ',transparent ' + (edge || 100) + '%)', willChange: 'transform,opacity' });
    p.appendChild(b); return b;
  }
  function ease(k, dt) { return 1 - Math.pow(1 - k, dt * 60); }
  function bind(i, el) {
    var m = function (e) { if (e.pointerType !== 'touch') i.move(e.clientX, e.clientY, 1); };
    var l = function (e) { if (e.pointerType !== 'touch') i.leave(); };
    var ts = function (e) { var t = e.touches[0]; if (t) i.move(t.clientX, t.clientY, 0); };
    var te = function () { i.leave(); };
    var h = [['pointerenter', m], ['pointermove', m], ['pointerleave', l], ['touchstart', ts], ['touchmove', ts], ['touchend', te], ['touchcancel', te]];
    h.forEach(function (x) { el.addEventListener(x[0], x[1], P); });
    i.unbind = function () { h.forEach(function (x) { el.removeEventListener(x[0], x[1], P); }); };
  }

  function Tilt(el, o) {
    var i = this, tg = (opt(el, o, 'target', '') && el.querySelector(opt(el, o, 'target', ''))) || el;
    var max = opt(el, o, 'max', 8), per = opt(el, o, 'perspective', 900), sc = opt(el, o, 'scale', 1.02);
    var gl = opt(el, o, 'glare', 0.45), tf = opt(el, o, 'touch', 0.5), sp = String(opt(el, o, 'spring', '170,18')).split(',');
    var k = +sp[0] || 170, c = +sp[1] || 18, s = { x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0 }, g = { x: 0, y: 0, o: 0 };
    var on = 0, f = 1, px = 0, py = 0, cx, cy, hw, hh, tw, th, me = 0, gb, pos = [], tr0 = null;
    function noTr() { /* a theme's CSS transition on transform would lag the spring: drop only that one */
      if (tr0 != null) return; tr0 = tg.style.transitionProperty;
      var p = getComputedStyle(tg).transitionProperty;
      if (/\b(all|transform)\b/.test(p)) tg.style.transitionProperty = p.replace(/\b(all|transform)\b/g, function (m) {
        return m === 'all' ? 'box-shadow,background-color,border-color,color,opacity,filter' : 'kbfx-off'; });
    }
    i.el = el; i.vis = true;
    if (gl > 0 && tg.tagName !== 'IMG') {
      if (getComputedStyle(tg).position === 'static') { pos.push(tg); tg.style.position = 'relative'; }
      i.lay = layer(tg, 3); i.lay.style.display = 'none'; i.lay.style.mixBlendMode = opt(el, o, 'glareBlend', 'overlay'); gb = blob(i.lay, opt(el, o, 'glareColor', '#fff'), 70);
    }
    i.move = function (x, y, mouse) {
      if (rm.matches || !i.vis || (!mouse && !tf)) return;
      px = x; py = y; f = mouse ? 1 : tf; if (!on) { me = 0; noTr(); if (i.lay) i.lay.style.display = ''; } on = 1; wake(i);
    };
    i.leave = function () { if (on) { on = 0; wake(i); } };
    i.held = function () { return on; };
    i.read = function () {
      if (me === epoch) return; me = epoch;
      var r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      hw = el.offsetWidth / 2 || 1; hh = el.offsetHeight / 2 || 1; tw = tg.offsetWidth; th = tg.offsetHeight;
      if (gb) { var z = Math.max(tw, th) * 1.2; gb.style.width = gb.style.height = z + 'px'; gb.z = z; }
    };
    i.write = function (dt) {
      var nx = Math.max(-1, Math.min(1, (px - cx) / hw)), ny = Math.max(-1, Math.min(1, (py - cy) / hh));
      var ty = on ? nx * max * f : 0, tx = on ? -ny * max * f : 0, ts = on ? 1 + (sc - 1) * f : 1, q;
      s.vx += (k * (tx - s.x) - c * s.vx) * dt; s.x += s.vx * dt;
      s.vy += (k * (ty - s.y) - c * s.vy) * dt; s.y += s.vy * dt;
      s.vs += (k * (ts - s.s) - c * s.vs) * dt; s.s += s.vs * dt;
      var done = !on && Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.s - 1) < 0.02 && Math.abs(s.vx) + Math.abs(s.vy) < 0.05;
      if (done) { i.rest(); return false; }
      tg.style.transform = 'perspective(' + per + 'px) rotateX(' + s.x.toFixed(2) + 'deg) rotateY(' + s.y.toFixed(2) + 'deg) scale(' + s.s.toFixed(4) + ')';
      /* pointer resting still on the card: nothing left to animate, so sleep until it moves again */
      var idle = on && Math.abs(tx - s.x) + Math.abs(ty - s.y) + Math.abs(ts - s.s) * 100 < 0.02 && Math.abs(s.vx) + Math.abs(s.vy) < 0.05;
      if (gb) {
        var gx = (nx + 1) / 2 * tw, gy = (ny + 1) / 2 * th, go = on ? gl * (0.6 + 0.4 * Math.hypot(nx, ny) / 1.4) * f : 0;
        q = ease(0.25, dt);
        g.x += (gx - g.x) * q; g.y += (gy - g.y) * q; g.o += (go - g.o) * ease(0.15, dt);
        gb.style.transform = 'translate3d(' + (g.x - gb.z / 2).toFixed(1) + 'px,' + (g.y - gb.z / 2).toFixed(1) + 'px,0)';
        gb.style.opacity = g.o.toFixed(3);
        if (Math.abs(gx - g.x) + Math.abs(gy - g.y) > 0.4 || Math.abs(go - g.o) > 0.004) idle = 0;
      }
      return !idle;
    };
    i.rest = function () {
      on = 0; s = { x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0 }; g.o = 0;
      tg.style.transform = ''; if (tr0 != null) tg.style.transitionProperty = tr0; tr0 = null; if (gb) { gb.style.opacity = '0'; i.lay.style.display = 'none'; }
      var j = live.indexOf(i); if (j >= 0) live.splice(j, 1);
    };
    i.kill = function () { i.rest(); i.unbind(); if (i.lay) i.lay.remove(); pos.forEach(function (e) { e.style.position = ''; }); };
    bind(i, el);
  }

  function Spot(el, o) {
    var i = this, col = opt(el, o, 'color', '#f3c56b'), size = opt(el, o, 'size', 360), inten = opt(el, o, 'intensity', 0.4);
    var idle = opt(el, o, 'idle', 0.25), rest = String(opt(el, o, 'rest', '70% 20%')).split(/\s+/), ek = opt(el, o, 'ease', 0.12);
    var trail = opt(el, o, 'trail', 1), blend = opt(el, o, 'blend', 'screen'), on = 0, px = 0, py = 0, rl = 0, rt = 0, W = 0, H = 0, R = 0, me = 0;
    var L = [{ k: 1, m: 1, z: 1 }], save = [el.style.position, el.style.isolation];
    if (trail > 0) L.push({ k: 0.3, m: 0.5, z: 1.6 });
    i.el = el; i.vis = true; i.lights = 1;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';
    i.lay = layer(el, -1);
    i.lay.style.mixBlendMode = blend;
    L.forEach(function (l) { l.b = blob(i.lay, col); l.o = 0; });
    function rp(v, n) { return /%$/.test(v) ? parseFloat(v) / 100 * n : parseFloat(v) || 0; }
    i.move = function (x, y) { if (rm.matches || !i.vis) return; px = x; py = y; on = 1; wake(i); };
    i.leave = function () { on = 0; wake(i); };
    i.read = function () {
      if (me === epoch) return; me = epoch;
      var r = el.getBoundingClientRect(); rl = r.left; rt = r.top; W = el.clientWidth; H = el.clientHeight;
      R = size * (W < 640 ? 0.65 : 1);
      L.forEach(function (l) { var z = 2 * R * l.z; l.b.style.width = l.b.style.height = z + 'px'; l.zz = z; });
    };
    i.write = function (dt) {
      if (!i.vis) return false;
      var tx = on ? px - rl : rp(rest[0], W), ty = on ? py - rt : rp(rest[1] || rest[0], H), go = 0, still = rm.matches;
      L.forEach(function (l) {
        if (!l.i || still) { l.x = tx; l.y = ty; l.i = 1; }
        var q = ease(ek * l.k, dt), to = (on ? inten : idle) * l.m;
        l.x += (tx - l.x) * q; l.y += (ty - l.y) * q; l.o += (to - l.o) * (still ? 1 : ease(0.06, dt));
        if (Math.abs(tx - l.x) + Math.abs(ty - l.y) > 0.5 || Math.abs(to - l.o) > 0.003) go = 1;
        l.b.style.transform = 'translate3d(' + (l.x - l.zz / 2).toFixed(1) + 'px,' + (l.y - l.zz / 2).toFixed(1) + 'px,0)';
        l.b.style.opacity = l.o.toFixed(3);
      });
      return go && !still;
    };
    i.rest = function () { on = 0; wake(i); };
    i.kill = function () {
      var j = live.indexOf(i); if (j >= 0) live.splice(j, 1);
      i.unbind(); i.lay.remove(); el.style.position = save[0]; el.style.isolation = save[1];
    };
    bind(i, el); wake(i);
  }

  function init(el, o, mode) {
    if (!el || find(el)) return find(el);
    mode = (o && o.mode) || mode || (/(^|\s)spotlight(\s|$)/.test(el.getAttribute('data-fx') || '') ? 'spotlight' : 'tilt');
    var items = mode === 'tilt' && opt(el, o, 'items', '');
    if (items) {
      [].forEach.call(el.querySelectorAll(items), function (c) {
        if (!find(c)) { var cp = {}; ['max', 'perspective', 'scale', 'glare', 'glareColor', 'glareBlend', 'target', 'touch', 'spring'].forEach(function (k) {
          var v = opt(c, null, k, null); cp[k] = v == null ? opt(el, o, k, undefined) : v; }); init(c, cp, 'tilt'); }
      });
      return;
    }
    var i = mode === 'spotlight' ? new Spot(el, o) : new Tilt(el, o);
    all.push(i); if (io) io.observe(el); return i;
  }
  function destroy(el) {
    all.slice().forEach(function (i) {
      if (!el || i.el === el || el.contains(i.el)) { i.kill(); if (io) io.unobserve(i.el); all.splice(all.indexOf(i), 1); }
    });
  }
  function scan(root) { [].forEach.call((root || d).querySelectorAll('[data-fx~="tilt"],[data-fx~="spotlight"]'), function (e) { init(e); }); }
  function bump() { epoch++; all.forEach(function (i) { if (i.held && i.held()) wake(i); }); } /* page moved under a resting pointer: re-aim */
  w.addEventListener('scroll', bump, { passive: true, capture: true });
  w.addEventListener('resize', function () { bump(); all.forEach(function (i) { if (i.lights) wake(i); }); }, P);
  d.addEventListener('visibilitychange', function () { if (d.hidden) all.forEach(function (i) { i.leave(); }); });
  var onRm = function () { all.forEach(function (i) { if (i instanceof Tilt) i.rest(); else { i.leave(); } }); };
  if (rm.addEventListener) rm.addEventListener('change', onRm);
  K.tilt = { init: init, destroy: destroy, scan: scan };
  K.spotlight = { init: function (el, o) { return init(el, o, 'spotlight'); }, destroy: destroy };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { scan(); }); else scan();
})(window, document);
