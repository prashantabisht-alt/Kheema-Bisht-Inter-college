/* KBFX inkletters: a big decorative word that writes itself in ink, then swells
 * under the pointer with a soft ink-spread glow. Vanilla JS, no libraries.
 *
 * Include once, deferred:  <script src="/assets/js/fx/inkletters.js" defer></script>
 * Markup (decorative copy; the real heading stays normal HTML elsewhere):
 *   <span data-fx="inkletters" aria-hidden="true" lang="hi">खीमा बिष्ट</span>
 * The host's own CSS font (family, weight, size, letter-spacing, color) is used;
 * the drawn word is (text width) em wide and shrinks to fit narrow screens.
 * Options (data attributes, or opts in init):
 *   data-fx-ink="#15203a"      pen stroke colour            (default currentColor)
 *   data-fx-fill="#15203a"     final letter colour          (default currentColor)
 *   data-fx-glow="#f0941d"     ink-spread glow colour       (default = ink)
 *   data-fx-stroke="0.022"     pen width, em
 *   data-fx-duration="1600"    writing time of one unit, ms
 *   data-fx-stagger="0"        delay between units, ms (0 = automatic)
 *   data-fx-split="auto"       auto | letter | word | none  (auto: letters for
 *                              Latin, whole words for Devanagari so conjuncts
 *                              and matras are never cut)
 *   data-fx-swell="0.14"       extra scale under the pointer (0 = off; halved
 *                              or less for whole-word units)
 *   data-fx-radius="1.1"       pointer reach, em
 *   data-fx-glow-strength="0.6" glow opacity under the pointer (0..1)
 *   data-fx-keep-stroke="0"    stroke opacity left after writing (0..1)
 *   data-fx-dash="0"           dash length, em (0 = automatic)
 *   data-fx-replay="once"      once | always (rewrite on every scroll-in)
 *   data-fx-text="..."         text to draw (default: host text)
 * API: KBFX.inkletters.init(el, opts) / destroy(el?) / replay(el)
 * Reduced motion: the finished word is shown at once; no animation, no listeners.
 * Waits up to 3 s for the host font; if it arrives later the word is rebuilt.
 */
