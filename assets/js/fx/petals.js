/* KBFX petals: marigold / rose / gold-leaf petal bursts on click or tap.
 * Usage: <section data-fx="petals" data-fx-preset="marigold"> ... </section>
 *        <script src="/assets/js/fx/petals.js" defer></script>
 * Self-initialises every [data-fx~="petals"]. Manual: KBFX.petals.init(el, {preset:'rose'}),
 * KBFX.petals.destroy(el) (no el = all), KBFX.petals.burst(el, x, y, n) (x,y in host px).
 * Options (data-fx-<name> or init opts):
 *   preset   marigold | rose | gold | festive          (default marigold)
 *   colors   comma list of hex or named colours (no rgb()), overrides preset; bad ones skipped
 *   shapes   comma list of marigold,rose,leaf           (preset decides)
 *   count    petals per burst                           (default 18; phones get ~60%)
 *   idle     petals drifting down all the time, 0 = off (default 0)
 *   gravity  gravity multiplier                         (default 1)
 *   size     petal size multiplier                      (default 1)
 *   speed    burst speed multiplier                     (default 1)
 *   trail    1 = drop petals while dragging (mouse/pen; on phones a drag is a scroll, so taps only) (default 1)
 *   z        z-index of the canvas layer                (default 3)
 * Canvas is pointer-events:none and aria-hidden; clicks and scrolling pass through.
 * Reduced motion: no bursts; if idle > 0 a still scatter of petals is drawn once.
 * Loop runs only while petals exist and the host is on screen and the tab visible. */
