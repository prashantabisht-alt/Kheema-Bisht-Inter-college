/*! KBFX galaxy: fine star dust, a faint galaxy band and shooting stars for a
 *  narrow dark band such as the sticky site header.
 *
 * USAGE (purely decorative, adds no text):
 *   <header class="site-header" data-fx="galaxy"> ... </header>
 *   <script src="assets/js/fx/galaxy.js" defer></script>
 * or on an empty layer inside the band:
 *   <i class="header-sky" data-fx="galaxy" aria-hidden="true"
 *      style="position:absolute;inset:0;z-index:-1;pointer-events:none"></i>
 * The module puts one <canvas aria-hidden="true" style="pointer-events:none">
 * as the FIRST child of the host, with z-index -1, so it sits above the host's
 * own background and BELOW everything else in it. Links and buttons stay
 * clickable and text stays on top. The host needs its own stacking context
 * for that (the sticky header has one); a host without one gets
 * isolation:isolate, a static host gets position:relative. The module never
 * sets transform, filter, contain or overflow on the host.
 * It listens on window only (passive), so scrolling is never blocked.
 *
 * WHAT IS DRAWN (back to front)
 *   nebula + band   soft blue glow and one diagonal band of brighter dust (still)
 *   two dust tiles  thousands of fine dots, drawn once, drifting at two speeds
 *   live stars      twinkle, brighten near the pointer and lean toward it
 *   spiral          one very small spiral galaxy that turns slowly
 *   shooting stars  every 6..14 s, and one from every click / tap in the band
 *   calm zone       everything is dimmed behind the logo and the school name
 *
 * OPTIONS (data-fx-* on the host, or init(el, {same names})). If the host also
 * carries another effect with the same option name, write
 * data-fx-galaxy-<name> for this one; it wins.
 *   colors       star colours                  default "#ffffff,#ebcb8a,#d2a24c,#b9c8ff"
 *   glow         "nebula blue,band light"      default "#5f86dc,#e6ecd2"
 *                (keep the second one pale: a saturated brass glow on navy turns mauve)
 *   density      how many (1 = default)        phones get 0.6 of it on their own
 *   intensity    pointer reaction              0 = none
 *   radius       reach of the pointer in px    default 150
 *   speed        drift speed                   default 1, 0 = still sky
 *   twinkle      0..1 depth of the twinkle     default 1
 *   shoot        "min,max" seconds between shooting stars, default "6,14"; "false" = none
 *   band         strength of the galaxy band   default 1, 0 = none
 *   nebula       strength of the blue glow     default 1, 0 = none
 *   spiral       "auto" (widest free gap between the links), "x,y" as fractions
 *                of the host, or "false"       default "auto"
 *   calm         "auto" (the element matched by calm-target), "x0,x1" as fractions
 *                of the width, or "false"      default "auto"
 *   calm-target  selector inside the host      default ".brand"
 *   calm-level   0..1 light left in the calm zone   default 0.3
 *   quiet        selector inside the host: the dust is also softened right behind
 *                each of these (links, buttons)   default "a,button"; "false" = off
 *   quiet-level  0..1 light left behind them        default 0.5
 *   opacity      0..1 overall                  default 1
 *   click        "false" = no shooting star on click / tap
 *   seed         number: same seed, same sky   default 7
 *   z            z-index of the canvas         default -1
 *
 * API: KBFX.galaxy.init(el, opts) -> { el, canvas, shoot(clientX, clientY), refresh(), destroy() }
 *        shoot() with no arguments fires a random one; refresh() measures the calm zone again
 *      KBFX.galaxy.destroy(el)   (no argument = all)
 * prefers-reduced-motion: one still frame of dust, no drift, no shooting stars, no listeners.
 * The loop stops while the tab is hidden or the host is off screen. DPR is capped at 2.
 */