(function () {
  var W = window, D = document, NS = 'http://www.w3.org/2000/svg', FS = 100;
  var K = (W.KBFX = W.KBFX || {}), list = [], uid = 0, on = false, io;
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DEF = { ink: '', fill: '', glow: '', stroke: 0.022, duration: 1600, stagger: 0, split: 'auto',
    swell: 0.14, radius: 1.1, glowStrength: 0.6, keepStroke: 0, dash: 0, replay: 'once', text: '' };

  function css() {
    if (D.getElementById('kbfx-ink-css')) return;
    var s = D.createElement('style'); s.id = 'kbfx-ink-css';
    s.textContent = ':where(.kbfx-ink){display:inline-block;line-height:1}.kbfx-ink{pointer-events:none;user-select:none;-webkit-user-select:none}' +
      '.kbfx-ink svg{display:block;overflow:visible;max-width:100%;height:auto}' +
      '.kbfx-ink .u{paint-order:stroke;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:var(--L) var(--L);stroke-dashoffset:var(--L);fill-opacity:0}' +
      '.kbfx-ink.go .u{animation:kbfxW var(--d) cubic-bezier(.5,.1,.3,1) var(--dl) both,kbfxF calc(var(--d)*.5) ease var(--fl) both}' +
      '.kbfx-ink.go .b{animation:kbfxB calc(var(--d)*1.1) ease var(--fl) backwards}' +
      '.kbfx-ink.hold .u,.kbfx-ink.hold .b{animation-play-state:paused}' +
      '.kbfx-ink.done .u{animation:none;stroke-dasharray:none;stroke-dashoffset:0;fill-opacity:1;stroke-opacity:var(--ks)}' +
      '@keyframes kbfxW{0%{stroke-dashoffset:var(--L);clip-path:inset(-30% 100% -30% -10%)}75%{clip-path:inset(-30% -10% -30% -10%)}100%{stroke-dashoffset:0;clip-path:inset(-30% -10% -30% -10%)}}' +
      '@keyframes kbfxF{from{fill-opacity:0;stroke-opacity:1}to{fill-opacity:1;stroke-opacity:var(--ks)}}' +
      '@keyframes kbfxB{0%,100%{opacity:0}40%{opacity:var(--wet)}}';
    D.head.appendChild(s);
  }
  function mk(n, a, p) { var e = D.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function opts(el, o) {
    var r = {}, ds = el.dataset;
    for (var k in DEF) {
      var v = o && o[k] != null ? o[k] : ds['fx' + k.charAt(0).toUpperCase() + k.slice(1)];
      r[k] = v == null || v === '' ? DEF[k] : typeof DEF[k] === 'number' ? (+v || 0) : String(v);
    }
    return r;
  }
  /* Units as [start, length]. Letter mode keeps grapheme clusters and joins
     clusters linked by a virama (U+094D) or ZWJ so conjuncts stay whole. */
  function units(t, mode) {
    if (mode === 'auto') mode = /[^\u0000-ɏ\s]/.test(t) ? 'word' : 'letter';
    if (mode === 'none') return [[0, t.length]];
    var out = [], m, re = /\S+/g;
    if (mode === 'word') { while ((m = re.exec(t))) out.push([m.index, m[0].length]); return out; }
    var seg = W.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(t), function (s) { return [s.index, s.segment]; })
      : (function () { var a = [], i = 0; Array.from(t).forEach(function (c) { a.push([i, c]); i += c.length; }); return a; })();
    seg.forEach(function (s) {
      var last = out[out.length - 1];
      if (last && !/\s/.test(s[1]) && /[्‍]$/.test(t.substr(last[0], last[1]))) last[1] += s[1].length;
      else if (!/^\s+$/.test(s[1])) out.push([s[0], s[1].length]);
    });
    return out;
  }

  function build(st) {
    var el = st.el, o = st.o, t = st.text, id = 'kbfxInk' + (++uid);
    var svg = mk('svg', { 'aria-hidden': 'true', focusable: 'false' }), defs = mk('defs', {}, svg);
    var f = mk('filter', { id: id, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
    mk('feGaussianBlur', { stdDeviation: FS * 0.07 }, f);
    var root = mk('g', {}, svg), meas = mk('text', { 'font-size': FS }, root);
    meas.textContent = t; el.textContent = ''; el.appendChild(svg); el.classList.add('kbfx-ink');
    var us = units(t, o.split), n = us.length, sw = o.stroke * FS;
    var ink = o.ink || 'currentColor', glow = o.glow || ink;
    var dash = o.dash ? o.dash * FS : 0, stag = o.stagger || Math.min(o.duration * 0.6 / Math.max(n - 1, 1), 160);
    st.u = us.map(function (u, i) {
      var x = u[0] ? meas.getSubStringLength(0, u[0]) : 0, s = t.substr(u[0], u[1]);
      var g = mk('g', {}, root), dl = i * stag, L = dash || FS * (6 + 2 * Array.from(s).length);
      var b = mk('text', { x: x, 'font-size': FS, fill: glow, stroke: glow, 'stroke-width': sw * 3, opacity: 0, class: 'b' }, g);
      var a = mk('text', { x: x, 'font-size': FS, fill: o.fill || 'currentColor', stroke: ink, 'stroke-width': sw, class: 'u' }, g);
      b.textContent = a.textContent = s;
      a.style.cssText = b.style.cssText = '--L:' + L + 'px;--d:' + o.duration + 'ms;--dl:' + dl + 'ms;--fl:' + (dl + o.duration * 0.5) +
        'ms;--ks:' + o.keepStroke + ';--wet:' + o.glowStrength * 0.6;
      return { g: g, a: a, b: b, c: 0, x: 0, y: 0, f: 0, k: Math.min(1, 2 / Array.from(s).length) };
    });
    root.removeChild(meas);
    var bb = root.getBBox(), p = sw * 2;
    svg.setAttribute('viewBox', [bb.x - p, bb.y - p, bb.width + 2 * p, bb.height + 2 * p].join(' '));
    svg.style.width = (bb.width + 2 * p) / FS + 'em';
    st.u.forEach(function (u) { var k = u.a.getBBox(); u.x = k.x + k.width / 2; u.y = k.y + k.height / 2; });
    st.u[n - 1].a.addEventListener('animationend', function (e) {
      if (e.animationName === 'kbfxF') { el.classList.remove('go'); el.classList.add('done'); st.drawn = 1; }
    });
    st.svg = svg; st.id = id;
    if (RM) { el.classList.add('done'); return; }
    io.observe(el); listen(true);
  }

  function frame(st, now) {
    st.raf = 0;
    var dt = Math.min(now - (st.t || now), 50), k = 1 - Math.exp(-dt / 110), live = 0, m = st.svg.getScreenCTM(), o = st.o;
    st.t = now;
    if (!m || st.px == null) return;
    var q = st.svg.createSVGPoint(); q.x = st.px; q.y = st.py; q = q.matrixTransform(m.inverse());
    var R = o.radius * FS, far = st.u.every(function (u) { return !u.c && Math.hypot(q.x - u.x, q.y - u.y) > 3 * R; });
    if (far) return;
    st.u.forEach(function (u) {
      var dx = q.x - u.x, dy = (q.y - u.y) * 1.3, tg = st.has ? Math.exp(-(dx * dx + dy * dy) / (R * R)) : 0;
      u.c += (tg - u.c) * k; if (Math.abs(tg - u.c) > 0.002) live = 1; else u.c = tg;
      var c = u.c, s = 1 + o.swell * u.k * c, tx = Math.max(-8, Math.min(8, dx * 0.05)) * c, ty = -FS * 0.03 * c;
      u.g.setAttribute('transform', c < 0.001 ? '' : 'translate(' + (u.x + tx) + ' ' + (u.y + ty) + ') scale(' + s + ') translate(' + -u.x + ' ' + -u.y + ')');
      u.b.setAttribute('opacity', (o.glowStrength * c).toFixed(3));
      var fl = c > 0.01; if (fl !== !!u.f) { u.f = fl; fl ? u.b.setAttribute('filter', 'url(#' + st.id + ')') : u.b.removeAttribute('filter'); }
      if (fl) u.b.setAttribute('stroke-width', o.stroke * FS * (2 + 3 * c));
    });
    if (live) kick(st);
  }
  function kick(st) { if (!st.raf && st.vis && !D.hidden) st.raf = requestAnimationFrame(function (n) { frame(st, n); }); }
  function point(x, y, has) { list.forEach(function (st) { if (st.u) { st.px = x; st.py = y; st.has = has; kick(st); } }); }
  var lt, H = {
    pointermove: function (e) { if (e.pointerType !== 'touch') point(e.clientX, e.clientY, true); },
    touchstart: function (e) { clearTimeout(lt); var t = e.touches[0]; if (t) point(t.clientX, t.clientY, true); },
    touchend: function () { clearTimeout(lt); lt = setTimeout(function () { point(0, 0, false); }, 350); },
    mouseout: function (e) { if (!e.relatedTarget) point(0, 0, false); },
    blur: function () { point(0, 0, false); }
  };
  H.touchmove = H.touchstart; H.touchcancel = H.touchend;
  function onVis() { list.forEach(function (st) { if (D.hidden && st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } }); }
  function listen(v) {
    if (v === on) return; on = v;
    for (var k in H) (k === 'blur' || k === 'mouseout' || k === 'pointermove' ? W : D)[v ? 'addEventListener' : 'removeEventListener'](k, H[k], { passive: true });
    D[v ? 'addEventListener' : 'removeEventListener']('visibilitychange', onVis);
  }
  function seen(es) {
    es.forEach(function (e) {
      var st = find(e.target); if (!st) return;
      st.vis = e.isIntersecting; var c = st.el.classList;
      if (st.vis && !st.drawn && e.intersectionRatio > 0.2) { c.remove('hold', 'done'); c.add('go'); }
      else if (!st.vis && !st.drawn) c.add('hold');
      if (!st.vis && st.drawn && st.o.replay === 'always') { st.drawn = 0; c.remove('done', 'go'); }
      if (st.vis) kick(st);
    });
  }
  function find(el) { for (var i = 0; i < list.length; i++) if (list[i].el === el) return list[i]; }

  function init(el, o) {
    if (!el || find(el)) return find(el);
    css();
    if (!io && W.IntersectionObserver) io = new IntersectionObserver(seen, { threshold: [0, 0.25, 0.6] });
    var st = { el: el, o: opts(el, o), html: el.innerHTML, oi: o };
    st.text = (st.o.text || el.textContent).replace(/\s+/g, ' ').trim();
    if (!el.hasAttribute('aria-hidden')) el.setAttribute('aria-hidden', 'true');
    list.push(st);
    if (!io) RM = true;
    var cs = getComputedStyle(el), font = cs.fontStyle + ' ' + cs.fontWeight + ' 100px ' + cs.fontFamily;
    var fl = D.fonts && D.fonts.load ? D.fonts.load(font, st.text) : Promise.resolve(), late = 0;
    Promise.race([fl, new Promise(function (r) { setTimeout(function () { late = 1; r(); }, 3000); })]).catch(function () {}).then(function () { if (list.indexOf(st) > -1 && st.text) build(st); });
    fl.then(function () { if (late && st.u && !st.drawn) { destroy(el); init(el, o); } }, function () {}); /* font came after the timeout: rebuild */
    return st;
  }
  function destroy(el) {
    list.slice().forEach(function (st) {
      if (el && st.el !== el) return;
      if (st.raf) cancelAnimationFrame(st.raf);
      if (io) io.unobserve(st.el);
      st.el.classList.remove('kbfx-ink', 'go', 'hold', 'done'); st.el.innerHTML = st.html;
      list.splice(list.indexOf(st), 1);
    });
    if (!list.length) listen(false);
  }
  function replay(el) {
    var st = find(el); if (!st || RM || !st.u) return;
    var c = el.classList; st.drawn = 0; c.remove('go', 'done', 'hold');
    requestAnimationFrame(function () { requestAnimationFrame(function () { c.add(st.vis ? 'go' : 'hold'); }); });
  }
  K.inkletters = { init: init, destroy: destroy, replay: replay };
  function auto() { D.querySelectorAll('[data-fx~="inkletters"]').forEach(function (el) { init(el); }); }
  D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', auto) : auto();
})();