(function () {
  var K = (window.KBFX = window.KBFX || {});
  if (K.petals) return;
  var P = {
    marigold: ['#f59e0b,#f97316,#fbbf24,#ea580c,#facc15', 'marigold,marigold,rose'],
    rose: ['#7f1d3a,#9f1239,#be185d,#f472b6,#fda4af', 'rose'],
    gold: ['#d4a017,#b8860b,#e6c35c,#f2d675,#a67c00', 'leaf'],
    festive: ['#f97316,#fbbf24,#be185d,#f472b6,#facc15', 'marigold,rose']
  };
  var X = document.createElement('canvas').getContext('2d'), S = {}, TAU = Math.PI * 2, R = Math.random, all = [];
  function shapes() {
    if (S.rose) return;
    var m = new Path2D();
    m.moveTo(0, .9); m.quadraticCurveTo(-.75, .2, -.55, -.6);
    m.quadraticCurveTo(-.37, -.98, -.18, -.66); m.quadraticCurveTo(0, -1.04, .18, -.66);
    m.quadraticCurveTo(.37, -.98, .55, -.6); m.quadraticCurveTo(.75, .2, 0, .9);
    var r = new Path2D();
    r.moveTo(0, .9); r.bezierCurveTo(-1, .35, -.8, -.95, 0, -.62); r.bezierCurveTo(.8, -.95, 1, .35, 0, .9);
    var l = new Path2D();
    l.moveTo(0, -1); l.quadraticCurveTo(.62, 0, 0, 1); l.quadraticCurveTo(-.62, 0, 0, -1);
    l.moveTo(0, -.85); l.lineTo(0, .95);
    S = { marigold: m, rose: r, leaf: l };
  }
  function shade(h, f) {
    var n = parseInt(h.replace('#', ''), 16);
    return 'rgb(' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (c) { return Math.round(c * f); }) + ')';
  }
  function col(v) {
    return String(v).split(',').map(function (c) { X.fillStyle = '#010203'; X.fillStyle = c.trim(); return X.fillStyle; })
      .filter(function (c) { return c !== '#010203'; }).map(function (c) { return [c, c[0] === '#' ? shade(c, .7) : c]; });
  }
  function opt(el, o) {
    var d = el.dataset, g = function (k, def) { var v = o[k] != null ? o[k] : d['fx' + k[0].toUpperCase() + k.slice(1)]; return v == null || v === '' ? def : v; };
    var p = P[g('preset', 'marigold')] || P.marigold;
    var cl = col(g('colors', p[0]));
    var sp = String(g('shapes', p[1])).split(',').map(function (s) { return s.trim(); }).filter(function (s) { return S[s]; });
    return {
      cols: cl.length ? cl : col(p[0]),
      shp: sp.length ? sp : p[1].split(','),
      count: +g('count', 18), idle: +g('idle', 0), grav: +g('gravity', 1), size: +g('size', 1),
      speed: +g('speed', 1), trail: +g('trail', 1), z: g('z', 3)
    };
  }
  function init(el, o) {
    if (!el || el.__kbfxPetals) return el && el.__kbfxPetals;
    shapes();
    var c = opt(el, o || {}), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    var st = { el: el, frames: 0, running: false, parts: [] }, parts = st.parts;
    var w = 0, h = 0, dpr = 1, vis = true, raf = 0, last = 0, down = null, mq = matchMedia('(prefers-reduced-motion: reduce)');
    var pos0 = el.style.position;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + c.z;
    el.appendChild(cv);
    function cap() { return w < 600 ? 90 : 220; }
    function make(x, y, idle) {
      var k = c.cols[R() * c.cols.length | 0], a = -Math.PI / 2 + (R() - .5) * 4, v = (160 + R() * 340) * c.speed;
      return { x: x, y: y, vx: idle ? 0 : Math.cos(a) * v, vy: idle ? 20 : Math.sin(a) * v - 60,
        r: R() * TAU, vr: (R() - .5) * 5, f: R() * TAU, vf: 2.5 + R() * 4.5, sw: 1 + R() * 2, ph: R() * TAU,
        s: (8 + R() * 7) * c.size * (w < 600 ? .85 : 1), k: k, p: S[c.shp[R() * c.shp.length | 0]],
        t: 0, life: idle ? 1e9 : 2.6 + R() * 1.6, g: idle ? .22 : 1, idle: idle };
    }
    function burst(x, y, n) {
      if (mq.matches) return;
      n = Math.min(n == null ? Math.round(c.count * (w < 600 ? .6 : 1)) : n, cap() - parts.length);
      for (var i = 0; i < n; i++) parts.push(make(x, y, 0));
      go();
    }
    function draw(q, al) {
      var fl = Math.cos(q.f), sx = q.s * (Math.abs(fl) < .08 ? .08 : Math.abs(fl)), cr = Math.cos(q.r) * dpr, sr = Math.sin(q.r) * dpr;
      ctx.setTransform(cr * sx, sr * sx, -sr * q.s, cr * q.s, q.x * dpr, q.y * dpr);
      ctx.globalAlpha = al;
      ctx.fillStyle = fl > 0 ? q.k[0] : q.k[1];
      ctx.fill(q.p);
      if (q.p === S.leaf) { ctx.strokeStyle = q.k[1]; ctx.lineWidth = .08; ctx.stroke(q.p); }
    }
    function step(now) {
      raf = 0;
      var dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60, i, q, fl, kd, al, live = 0;
      last = now; st.frames++;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      for (i = parts.length - 1; i >= 0; i--) {
        q = parts[i]; q.t += dt;
        fl = Math.abs(Math.cos(q.f)); kd = 1.1 + 2.4 * fl;
        q.vy += 420 * c.grav * q.g * dt;
        q.vx += Math.sin(q.t * q.sw + q.ph) * (q.idle ? 40 : 110) * dt;
        q.vx *= Math.exp(-kd * dt); q.vy *= Math.exp(-kd * dt * (q.vy > 0 ? 1 : .35));
        q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.f += q.vf * dt;
        al = Math.min(1, q.idle ? q.t / .8 : (q.life - q.t) / .8);
        if (al <= 0 || q.y > h + 24 || q.x < -40 || q.x > w + 40) { parts.splice(i, 1); continue; }
        if (q.idle) live++;
        draw(q, al);
      }
      for (i = live; i < idleN(); i++) if (R() < dt * 1.5) parts.push(make(R() * w, -16, 1));
      if (parts.length || idleN()) raf = requestAnimationFrame(step); else ctx.clearRect(0, 0, cv.width, cv.height);
      st.running = !!raf;
    }
    function idleN() { return mq.matches ? 0 : Math.min(c.idle, cap() / 3 | 0); }
    function go() {
      if (!raf && vis && !document.hidden && w && (parts.length || idleN())) { last = 0; raf = requestAnimationFrame(step); st.running = true; }
    }
    function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; st.running = false; }
    function still() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      if (!mq.matches || !c.idle) return;
      var r = R; R = seeded(7);
      for (var i = 0; i < Math.min(c.idle, 24); i++) { var q = make(R() * w, R() * h, 1); draw(q, .75); }
      R = r;
    }
    function seeded(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    function size() {
      w = el.clientWidth; h = el.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w * h * dpr * dpr > 2.6e6) dpr = Math.max(1, Math.sqrt(2.6e6 / (w * h)));
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      if (mq.matches) still(); else go();
    }
    function xy(e) { var b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function pd(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var p = xy(e); down = { x: e.clientX, y: e.clientY, t: e.timeStamp, lx: p[0], ly: p[1], m: e.pointerType === 'mouse' };
      if (down.m) burst(p[0], p[1]);
    }
    function pm(e) {
      if (!down || !c.trail || mq.matches) return;
      var p = xy(e), dx = p[0] - down.lx, dy = p[1] - down.ly;
      if (dx * dx + dy * dy > 1300) { down.lx = p[0]; down.ly = p[1]; burst(p[0], p[1], 2); }
    }
    function pu(e) {
      if (down && !down.m && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) < 14 && e.timeStamp - down.t < 600) {
        var p = xy(e); burst(p[0], p[1]);
      }
      down = null;
    }
    function pc() { down = null; }
    function vc() { if (document.hidden) halt(); else go(); }
    function mc() { halt(); parts.length = 0; still(); go(); }
    var L = { pointerdown: pd, pointermove: pm, pointerup: pu, pointercancel: pc, pointerleave: pc };
    for (var k in L) el.addEventListener(k, L[k], { passive: true });
    document.addEventListener('visibilitychange', vc);
    mq.addEventListener ? mq.addEventListener('change', mc) : mq.addListener(mc);
    var ro = new ResizeObserver(size); ro.observe(el);
    var io = new IntersectionObserver(function (en) { vis = en[en.length - 1].isIntersecting; vis ? go() : halt(); });
    io.observe(el);
    st.burst = burst;
    st.destroy = function () {
      halt(); ro.disconnect(); io.disconnect();
      for (var k in L) el.removeEventListener(k, L[k]);
      document.removeEventListener('visibilitychange', vc);
      mq.removeEventListener ? mq.removeEventListener('change', mc) : mq.removeListener(mc);
      cv.remove(); el.style.position = pos0; delete el.__kbfxPetals;
      all.splice(all.indexOf(st), 1);
    };
    el.__kbfxPetals = st; all.push(st);
    return st;
  }
  K.petals = {
    init: init,
    destroy: function (el) { (el ? [el.__kbfxPetals] : all.slice()).forEach(function (s) { s && s.destroy(); }); },
    burst: function (el, x, y, n) { var s = el && el.__kbfxPetals; s && s.burst(x, y, n); }
  };
  function auto() { [].forEach.call(document.querySelectorAll('[data-fx~="petals"]'), function (el) { init(el); }); }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', auto) : auto();
})();