(function (w, d) {
  'use strict';
  var KB = (w.KBFX = w.KBFX || {}), live = [], TAU = Math.PI * 2, rnd = Math.random, PASSIVE = { passive: true };
  var BASE = { colors: '#ffffff,#ebcb8a,#d2a24c,#b9c8ff', glow: '#5f86dc,#e6ecd2', density: 1, intensity: 1, radius: 150,
    speed: 1, twinkle: 1, shoot: '6,14', band: 1, nebula: 1, spiral: 'auto', calm: 'auto', calmTarget: '.brand',
    calmLevel: 0.3, quiet: 'a,button', quietLevel: 0.5, opacity: 1, click: true, seed: 7, z: -1 };
  var OFF = /^(false|0|off|no|none)$/;

  function read(el, o) {
    var ds = el.dataset, out = {}, k, v, n;
    for (k in BASE) {
      v = o[k]; n = k[0].toUpperCase() + k.slice(1);
      if (v == null) v = ds['fxGalaxy' + n]; // data-fx-galaxy-colors wins over data-fx-colors
      if (v == null) v = ds['fx' + n];
      if (v == null) v = BASE[k];
      out[k] = typeof BASE[k] === 'number' ? (isNaN(+v) ? BASE[k] : +v) : typeof BASE[k] === 'boolean' ? !OFF.test(v) : ('' + v).trim();
    }
    return out;
  }
  function list(s) { return s.split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function prng(a) { // mulberry32: the same seed gives the same sky, so a resize only crops it
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  var probe;
  function rgb(col) { // any CSS colour -> [r, g, b]
    probe = probe || d.createElement('canvas').getContext('2d');
    probe.fillStyle = '#fff'; probe.fillStyle = col;
    var s = probe.fillStyle, m;
    if (s[0] === '#') return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
    m = s.match(/[\d.]+/g) || [255, 255, 255];
    return [+m[0], +m[1], +m[2]];
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // One soft glow per colour, drawn once; frames only blit it.
  function sprite(c) {
    var cv = d.createElement('canvas'), x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    cv.width = cv.height = 64;
    g.addColorStop(0, rgba(c, 1)); g.addColorStop(0.16, rgba(c, 0.75)); g.addColorStop(0.45, rgba(c, 0.13)); g.addColorStop(1, rgba(c, 0));
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    g = x.createRadialGradient(32, 32, 0, 32, 32, 8);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return cv;
  }

  // Skies are painted one after another, so a page with several stays free for the reader in between.
  var waiting = [];
  function inTurn(f) { waiting.push(f); if (waiting.length === 1) setTimeout(paintNext, 0); }
  function paintNext() { try { waiting[0](); } finally { waiting.shift(); if (waiting.length) setTimeout(paintNext, 40); } }

  function init(el, o) {
    if (!el) return null;
    if (el.__kbGalaxy) el.__kbGalaxy.destroy();
    o = o || {};
    var opt = read(el, o), cv = d.createElement('canvas'), ctx = cv.getContext('2d'),
      phoneHdr = (w.innerWidth < 600) && el.classList && el.classList.contains('site-header') && !(o && o.noPhoneBoost),
      mq = w.matchMedia('(prefers-reduced-motion: reduce)'), still = mq.matches,
      cols = list(opt.colors).map(rgb), spr = cols.map(sprite), glow = list(opt.glow).map(rgb),
      blue = glow[0] || [95, 134, 220], pale = glow[1] || [230, 236, 210], paleSpr = sprite(pale),
      sh = OFF.test(opt.shoot) ? null : (phoneHdr ? '2.5,5.5' : opt.shoot).split(',').map(Number),
      W = 0, H = 0, Wb = 0, Hb = 0, Ht = 0, dpr = 1, mob = 1, back = null, far = null, mid = null, gal = null,
      stars = [], shots = [], calm = [], mask = null, first = null, sig = '', t = 0, last = 0, raf = 0, seen = true, nextShot = 2.5 + rnd() * 2.5, lastShot = -9, look = 0,
      ptr = { cx: 0, cy: 0, on: false, x: 0, y: 0, e: 0 }, touch = null,
      posWas = el.style.position, isoWas = el.style.isolation, cs = getComputedStyle(el), inst;
    if (sh && (sh.length < 2 || !(sh[1] >= sh[0]))) sh = [sh[0] || 6, (sh[0] || 6) * 2];

    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:' + opt.z;
    if (cs.position === 'static') el.style.position = 'relative';
    if (opt.z < 0 && cs.zIndex === 'auto' && cs.isolation !== 'isolate') el.style.isolation = 'isolate';
    el.insertBefore(cv, el.firstChild);

    function layer(hh) {
      var c = d.createElement('canvas'), x = c.getContext('2d');
      c.width = Math.max(1, Math.round(W * dpr)); c.height = Math.max(1, Math.round(hh * dpr)); x.scale(dpr, dpr);
      return x;
    }
    function dot(x, px, py, r) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
    // centre line of the band: low on the left, high on the right
    function bandY(px) { return H * (0.9 - 0.8 * clamp((px - 0.24 * W) / (0.74 * W))); }

    // A wrapping tile of fine dust. Most dots are dim, a few are bright (R^3).
    function tile(R, n, r0, r1, a0, a1) {
      var x = layer(Ht), i, px, py, r, c;
      for (i = 0; i < n; i++) {
        px = R() * W; py = R() * Ht; r = r0 + (r1 - r0) * R() * R(); c = R();
        x.globalAlpha = a0 + (a1 - a0) * Math.pow(R(), 3);
        x.fillStyle = rgba(c < 0.62 ? cols[3 % cols.length] : c < 0.86 ? cols[0] : cols[1 % cols.length], 1);
        dot(x, px, py, r);
        if (px < 2) dot(x, px + W, py, r); else if (px > W - 2) dot(x, px - W, py, r);
      }
      return x.canvas;
    }

    function build() {
      var R = prng(opt.seed * 7919 + 13), dens = opt.density * mob, x, i, n, px, py, r, g, s, sg, lat = [], k;
      Wb = W; Hb = H; Ht = H + 18;
      far = tile(R, Math.round(W * Ht / 26 * dens), 0.28, 0.62, 0.1, 0.62);
      mid = tile(R, Math.round(W * Ht / 95 * dens), 0.4, 0.95, 0.16, 0.85);

      // still layer: blue nebula clouds, then the band
      x = layer(Ht);
      if (opt.nebula > 0) {
        n = Math.max(3, Math.round(W / 260));
        for (i = 0; i < n; i++) {
          px = (i + 0.2 + 0.6 * R()) / n * W; py = H * (0.1 + 0.8 * R()); r = H * (0.7 + 0.6 * R()); k = 2.4 + 2.2 * R();
          x.save(); x.translate(px, py); x.rotate(-0.12 - 0.2 * R()); x.scale(k, 1);
          g = x.createRadialGradient(0, 0, 0, 0, 0, r);
          s = (0.1 + 0.1 * R()) * opt.nebula;
          g.addColorStop(0, rgba(blue, s)); g.addColorStop(0.5, rgba(blue, s * 0.42)); g.addColorStop(1, rgba(blue, 0));
          x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
        }
      }
      if (opt.band > 0) {
        for (i = 0; i < 64; i++) lat.push(R());
        s = function (px) { // clumps along the band, fading out at both ends
          var u = px / 110, a = Math.floor(u), f = u - a; f = f * f * (3 - 2 * f);
          var v = lat[a % 64] * (1 - f) + lat[(a + 1) % 64] * f, e = clamp((px - 0.2 * W) / (0.14 * W)) * clamp((W * 1.02 - px) / (0.1 * W));
          return e * (0.35 + 0.65 * v);
        };
        sg = Math.max(7, H * 0.17);
        for (px = 0; px < W; px += 3) { // the soft light of the band
          k = s(px); if (k < 0.02) continue;
          py = bandY(px);
          g = x.createLinearGradient(0, py - 2.4 * sg, 0, py + 2.4 * sg);
          g.addColorStop(0, rgba(pale, 0)); g.addColorStop(0.5, rgba(pale, 0.085 * k * opt.band)); g.addColorStop(1, rgba(pale, 0));
          x.fillStyle = g; x.fillRect(px, py - 2.4 * sg, 3.2, 4.8 * sg);
        }
        n = Math.round(W * H / 30 * dens * opt.band);
        for (i = 0; i < n; i++) { // the brighter dust of the band
          px = R() * W; k = s(px); g = (R() + R() + R() - 1.5) * 1.15; r = R(); py = R();
          if (R() > k) continue;
          x.globalAlpha = (0.16 + 0.8 * Math.pow(py, 3)) * (1 - 0.3 * Math.abs(g));
          x.fillStyle = rgba(r < 0.5 ? cols[0] : r < 0.82 ? cols[1 % cols.length] : cols[2 % cols.length], 1);
          dot(x, px, bandY(px) + g * sg, 0.3 + 0.7 * py * py);
        }
        x.globalAlpha = 1;
      }
      back = x.canvas;
      gal = spiral(R);
      look = 0; measure();
    }

    // One small face-on spiral, drawn once. Each frame tilts and turns it.
    function spiral(R) {
      var r, S, c, x, g, i, a, u, th, q, rr;
      if (OFF.test(opt.spiral)) return null;
      r = Math.max(20, Math.min(54, H * 0.6)); S = Math.ceil(r * 2 * dpr);
      c = d.createElement('canvas'); c.width = c.height = S; x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(r, r);
      g = x.createRadialGradient(0, 0, 0, 0, 0, r * 0.95);
      g.addColorStop(0, rgba(pale, 0.5)); g.addColorStop(0.1, rgba(pale, 0.22)); g.addColorStop(0.4, rgba(blue, 0.09)); g.addColorStop(1, rgba(blue, 0));
      x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r);
      for (i = 0; i < 620; i++) {
        a = i % 2; u = Math.pow(R(), 0.75); q = R() + R() + R() - 1.5;
        th = a * Math.PI + u * 4.4 + q * 0.34 * (1 - 0.45 * u); rr = r * (0.06 + 0.86 * u) + q * 1.2;
        x.globalAlpha = (0.25 + 0.6 * R()) * (1 - 0.72 * u);
        x.fillStyle = rgba(u < 0.3 ? pale : R() < 0.3 ? cols[1 % cols.length] : cols[3 % cols.length], 1);
        dot(x, Math.cos(th) * rr, Math.sin(th) * rr, 0.3 + 0.5 * R() * (1 - 0.5 * u));
      }
      return { c: c, x: 0, y: 0, on: false, r: r, tilt: -0.32, ph: R() * TAU };
    }
    // widest free gap between the links and buttons of the host
    function gap() {
      var b = cv.getBoundingClientRect(), iv = [], best = null, bw = 56, i, r, end;
      [].forEach.call(el.querySelectorAll('a,button,input,select,[role="group"]'), function (n) {
        r = n.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > b.top && r.top < b.bottom) iv.push([r.left - b.left, r.right - b.left]);
      });
      iv.sort(function (p, q) { return p[0] - q[0]; });
      for (i = 0, end = iv.length ? iv[0][1] : 0; i < iv.length; i++) {
        if (iv[i][0] - end > bw) { bw = iv[i][0] - end; best = [(iv[i][0] + end) / 2, H * 0.5]; }
        if (iv[i][1] > end) end = iv[i][1];
      }
      return best;
    }

    // where the logo and the name are: [x0, x1, feather]
    function measure() {
      var v = opt.calm, b, n, r;
      calm = [];
      if (!W) return;
      if (gal) { // the spiral sits in the widest free gap; it follows when the layout changes
        r = opt.spiral === 'auto' ? gap() : opt.spiral.split(',').map(Number);
        gal.on = !!r;
        if (r) { gal.x = opt.spiral === 'auto' ? r[0] : (r[0] || 0) * W; gal.y = opt.spiral === 'auto' ? r[1] : (isNaN(r[1]) ? 0.5 : r[1]) * H; }
      }
      b = cv.getBoundingClientRect(); n = null;
      if (v === 'auto') {
        n = el.querySelector(opt.calmTarget);
        if (n) { r = n.getBoundingClientRect(); if (r.width > 0) calm.push([r.left - b.left - 10, r.right - b.left + 14]); }
      } else if (!OFF.test(v)) { v = v.split(','); calm.push([(+v[0] || 0) * W, (+v[1] || 0) * W]); }
      var q = [], key, x, g, f, a, i;
      if (!OFF.test(opt.quiet)) try {
        [].forEach.call(el.querySelectorAll(opt.quiet), function (k) {
          if (n && (k === n || n.contains(k))) return;
          r = k.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.bottom > b.top && r.top < b.bottom) q.push([Math.round(r.left - b.left), Math.round(r.top - b.top), Math.round(r.width), Math.round(r.height)]);
        });
      } catch (e) {}
      key = W + '|' + H + '|' + calm.join(';') + '|' + q.join(';');
      if (key === sig) return;
      sig = key; mask = null;
      if (!calm.length && !q.length) return;
      // one mask, drawn at half size: a soft band over the name, a soft patch behind every link
      mask = d.createElement('canvas'); mask.width = Math.ceil(W / 2); mask.height = Math.ceil(H / 2);
      x = mask.getContext('2d'); x.scale(0.5, 0.5);
      a = 1 - clamp(opt.calmLevel);
      for (i = 0; i < calm.length; i++) {
        f = Math.min(64, Math.max(20, (calm[i][1] - calm[i][0]) * 0.3)); r = calm[i][1] - calm[i][0] + 2 * f;
        if (r <= 0) continue;
        g = x.createLinearGradient(calm[i][0] - f, 0, calm[i][1] + f, 0); key = f / r;
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(key, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1 - key, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.fillRect(calm[i][0] - f, 0, r, H);
      }
      x.shadowColor = 'rgba(0,0,0,' + (1 - clamp(opt.quietLevel)) + ')'; x.shadowBlur = 7; x.shadowOffsetX = 5000; x.fillStyle = '#000';
      for (i = 0; i < q.length; i++) { // only the blurred shadow lands on the mask
        f = Math.min(q[i][3], 26); x.fillRect(q[i][0] - 2 - 10000, q[i][1] + (q[i][3] - f) / 2 - 1, q[i][2] + 4, f + 2);
      }
    }

    function star() {
      var z = rnd() < 0.5 ? 0.45 : rnd() < 0.6 ? 0.7 : 1, c = rnd();
      return { z: z, x: rnd() * W, y: rnd() * (H + 6) - 3, ox: 0, oy: 0, r: (1.5 + rnd() * rnd() * 4.2) * z,
        c: c < 0.45 ? 0 : c < 0.7 ? 3 % cols.length : c < 0.9 ? 1 % cols.length : 2 % cols.length,
        ph: rnd() * TAU, tw: 0.5 + rnd() * 1.6, al: 0.4 + 0.6 * rnd(), sp: (1.6 + rnd() * 3) * z, fl: rnd() < 0.07 };
    }

    function size(w2, h2, now) {
      if (!w2 || !h2) return;
      if (!back && !now) { // the first painting is the long one: it waits its turn
        if (!first) inTurn(function () { if (raf !== -1) size(first[0], first[1], true); });
        first = [w2, h2]; return;
      }
      var i, n;
      if (W) for (i = 0; i < stars.length; i++) stars[i].x *= w2 / W;
      W = w2; H = h2; dpr = Math.min(w.devicePixelRatio || 1, 2); mob = W < 600 ? (phoneHdr ? 1.5 : 0.6) : 1; if (phoneHdr) { opt.calmLevel = Math.max(opt.calmLevel, 0.65); opt.quietLevel = Math.max(opt.quietLevel, 0.8); }  /* phones (owner, 3 Dec): a richer header sky */
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      // a new width, or a taller band, needs a new sky; a shorter band only crops the one we have
      if (!back || Math.abs(W - Wb) > 0.5 || H > Ht || Math.abs(H - Hb) > 14) build(); else measure();
      n = Math.max(10, Math.round(Math.min(W < 600 ? 60 : 170, W * H / 760 * opt.density * mob)));
      while (stars.length < n) stars.push(star());
      stars.length = n;
      draw(0); play();
    }

    function shoot(cx, cy) {
      var x, y, dir, down, trav, rise, b;
      if (still || !W) return;
      if (cx == null) { // a random one: mostly left to right and downward
        dir = rnd() < 0.82 ? 1 : -1; down = rnd() < 0.86 ? 1 : -1;
        x = dir > 0 ? W * (0.02 + 0.6 * rnd()) : W * (0.4 + 0.58 * rnd());
        y = down > 0 ? H * (-0.05 + 0.4 * rnd()) : H * (0.7 + 0.35 * rnd());
      } else {
        b = cv.getBoundingClientRect(); x = cx - b.left; y = cy - b.top;
        if (x < 0 || y < 0 || x > W || y > H || t - lastShot < 0.25) return;
        dir = x > W * 0.78 ? -1 : x < W * 0.22 ? 1 : rnd() < 0.8 ? 1 : -1; down = y > H * 0.55 ? -1 : 1;
      }
      lastShot = t;
      trav = Math.min(W * 0.75, 240 + rnd() * 300); if (W < 600) trav = Math.min(trav, 150 + rnd() * 110);
      rise = H > 240 ? trav * (0.25 + 0.4 * rnd()) : H * (0.5 + 0.55 * rnd());
      if (H <= 240) rise = Math.max(6, Math.min(rise, (down > 0 ? H - y : y) - 5)); // narrow band: the whole flight stays inside it
      b = Math.atan2(rise * down, trav * dir);
      if (shots.length > 3) shots.shift();
      shots.push({ x: x, y: y, ux: Math.cos(b), uy: Math.sin(b), len: Math.sqrt(trav * trav + rise * rise), tail: 90 + rnd() * 80, dur: 0.6 + rnd() * 0.6, t: 0 });
      play();
    }

    function draw(dt) {
      t += dt;
      var R = opt.radius, I = opt.intensity, O = opt.opacity, m = 8, goal = 0, k = 1 - Math.exp(-dt * 8), kk = 1 - Math.exp(-dt * 4.5),
        i, s, x, y, f, dx, dy, q, g, a, r, tx, ty, px, off, hx, hy, e, L, c0 = cols[0], c1 = cols[1 % cols.length], c2 = cols[2 % cols.length];

      if (ptr.on) {
        r = cv.getBoundingClientRect(); tx = ptr.cx - r.left; ty = ptr.cy - r.top;
        if (tx > -R && tx < W + R && ty > -R * 0.6 && ty < H + R * 0.6) {
          goal = 1;
          if (ptr.e < 0.02) { ptr.x = tx; ptr.y = ty; }
          ptr.x += (tx - ptr.x) * k; ptr.y += (ty - ptr.y) * k;
        }
      }
      ptr.e += (goal - ptr.e) * (1 - Math.exp(-dt * 3.5));
      px = (ptr.x / (W || 1) - 0.5) * ptr.e; // a small depth shift with the pointer

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = O * (0.9 + 0.1 * Math.sin(t * 0.21));
      ctx.drawImage(back, 0, 0, W, Ht);
      ctx.globalAlpha = O;
      off = ((t * 1.1 * opt.speed + px * 3) % W + W) % W; ctx.drawImage(far, -off, 0, W, Ht); ctx.drawImage(far, W - off, 0, W, Ht);
      off = ((t * 2.4 * opt.speed + px * 7) % W + W) % W; ctx.drawImage(mid, -off, 0, W, Ht); ctx.drawImage(mid, W - off, 0, W, Ht);

      ctx.globalCompositeOperation = 'lighter';
      if (gal && gal.on) {
        ctx.save(); ctx.translate(gal.x, gal.y); ctx.rotate(gal.tilt); ctx.scale(1, 0.44); ctx.rotate(gal.ph - t * 0.028 * opt.speed);
        ctx.globalAlpha = 0.9 * O; ctx.drawImage(gal.c, -gal.r, -gal.r, gal.r * 2, gal.r * 2); ctx.restore();
      }
      if (ptr.e > 0.01 && I) { // soft light where the pointer is
        ctx.globalAlpha = 0.15 * ptr.e * O; ctx.drawImage(paleSpr, ptr.x - R * 0.55, ptr.y - R * 0.55, R * 1.1, R * 1.1);
      }

      for (i = 0; i < stars.length; i++) {
        s = stars[i];
        s.x -= s.sp * opt.speed * dt;
        if (s.x < -m) s.x = W + m; else if (s.x > W + m) s.x = -m;
        x = s.x + s.ox - px * 12 * s.z; y = s.y + s.oy; f = 0; tx = ty = 0;
        if (ptr.e > 0.01 && I) {
          dx = ptr.x - x; dy = ptr.y - y; q = dx * dx + dy * dy;
          if (q < R * R) { // brighten, and lean toward the pointer
            q = Math.sqrt(q) + 0.01; f = 1 - q / R; f *= f * ptr.e;
            g = Math.min(q * 0.6, 16 * I * (0.4 + 0.6 * s.z)) * f; tx = dx / q * g; ty = dy / q * g;
          }
        }
        s.ox += (tx - s.ox) * kk; s.oy += (ty - s.oy) * kk;
        g = 0.5 + 0.5 * Math.sin(t * s.tw + s.ph);
        a = s.al * O * (1 - 0.7 * opt.twinkle * g) * (1 + 2.8 * f * I);
        if (a < 0.01 || y < -6 || y > H + 6) continue;
        r = s.r * (1 + 0.8 * f);
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(spr[s.c], x - r, y - r, r * 2, r * 2);
        if (s.fl && s.z === 1) { // a few have a fine cross of light
          ctx.globalAlpha = Math.min(1, a * 0.55); ctx.fillStyle = rgba(cols[s.c], 1); q = r * 2.1;
          ctx.fillRect(x - q, y - 0.3, q * 2, 0.6); ctx.fillRect(x - 0.3, y - q, 0.6, q * 2);
        }
      }

      for (i = shots.length; i--;) { // shooting stars: a tapering tail behind a small bright head
        s = shots[i]; s.t += dt; q = s.t / s.dur;
        if (q >= 1) { shots.splice(i, 1); continue; }
        f = 1 - Math.pow(1 - q, 1.7); e = Math.min(1, q / 0.1) * Math.min(1, (1 - q) / 0.4) * O;
        hx = s.x + s.ux * s.len * f; hy = s.y + s.uy * s.len * f;
        L = s.tail * Math.pow(Math.sin(Math.PI * Math.min(1, q * 1.2 + 0.04)), 0.6) + 6;
        L = Math.min(L, s.len * f + 2); tx = hx - s.ux * L; ty = hy - s.uy * L;
        g = ctx.createLinearGradient(hx, hy, tx, ty);
        g.addColorStop(0, rgba(c0, 0.95 * e)); g.addColorStop(0.22, rgba(c1, 0.6 * e)); g.addColorStop(0.6, rgba(c2, 0.2 * e)); g.addColorStop(1, rgba(c2, 0));
        ctx.globalAlpha = 1; ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(hx - s.uy * 1.3, hy + s.ux * 1.3); ctx.lineTo(tx, ty); ctx.lineTo(hx + s.uy * 1.3, hy - s.ux * 1.3); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = e; r = 6.5; ctx.drawImage(spr[1 % spr.length], hx - r, hy - r, r * 2, r * 2);
        r = 3.2; ctx.drawImage(spr[0], hx - r, hy - r, r * 2, r * 2);
      }

      if (mask) { // keep the name and the links calm: take light away there, whatever was drawn
        ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.drawImage(mask, 0, 0, mask.width * 2, mask.height * 2);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }

    function tick(now) {
      raf = 0;
      var dt = Math.max(0, Math.min((now - last) / 1000, 0.034)); last = now;
      if (sh && t >= nextShot) { shoot(); nextShot = t + sh[0] + rnd() * (sh[1] - sh[0]); }
      if ((look += dt) > 1.2) { look = 0; measure(); } // the name changes width with the language
      draw(dt);
      if (!still && seen && !d.hidden && W) raf = requestAnimationFrame(tick);
    }
    function play() { if (!raf && !still && seen && !d.hidden && W) { last = performance.now(); raf = requestAnimationFrame(tick); } }

    // Mouse / pen use pointer events. Touch uses touch events, because the
    // browser cancels touch pointer events as soon as the page scrolls.
    function onMove(e) { if (e.pointerType !== 'touch') { ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.on = true; } }
    function onDown(e) { if (e.pointerType !== 'touch' && opt.click) shoot(e.clientX, e.clientY); }
    function onOut(e) { if (!e || e.pointerType !== 'touch') ptr.on = false; }
    function onTouch(e) {
      var p = e.touches[0];
      if (p) {
        ptr.cx = p.clientX; ptr.cy = p.clientY; ptr.on = true;
        if (e.type === 'touchstart') touch = { x: p.clientX, y: p.clientY, t: e.timeStamp };
        return;
      }
      ptr.on = false;
      if (opt.click && touch && e.type === 'touchend' && e.timeStamp - touch.t < 350 && Math.abs(ptr.cx - touch.x) + Math.abs(ptr.cy - touch.y) < 14) shoot(ptr.cx, ptr.cy);
      touch = null;
    }
    function onMq() { init(el, o); }

    var ro = new ResizeObserver(function (es) { var c = es[es.length - 1].contentRect; size(c.width, c.height); }),
      io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; play(); }),
      // a sky further down the page is painted when the reader comes near it
      nearer = new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) { nearer.disconnect(); ro.observe(cv); } }, { rootMargin: '700px 0px' }),
      evs = still ? [] : [[w, 'pointermove', onMove], [w, 'pointerdown', onDown], [w, 'blur', onOut], [d.documentElement, 'pointerleave', onOut],
        [w, 'touchstart', onTouch], [w, 'touchmove', onTouch], [w, 'touchend', onTouch], [w, 'touchcancel', onTouch], [d, 'visibilitychange', play]];
    evs.forEach(function (v) { v[0].addEventListener(v[1], v[2], PASSIVE); });

    /* Phones (owner request, 3 Dec): no mouse, so the sky answers the finger and the scroll.
       The pull lingers after the finger lifts, follows the finger's spot while the page scrolls,
       and when nobody touches for a while a slow "ghost" light drifts through the sky. */
    (function phoneSky() {
      if (!(w.matchMedia && w.matchMedia('(pointer: coarse)').matches)) return;
      if (w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var lastTouch = 0, down = false, lx = -1, ly = -1, offT = 0, scT = 0, t0 = Date.now();
      function off(ms) { clearTimeout(offT); offT = setTimeout(function () { if (!down) ptr.on = false; }, ms); }
      w.addEventListener('touchstart', function (e) { down = true; lastTouch = Date.now(); var p = e.touches[0]; if (p) { lx = p.clientX; ly = p.clientY; } }, PASSIVE);
      w.addEventListener('touchmove', function (e) { lastTouch = Date.now(); var p = e.touches[0]; if (p) { lx = p.clientX; ly = p.clientY; } }, PASSIVE);
      w.addEventListener('touchend', function () { down = false; lastTouch = Date.now(); if (lx >= 0) { ptr.cx = lx; ptr.cy = ly; ptr.on = true; off(1500); } }, PASSIVE);
      w.addEventListener('scroll', function () {
        if (down) return; lastTouch = Date.now();
        ptr.cx = lx >= 0 ? lx : w.innerWidth * 0.55; ptr.cy = ly >= 0 ? ly : w.innerHeight * 0.4; ptr.on = true;
        clearTimeout(scT); scT = setTimeout(function () { off(500); }, 250);
      }, PASSIVE);
      (function wander() {
        if (raf === -1) return;
        if (!seen) { setTimeout(wander, 400); return; } // off screen: rest
        var now = Date.now();
        if (!down && now - lastTouch > 3500 && !d.hidden) {
          var r = el.getBoundingClientRect();
          if (r.bottom > 0 && r.top < w.innerHeight && r.width > 0) {
            var t = (now - t0) / 1000;
            ptr.cx = r.left + r.width * (0.5 + 0.38 * Math.sin(t * 0.33));
            ptr.cy = r.top + r.height * (0.42 + 0.28 * Math.sin(t * 0.47 + 1.3));
            ptr.on = true;
          }
        }
        w.requestAnimationFrame(wander);
      })();
    })();
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    nearer.observe(cv); io.observe(cv);
    // a still frame is measured once: do it again when the fonts and the page have settled
    function settle() { if (still && W && raf !== -1) { measure(); draw(0); } }
    if (still) { w.addEventListener('load', settle, { once: true }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(settle); }

    inst = el.__kbGalaxy = { el: el, canvas: cv, shoot: shoot,
      refresh: function () { if (W) { measure(); if (still) draw(0); } },
      destroy: function () {
        cancelAnimationFrame(raf); raf = -1; nearer.disconnect(); ro.disconnect(); io.disconnect();
        evs.forEach(function (v) { v[0].removeEventListener(v[1], v[2], PASSIVE); });
        if (mq.removeEventListener) mq.removeEventListener('change', onMq);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        el.style.position = posWas; el.style.isolation = isoWas; delete el.__kbGalaxy;
        live.splice(live.indexOf(inst), 1);
      } };
    live.push(inst);
    return inst;
  }

  KB.galaxy = {
    init: init,
    destroy: function (el) { live.slice().forEach(function (i) { if (!el || i.el === el) i.destroy(); }); },
    instances: live
  };
  function auto() { [].forEach.call(d.querySelectorAll('[data-fx~="galaxy"]'), function (el) { if (!el.__kbGalaxy) init(el); }); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', auto); else auto();
})(window, document);
