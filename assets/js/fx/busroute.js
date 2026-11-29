/* KBFX busroute: a yellow school bus drives a dotted road as you scroll (scroll-progress bus).
 * <section data-fx="busroute" data-fx-path="side" data-fx-side="left">...</section>
 * <script src="/assets/js/fx/busroute.js" defer></script>
 * Self-initialises [data-fx~="busroute"]. KBFX.busroute.init(el, opts) -> {refresh, destroy};
 * KBFX.busroute.destroy(el) (no el = all). Options (data-fx-<name> or opts):
 *   path   side = road down one edge | across = wavy road across        (side)
 *   side   left | right (side path)                                     (left)
 *   offset side: px from edge | across: road height as 0..1 of host     (28 | .86)
 *   amp    road sway px (7 on phones)   size  bus length px (56; phones <=36)
 *   stops  stop count, or mark children with data-fx-stop              (5; phones <=4)
 *   bus #ffc72c  trim #23232a  glass #bfe3f2  road rgba(255,255,255,.75)  lit = bus
 *   anchor side: screen line the bus holds, 0 top..1 bottom             (.55)
 *   ease   smoothing ms (110)   z  layer z-index (2)
 * Side path: pad that edge by about offset + 0.55*size px. Layer is SVG (sharp at any DPR),
 * aria-hidden, pointer-events:none. Runs only while on screen, tab visible and moving.
 * Reduced motion: road, stops and a parked bus are drawn once and never move. */
