/* KBFX ridge - Shivalik ridge parallax (vanilla JS, no libraries)
 * Layered foothill ridges (SVG) drift sideways with pointer or finger; far
 * ridges rise as the host nears mid-screen and sink as it leaves. Decorative.
 *
 * USAGE  <script src="/assets/js/fx/ridge.js" defer></script>
 *   <section class="hero" data-fx="ridge" data-fx-preset="dusk">...</section>
 *   Divider: <div data-fx="ridge" data-fx-height="100%" style="height:140px"></div>
 * Layer sits at the host bottom, over its background, under its content
 * (host gets isolation:isolate; layer z-index:-1, pointer-events:none).
 * Self-initialises on [data-fx~="ridge"]. JS: KBFX.ridge.init(el, opts) ->
 * instance; KBFX.ridge.destroy(el) (no el = all); KBFX.ridge.presets.
 *
 * OPTIONS (data-fx-* attribute, or same key in opts)
 *   preset     dawn | dusk | morning                    (default dawn)
 *   colors     hex list, far ridge -> near ridge; layers are interpolated.
 *              Last = next section's background for a seamless edge.
 *   layers     2-5 (default 4; phones under 560px wide get at most 4)
 *   haze       hex mist colour in the valleys of far layers, or "none"
 *   glow       hex sun-glow colour behind the far ridge, or "none"
 *   intensity  sideways movement, 0 = off (default 1, about 34px for the near layer)
 *   scroll     vertical parallax with scroll, 0 = off (default 1)
 *   height     CSS height of the ridge band, e.g. "45%" or "180px" (default 45%)
 *   seed       integer, changes the ridge shapes (default 7)
 * Reduced motion: static ridges. Loop sleeps when settled/off-screen/hidden.
 */