(function () {
  var K = (window.KBFX = window.KBFX || {});
  if (K.busroute) return;
  var NS = 'http://www.w3.org/2000/svg', all = [], css;
  function mk(t, a, p) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    return p ? p.appendChild(e) : e;
  }
  function tf(e, v) { e.setAttribute('transform', v); }
  function addCss() {
    if (css) return;
    css = document.createElement('style');
    css.textContent = '.kbfx-br{position:absolute;inset:0;pointer-events:none}.kbfx-br svg{position:absolute;left:0;top:0;overflow:visible}' +
      '.kbfx-br .st{transition:fill .35s,transform .5s cubic-bezier(.34,1.8,.5,1);transform-box:fill-box;transform-origin:center}' +
      '.kbfx-br .on{transform:scale(1.5)}.kbfx-br .rg{opacity:0;transform-box:fill-box;transform-origin:center}' +
      '.kbfx-br .on+.rg{animation:kbfxbr .8s ease-out}@keyframes kbfxbr{0%{opacity:.8}to{opacity:0;transform:scale(3.2)}}' +
      '@media (prefers-reduced-motion:reduce){.kbfx-br *{transition:none!important;animation:none!important}}';
    document.head.appendChild(css);
  }
  // Bus faces +x, 64 units long, origin on the road between the tyres.
  function drawBus(g, c) {
    mk('ellipse', { cy: .5, rx: 30, ry: 2.4, fill: 'rgba(0,0,0,.22)' }, g);
    var b = mk('g', {}, g), w = [], i;
    mk('rect', { x: -31, y: -32, width: 61, height: 25, rx: 5, fill: c.bus }, b);
    mk('rect', { x: -27, y: -34, width: 48, height: 3, rx: 1.5, fill: c.trim, 'fill-opacity': .3 }, b);
    for (i = 0; i < 5; i++) mk('rect', { x: -26 + i * 11, y: -28, width: 8.5, height: i > 3 ? 12 : 8, rx: 1.6, fill: c.glass }, b);
    mk('rect', { x: -31, y: -16, width: 50, height: 2.4, fill: c.trim }, b);
    mk('rect', { x: -32, y: -9.5, width: 63, height: 2.6, rx: 1.3, fill: c.trim }, b);
    mk('rect', { x: -31, y: -13.5, width: 1.8, height: 3.2, fill: '#e0412f' }, b);
    var lamp = mk('circle', { cx: 28.6, cy: -11.6, r: 1.9, fill: '#fff6c8' }, b);
    [-17, 17].forEach(function (x) {
      mk('circle', { cx: x, cy: -6, r: 7.6, fill: 'rgba(0,0,0,.2)' }, b);
      var r = mk('g', {}, mk('g', { transform: 'translate(' + x + ' -6)' }, g));
      mk('circle', { r: 6, fill: c.trim }, r);
      mk('circle', { r: 3, fill: '#d8d8d8' }, r);
      mk('rect', { x: -.7, y: -3, width: 1.4, height: 6, fill: c.trim }, r);
      w.push(r);
    });
    return { body: b, wheels: w, lamp: lamp };
  }
  function init(el, o) {
    if (!el || el.__kbfxBus) return el && el.__kbfxBus;
    o = o || {};
    function opt(k, d) {
      var v = o[k] != null ? o[k] : el.getAttribute('data-fx-' + k);
      return v == null || v === '' ? d : typeof d == 'number' ? +v : v;
    }
    addCss();
    var phone = innerWidth < 640, across = opt('path', 'side') == 'across', right = !across && opt('side', 'left') == 'right';
    var C = { bus: opt('bus', '#ffc72c'), trim: opt('trim', '#23232a'), glass: opt('glass', '#bfe3f2') };
    var road = opt('road', 'rgba(255,255,255,.75)'), lit = opt('lit', C.bus);
    var size = opt('size', 56), amp = opt('amp', 16), nStop = opt('stops', 5);
    if (phone) { size = Math.min(size, across ? 36 : 34); amp = Math.min(amp, 7); nStop = Math.min(nStop, 4); }
    var sc = size / 64, off = opt('offset', across ? .86 : phone ? 14 : 28), anchor = opt('anchor', .55), ease = opt('ease', 110);
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pos = getComputedStyle(el).position == 'static';
    if (pos) el.style.position = 'relative';
    var lay = document.createElement('div');
    lay.className = 'kbfx-br'; lay.setAttribute('aria-hidden', 'true'); lay.style.zIndex = opt('z', 2);
    var svg = mk('svg', { focusable: 'false' }, lay), line = { fill: 'none', 'stroke-linecap': 'round' };
    function path(a) { for (var k in line) a[k] = line[k]; return mk('path', a, svg); }
    var bed = path({ stroke: road, 'stroke-opacity': .14, 'stroke-width': phone ? 7 : 12 });
    var trail = path({ stroke: lit, 'stroke-width': phone ? 1.6 : 2.4, 'stroke-opacity': .7, pathLength: 1000, 'stroke-dasharray': '1000 1000', 'stroke-dashoffset': 1000 });
    var dots = path({ stroke: road, 'stroke-width': phone ? 2.4 : 3.4, 'stroke-dasharray': phone ? '0 9' : '0 12' });
    var sg = mk('g', {}, svg), car = mk('g', {}, svg), B = drawBus(car, C);
    el.insertBefore(lay, el.firstChild);
    var X, Y, S, A, n = 2, m, M, top = 0, H = 0, W = 0, maxS = 1, stops = [];
    var u = -1, tu = 0, dist = 0, lastS = 0, vs = 0, raf = 0, last = 0, vis = true, parked = false, dirty = true, dead = false;
    function at(f, a) { var i = Math.min(n - 2, f | 0); return a[i] + (a[i + 1] - a[i]) * (f - i); }
    function measure() {
      var r = el.getBoundingClientRect(), d = '', i, t, c, k;
      top = r.top + scrollY; W = el.clientWidth; H = el.clientHeight;
      maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      M = across ? W : H; k = 6.2832 / (phone ? 380 : across ? 640 : 520);
      m = size * .6; n = Math.max(2, Math.ceil((M - 2 * m) / 6) + 1);
      X = new Float32Array(n); Y = new Float32Array(n); S = new Float32Array(n); A = new Float32Array(n);
      for (i = 0; i < n; i++) {
        t = m + i * (M - 2 * m) / (n - 1);
        c = amp * (.65 * Math.sin(t * k) + .35 * Math.sin(t * k * 2.17 + 1.3));
        if (across) { X[i] = t; Y[i] = H * off + c; } else { Y[i] = t; X[i] = right ? W - off - c : off + c; }
        if (i) S[i] = S[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]);
        d += (i ? 'L' : 'M') + X[i].toFixed(1) + ' ' + Y[i].toFixed(1);
      }
      for (i = 0; i < n; i++) {
        c = Math.max(0, i - 1); t = Math.min(n - 1, i + 1);
        A[i] = Math.atan2(Y[t] - Y[c], X[t] - X[c]) * 57.2958;
      }
      svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      [bed, trail, dots].forEach(function (p) { p.setAttribute('d', d); });
      var marks = el.querySelectorAll('[data-fx-stop]'), us = [];
      for (i = 0; i < marks.length; i++) {
        t = marks[i].getBoundingClientRect();
        us.push(across ? t.left + t.width / 2 - r.left : t.top + t.height / 2 - r.top);
      }
      if (!us.length) for (i = 0; i < nStop; i++) us.push(m + (M - 2 * m) * (nStop < 2 ? .5 : i / (nStop - 1)));
      sg.textContent = '';
      stops = us.map(function (p) {
        var f = Math.max(0, Math.min(1, (p - m) / (M - 2 * m))) * (n - 1), a = { cx: at(f, X), cy: at(f, Y), r: phone ? 3 : 4.5 };
        var s = mk('circle', { 'class': 'st', cx: a.cx, cy: a.cy, r: a.r, fill: road, stroke: 'rgba(0,0,0,.25)' }, sg);
        a['class'] = 'rg'; a.fill = 'none'; a.stroke = lit; a['stroke-width'] = 1.5; mk('circle', a, sg);
        return { el: s, s: at(f, S), on: false };
      });
      dirty = false;
    }
    function target() {
      var vh = innerHeight, s0 = across ? top - vh : top + m - vh * anchor, s1 = across ? top + H : top + H - m - vh * anchor;
      s0 = Math.max(0, s0); s1 = Math.min(maxS, s1); if (s1 - s0 < 1) s1 = s0 + 1;
      return Math.max(0, Math.min(1, (scrollY - s0) / (s1 - s0)));
    }
    function draw(dt) {
      var f = u * (n - 1), s = at(f, S), ds = s - lastS;
      lastS = s; dist += ds;
      vs += (Math.abs(ds) / Math.max(dt, 1) - vs) * Math.min(1, dt / 120);
      var go = Math.min(1, vs * 3), bob = -Math.abs(Math.sin(dist / (8 * sc))) * 1.5 * go, deg = 'rotate(' + (dist / (6 * sc) * 57.2958 % 360).toFixed(1) + ')';
      tf(car, 'translate(' + at(f, X).toFixed(2) + ' ' + at(f, Y).toFixed(2) + ') rotate(' + at(f, A).toFixed(2) + ') scale(' + sc + ' ' + (right ? -sc : sc) + ')');
      tf(B.body, 'translate(0 ' + bob.toFixed(2) + ')'); tf(B.wheels[0], deg); tf(B.wheels[1], deg);
      B.lamp.setAttribute('fill-opacity', (.45 + .55 * go).toFixed(2));
      trail.setAttribute('stroke-dashoffset', (1000 - 1000 * s / (S[n - 1] || 1)).toFixed(1));
      stops.forEach(function (p) {
        var on = p.on ? s > p.s - 4 : s >= p.s - 1;
        if (on != p.on) { p.on = on; p.el.classList.toggle('on', on); p.el.setAttribute('fill', on ? lit : road); }
      });
    }
    function frame(now) {
      raf = 0;
      if (dead || document.hidden || (!vis && parked)) return;
      if (dirty) measure();
      var dt = last ? Math.min(100, now - last) : 16;
      tu = target();
      if (u < 0 || !vis) { u = tu; lastS = at(u * (n - 1), S); vs = 0; parked = !vis; }
      else u += (tu - u) * (1 - Math.exp(-dt / ease));
      if (Math.abs(tu - u) * S[n - 1] < .05) u = tu;
      draw(dt); last = now;
      if (vis && (u != tu || vs > .002)) raf = requestAnimationFrame(frame); else last = 0;
    }
    function kick() { if (!raf && !dead && !reduce) raf = requestAnimationFrame(frame); }
    function refresh() { dirty = true; if (reduce) { measure(); u = lastS = 0; draw(16); } else kick(); }
    var ro = window.ResizeObserver && new ResizeObserver(refresh);
    if (ro) { ro.observe(el); ro.observe(document.documentElement); }
    var io = window.IntersectionObserver && new IntersectionObserver(function (e) {
      vis = e[e.length - 1].isIntersecting; parked = false; kick();
    }, { rootMargin: '120px' });
    if (io) io.observe(el);
    function onVis() { last = 0; kick(); }
    if (!reduce) {
      addEventListener('scroll', kick, { passive: true });
      addEventListener('resize', refresh, { passive: true });
      document.addEventListener('visibilitychange', onVis);
    }
    refresh();
    var inst = {
      el: el, refresh: refresh,
      destroy: function () {
        dead = true; if (raf) cancelAnimationFrame(raf);
        removeEventListener('scroll', kick); removeEventListener('resize', refresh);
        document.removeEventListener('visibilitychange', onVis);
        if (ro) ro.disconnect(); if (io) io.disconnect();
        lay.remove(); if (pos) el.style.position = '';
        delete el.__kbfxBus; all.splice(all.indexOf(inst), 1);
      }
    };
    return (el.__kbfxBus = inst, all.push(inst), inst);
  }
  function destroy(el) {
    if (el) { if (el.__kbfxBus) el.__kbfxBus.destroy(); } else all.slice().forEach(function (i) { i.destroy(); });
  }
  function auto() { document.querySelectorAll('[data-fx~="busroute"]').forEach(function (e) { init(e); }); }
  K.busroute = { init: init, destroy: destroy };
  if (document.readyState == 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