(function () {
  'use strict';
  var KB = window.KBFX = window.KBFX || {};
  if (KB.ridge) return;
  var PRESETS = {
    dawn: { colors: '#c4cdd9,#97a5b9,#65738c,#36435b', haze: '#e7ecf3', glow: '#f2d5bd' },
    dusk: { colors: '#7b6a97,#4d4581,#2b2759,#15132e', haze: '#b98b52', glow: '#d9a441' },
    morning: { colors: '#c6dcec,#a8c8de,#7aa3bf,#466f86', haze: '#f5f9fc', glow: '#fff0c2' }
  };
  var RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var all = [], ptrX = 0, uid = 0, on = false, NS = 'http://www.w3.org/2000/svg';
  var PE = { passive: true };

  function rgb(c) {
    c = String(c).trim().replace('#', '');
    if (c.length === 3) c = c.replace(/./g, '$&$&');
    var n = parseInt(c, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function lerp(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function css(a) { return 'rgb(' + a.map(Math.round).join(',') + ')'; }
  function at(list, t) {
    var s = t * (list.length - 1), i = Math.min(Math.floor(s), list.length - 2);
    return list.length < 2 ? list[0] : lerp(list[i], list[i + 1], s - i);
  }
  /* 1D value noise; upper octaves are "ridged" for the serrated Shivalik crest */
  function hash(i, s) { var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  function vn(x, s) { var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i, s) * (1 - u) + hash(i + 1, s) * u; }
  function crest(x, s) {
    var v = 0, a = 0.55, f = 1;
    for (var o = 0; o < 4; o++) { var n = vn(x * f, s + o * 17); v += a * (o ? 1 - Math.abs(2 * n - 1) : n); a *= 0.5; f *= 2.13; }
    return (v / 1.03 - 0.5) * 1.6 + 0.5;
  }

  function listen(add) {
    var m = add ? 'addEventListener' : 'removeEventListener';
    window[m]('pointermove', onPtr, PE); window[m]('touchstart', onTouch, PE);
    window[m]('touchmove', onTouch, PE); window[m]('scroll', kickAll, PE);
    document[m]('mouseout', onOut, PE); document[m]('visibilitychange', kickAll);
    on = add;
  }
  function setX(x) { ptrX = Math.max(-1, Math.min(1, x / innerWidth * 2 - 1)); kickAll(); }
  function onPtr(e) { if (e.pointerType !== 'touch') setX(e.clientX); }
  function onTouch(e) { if (e.touches[0]) setX(e.touches[0].clientX); }
  function onOut(e) { if (!e.relatedTarget) { ptrX = 0; kickAll(); } }
  function kickAll() { all.forEach(function (r) { r.kick(); }); }

  function Ridge(el, o) {
    var ds = el.dataset, self = this;
    o = o || {};
    var pre = PRESETS[o.preset || ds.fxPreset] || PRESETS.dawn;
    function opt(k, d) {
      var a = 'fx' + k[0].toUpperCase() + k.slice(1);
      return o[k] != null ? o[k] : ds[a] != null ? ds[a] : pre[k] != null ? pre[k] : d;
    }
    var cols = String(opt('colors')).split(',').map(rgb);
    var haze = opt('haze', 'none'), glow = opt('glow', 'none');
    var n = Math.max(2, Math.min(5, +opt('layers', 4) || 4));
    if (innerWidth < 560) n = Math.min(n, 4);
    var amp = 34 * Math.max(0, +opt('intensity', 1) || 0), sc = Math.max(0, +opt('scroll', 1) || 0);
    var seed = +opt('seed', 7) || 7, id = 'kbr' + (++uid), still = RM.matches;
    var OV = Math.ceil(amp) + 6, vy = 0, PAD = 0, raf = 0, last = 0, vis = true, snap = true, W = 0, H = 0;
    var save = [el.style.position, el.style.isolation];
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';

    var wrap = document.createElement('div');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.className = 'kbfx-ridge';
    wrap.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:' + opt('height', '45%') +
      ';overflow:hidden;pointer-events:none;z-index:-1;contain:layout paint';
    var L = [];
    if (glow !== 'none') {
      var g = document.createElement('div');
      g.style.cssText = 'position:absolute;left:-10%;right:-10%;top:0;bottom:0;opacity:.75;' +
        'background:radial-gradient(ellipse 42% 58% at 62% 72%,' + glow + ',transparent 72%)';
      wrap.appendChild(g); L.push({ el: g, d: -0.2, x: 0, y: 0 });
    }
    for (var i = 0; i < n; i++) {
      var d = i / (n - 1), c = at(cols, d), s = document.createElementNS(NS, 'svg');
      s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('focusable', 'false');
      s.innerHTML = '<defs><linearGradient id="' + id + i + '" x1="0" x2="0" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="' + css(c) + '"/><stop offset="1" stop-color="' +
        css(haze === 'none' ? c : lerp(c, rgb(haze), 0.6 * (1 - d))) + '"/></linearGradient></defs>' +
        '<path fill="url(#' + id + i + ')"/>';
      wrap.appendChild(s);
      L.push({ el: s, d: d, x: 0, y: 0, p: s.lastChild, g: s.firstChild.firstChild });
    }
    el.insertBefore(wrap, el.firstChild);

    function build() {
      W = wrap.clientWidth; H = wrap.clientHeight;
      if (!W || !H) return;
      vy = sc * Math.min(60, H * 0.2); PAD = 4;
      var tw = W + 2 * OV, th = H + PAD, step = Math.max(6, tw / 150), R = Math.min(H, W * 0.4), sx = Math.max(0.5, Math.min(1, W / 1000));
      L.forEach(function (l) {
        if (!l.p) return;
        var d = l.d, wl = (160 + 340 * d) * sx, m = 0.27 + 0.47 * d, A = 0.3 - 0.1 * d, sd = seed * 13 + d * 97;
        var pts = [], x, k, path;
        for (x = 0; x <= tw + step; x += step) pts.push([x, Math.max(2, H * m + R * A * (0.5 - crest((x + seed * 211) / wl, sd)))]);
        path = 'M0,' + th + 'L' + pts[0][0] + ',' + pts[0][1].toFixed(1);
        for (k = 1; k < pts.length - 1; k++) {
          path += 'Q' + pts[k][0].toFixed(1) + ',' + pts[k][1].toFixed(1) + ' ' +
            ((pts[k][0] + pts[k + 1][0]) / 2).toFixed(1) + ',' + ((pts[k][1] + pts[k + 1][1]) / 2).toFixed(1);
        }
        l.p.setAttribute('d', path + 'L' + pts[k][0].toFixed(1) + ',' + th + 'Z');
        l.g.setAttribute('y1', (H * m - R * A / 2).toFixed(1));
        l.g.setAttribute('y2', (H * Math.min(1.1, m + 0.25)).toFixed(1));
        l.el.setAttribute('viewBox', '0 0 ' + tw + ' ' + th);
        l.el.style.cssText = 'position:absolute;display:block;left:-' + OV + 'px;bottom:-' + PAD +
          'px;width:calc(100% + ' + 2 * OV + 'px);height:calc(100% + ' + PAD + 'px);will-change:transform';
      });
      snap = true; self.kick(true);
    }
    function tick(t) {
      raf = 0;
      if (!vis || document.hidden) return;
      var dt = Math.min(64, last ? t - last : 16), k = snap ? 1 : 1 - Math.exp(-dt / 150), p = 0, moving = false;
      last = t;
      if (vy) { var r = el.getBoundingClientRect(), vh = innerHeight; p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)); }
      L.forEach(function (l) {
        var tx = still ? 0 : -ptrX * amp * (0.15 + 0.85 * l.d), ty = still ? 0 : Math.abs(p) * vy * (1 - l.d);
        l.x += (tx - l.x) * k; l.y += (ty - l.y) * k;
        if (Math.abs(tx - l.x) > 0.05 || Math.abs(ty - l.y) > 0.05) moving = true;
        l.el.style.transform = 'translate3d(' + l.x.toFixed(2) + 'px,' + l.y.toFixed(2) + 'px,0)';
      });
      snap = false;
      if (moving && !still) raf = requestAnimationFrame(tick); else last = 0;
    }
    this.kick = function (force) {
      if (!raf && vis && !document.hidden && (force || !still)) raf = requestAnimationFrame(tick);
    };
    var ro = window.ResizeObserver ? new ResizeObserver(function () { build(); }) : null;
    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) {
      vis = e[e.length - 1].isIntersecting; self.kick();
    }, { rootMargin: '80px' }) : null;
    if (ro) ro.observe(wrap); else build();
    if (io) io.observe(el);
    this.el = el;
    this.destroy = function () {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); if (io) io.disconnect();
      wrap.remove(); el.style.position = save[0]; el.style.isolation = save[1];
      delete el._kbRidge; all.splice(all.indexOf(self), 1);
      if (!all.length && on) listen(false);
    };
    if (!still && !on) listen(true);
  }

  function init(el, o) {
    if (el._kbRidge) return el._kbRidge;
    var r = new Ridge(el, o); el._kbRidge = r; all.push(r); return r;
  }
  function destroy(el) {
    if (el) { if (el._kbRidge) el._kbRidge.destroy(); }
    else all.slice().forEach(function (r) { r.destroy(); });
  }
  function auto() { [].forEach.call(document.querySelectorAll('[data-fx~="ridge"]'), function (e) { init(e); }); }
  KB.ridge = { init: init, destroy: destroy, presets: PRESETS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
