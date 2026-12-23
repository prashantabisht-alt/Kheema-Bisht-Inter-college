/*! KBFX starfield: soft stars / fireflies that flow toward the pointer.
 *
 * USAGE (purely decorative, adds no text):
 *   <section class="hero" data-fx="starfield" data-fx-band="0,0.6"> ... </section>
 *   <script src="assets/js/fx/starfield.js" defer></script>
 * The module puts one <canvas aria-hidden="true" style="pointer-events:none">
 * as the FIRST child of the host and listens on window, so scrolling and
 * clicks on the content are never blocked. A static host gets
 * position:relative. Give the hero content position:relative; z-index:1
 * (or more) to keep the stars behind the text.
 *
 * OPTIONS (data-fx-* on the host, or init(el, {same names})). If the host also
 * carries another effect with the same option name (ridge: preset, colors,
 * intensity), write data-fx-star-<name> for this one; it wins.
 *   preset     "stars" (default) | "fireflies" (warm, fewer, slower, wandering)
 *   colors     comma list of CSS colours      default "#ffffff,#f3d27a,#c9a45c"
 *   density    how many (1 = default)         capped at 80 / 150 / 240 by width
 *   intensity  pull toward the pointer        0 = no pointer reaction
 *   radius     reach of the pointer in px     default 240
 *   swirl      strength of the orbit          0 = straight pull, no swirl
 *   speed      drift speed                    default 1
 *   size       star size                      default 1
 *   twinkle    0..1 depth of the twinkle      default 1
 *   parallax   depth shift of the 3 layers    default 1
 *   opacity    0..1 overall                   default 1
 *   band       "top,bottom" as fractions of the height where stars live,
 *              "0,0.6" = sky only, "0.45,1" = garden only; soft edges
 *   links      "false" turns constellation lines near the pointer off
 *   ripple     "false" turns the click / tap ripple off
 *   z          z-index of the canvas          default 0
 *
 * API: KBFX.starfield.init(el, opts) -> { el, canvas, ripple(clientX, clientY), destroy() }
 *      KBFX.starfield.destroy(el)   (no argument = all)
 * prefers-reduced-motion: one still frame, no animation, no listeners.
 */
(function (w, d) {
  'use strict';
  var KB = (w.KBFX = w.KBFX || {}), live = [], TAU = Math.PI * 2, rnd = Math.random;
  var BASE = { colors: '#ffffff,#f3d27a,#c9a45c', density: 1, intensity: 1, radius: 240, swirl: 1, speed: 1,
    size: 1, twinkle: 1, parallax: 1, opacity: 1, band: '0,1', links: true, ripple: true, z: 0 };
  var PRESETS = { fireflies: { colors: '#ffe08a,#d9ff8f,#ffb84d', density: 0.2, size: 2.4, speed: 0.6, swirl: 0.6, parallax: 0.5, links: false } };
  var PASSIVE = { passive: true };

  function read(el, o) {
    var ds = el.dataset, name = o.preset || ds.fxStarPreset || ds.fxPreset, p = PRESETS[name] || {}, out = { fly: name === 'fireflies' }, k, v, n;
    for (k in BASE) {
      v = o[k]; n = k[0].toUpperCase() + k.slice(1);
      if (v == null) v = ds['fxStar' + n]; // data-fx-star-colors wins over data-fx-colors
      if (v == null) v = ds['fx' + n];
      if (v == null) v = p[k];
      if (v == null) v = BASE[k];
      out[k] = typeof BASE[k] === 'number' ? +v || 0 : typeof BASE[k] === 'boolean' ? !/^(false|0|off|no)$/.test(v) : '' + v;
    }
    return out;
  }

  // One soft glow per colour, drawn once; frames only blit it.
  function sprite(col) {
    var c = d.createElement('canvas'), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    c.width = c.height = 64;
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,.7)');
    g.addColorStop(0.5, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 64, 64);
    x.globalCompositeOperation = 'lighter';
    g = x.createRadialGradient(32, 32, 0, 32, 32, 9);
    g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  }

  function init(el, o) {
    if (!el) return null;
    if (el.__kbStar) el.__kbStar.destroy();
    o = o || {};
    var opt = read(el, o), cv = d.createElement('canvas'), ctx = cv.getContext('2d'),
      mq = w.matchMedia('(prefers-reduced-motion: reduce)'), still = mq.matches,
      cols = opt.colors.split(',').map(function (s) { return s.trim(); }), spr = cols.map(sprite),
      bd = opt.band.split(','), b0 = +bd[0] || 0, b1 = +bd[1] || 1,
      W = 0, H = 0, dpr = 1, stars = [], rip = [], near = [], t = 0, last = 0, raf = 0, seen = true,
      ptr = { cx: 0, cy: 0, on: false, x: 0, y: 0, e: 0 }, parX = 0, parY = 0, lastRip = 0, touch = null,
      posWas = el.style.position, inst;

    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:' + opt.z;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.insertBefore(cv, el.firstChild);

    function star() {
      var z = rnd() < 0.5 ? 0.4 : rnd() < 0.6 ? 0.7 : 1; // three depth layers
      return { z: z, hx: rnd() * W, hy: (b0 + rnd() * (b1 - b0)) * H, ox: 0, oy: 0, vx: 0, vy: 0,
        r: (opt.fly ? (3 + rnd() * 2) * (0.6 + 0.4 * z) : (2.3 + rnd() * rnd() * 8) * z) * opt.size,
        c: (rnd() * spr.length) | 0, ph: rnd() * TAU, tw: 0.6 + rnd() * 1.5, k: 0.5 + rnd() * 1.8,
        a: opt.fly ? rnd() * TAU : Math.PI + rnd() * 0.5 - 0.25, sp: opt.fly ? 8 + rnd() * 14 : (3 + rnd() * 5) * z,
        al: 0.45 + 0.55 * rnd() };
    }

    function size(w2, h2) {
      if (!w2 || !h2) return;
      var i, n;
      if (W) for (i = 0; i < stars.length; i++) { stars[i].hx *= w2 / W; stars[i].hy *= h2 / H; }
      W = w2; H = h2; dpr = Math.min(Math.sqrt(1600000 / (W * H)), w.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      n = Math.max(6, Math.round(Math.min(W < 600 ? 80 : W < 1100 ? 150 : 240, W * H * (b1 - b0) / 3000 * opt.density)));
      while (stars.length < n) stars.push(star());
      stars.length = n;
      draw(0); play();
    }

    function draw(dt) {
      t += dt;
      var R = Math.min(opt.radius, Math.min(W, H) * 0.6), I = opt.intensity, m = 24, y0 = b0 * H, y1 = b1 * H,
        fw = 0.2 * (y1 - y0), goal = 0, k = 1 - Math.exp(-dt * 9), i, j, s, r, x, y, f, ax, ay, dx, dy, q, g, a, tx, ty;

      if (ptr.on) {
        r = cv.getBoundingClientRect(); tx = ptr.cx - r.left; ty = ptr.cy - r.top;
        if (tx > -R && tx < W + R && ty > -R && ty < H + R) {
          goal = 1;
          if (ptr.e < 0.02) { ptr.x = tx; ptr.y = ty; }
          ptr.x += (tx - ptr.x) * k; ptr.y += (ty - ptr.y) * k;
        }
      }
      ptr.e += (goal - ptr.e) * (1 - Math.exp(-dt * 3.5));
      parX += ((ptr.x / W - 0.5) * 28 * opt.parallax * ptr.e - parX) * k;
      parY += ((ptr.y / H - 0.5) * 18 * opt.parallax * ptr.e - parY) * k;
      for (i = rip.length; i--;) if ((rip[i].t += dt) > 1.5) rip.splice(i, 1);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      near.length = 0;
      if (ptr.e > 0.01 && I) { // soft light where the pointer is
        ctx.globalAlpha = 0.11 * ptr.e * opt.opacity; ctx.drawImage(spr[1 % spr.length], ptr.x - R * 0.6, ptr.y - R * 0.6, R * 1.2, R * 1.2);
      }

      for (i = 0; i < stars.length; i++) {
        s = stars[i];
        a = opt.fly ? s.a + Math.sin(t * s.tw * 0.5 + s.ph) * 1.7 : s.a; q = s.sp * opt.speed * dt;
        s.hx += Math.cos(a) * q; s.hy += Math.sin(a) * q;
        if (s.hx < -m) s.hx = W + m; else if (s.hx > W + m) s.hx = -m;
        if (s.hy < y0 - m) s.hy = y1 + m; else if (s.hy > y1 + m) s.hy = y0 - m;

        x = s.hx + s.ox - parX * s.z; y = s.hy + s.oy - parY * s.z; f = 0;
        ax = -6 * s.ox; ay = -6 * s.oy; // spring back home
        if (ptr.e > 0.01 && I) {
          dx = ptr.x - x; dy = ptr.y - y; q = dx * dx + dy * dy;
          if (q < R * R) {
            q = Math.sqrt(q) + 0.01; f = 1 - q / R; f *= f * ptr.e; dx /= q; dy /= q;
            g = f * I * (0.5 + 0.5 * s.z); r = R * 0.22 * s.k; // r: this star's own orbit radius
            a = 1000 * g * (q > r ? 1 : 2 * q / r - 1); g *= 520 * opt.swirl;
            ax = ax * (1 - 0.8 * f) + dx * a - dy * g; ay = ay * (1 - 0.8 * f) + dy * a + dx * g;
          }
        }
        for (j = 0; j < rip.length; j++) { // ripple front pushes outward
          r = rip[j]; dx = x - r.x; dy = y - r.y; q = Math.sqrt(dx * dx + dy * dy) + 0.01;
          g = 1 - Math.abs(q - r.t * 480) / 70;
          if (g > 0) { g *= 2600 * (1 - r.t / 1.5); ax += dx / q * g; ay += dy / q * g; }
        }
        s.vx += (ax - 3 * s.vx) * dt; s.vy += (ay - 3 * s.vy) * dt;
        s.ox += s.vx * dt; s.oy += s.vy * dt;
        x = s.hx + s.ox - parX * s.z; y = s.hy + s.oy - parY * s.z;

        g = 0.5 + 0.5 * Math.sin(t * s.tw + s.ph);
        a = s.al * opt.opacity * (opt.fly ? 0.12 + 0.88 * g * g : 1 - 0.75 * opt.twinkle * g) * (1 + 1.3 * f);
        a *= Math.max(0, Math.min(1, b0 > 0 ? (s.hy - y0) / fw : 1, b1 < 1 ? (y1 - s.hy) / fw : 1));
        if (a < 0.01) continue;
        r = s.r * (1 + 0.6 * f);
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.drawImage(spr[s.c], x - r, y - r, r * 2, r * 2);
        if (opt.links && f > 0.07 && near.length < 36) near.push(x, y, f);
      }

      if (near.length > 3) { // constellation lines among the stars the pointer holds
        q = R * 0.3; ctx.strokeStyle = cols[1] || cols[0]; ctx.lineWidth = 0.7;
        for (i = 0; i < near.length; i += 3) for (j = i + 3; j < near.length; j += 3) {
          dx = near[i] - near[j]; dy = near[i + 1] - near[j + 1]; g = dx * dx + dy * dy;
          if (g < q * q) {
            ctx.globalAlpha = Math.min(0.45, (1 - Math.sqrt(g) / q) * Math.min(near[i + 2], near[j + 2]) * 2.5);
            ctx.beginPath(); ctx.moveTo(near[i], near[i + 1]); ctx.lineTo(near[j], near[j + 1]); ctx.stroke();
          }
        }
      }
      ctx.strokeStyle = cols[0]; ctx.lineWidth = 1.2;
      for (j = 0; j < rip.length; j++) { // faint expanding ring
        r = rip[j]; g = 1 - r.t / 1.5; ctx.globalAlpha = 0.22 * g * g * opt.opacity;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.t * 480 + 1, 0, TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function tick(now) {
      // Decorative backgrounds need only 30 updates per second.
      if (now - last < 32) { raf = seen && !still && !d.hidden ? requestAnimationFrame(tick) : 0; return; }
      raf = 0;
      draw(Math.max(0, Math.min((now - last) / 1000, 0.066))); last = now;
      play();
    }
    function play() { if (!raf && !still && seen && !d.hidden && W) raf = requestAnimationFrame(tick); }

    function ripple(cx, cy) {
      var r = cv.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, now = performance.now();
      if (!opt.ripple || still || x < 0 || y < 0 || x > W || y > H || now - lastRip < 400) return; // at most 2.5 per second
      lastRip = now; if (rip.length > 2) rip.shift();
      rip.push({ x: x, y: y, t: 0 });
    }

    // Mouse / pen use pointer events. Touch uses touch events, because the
    // browser cancels touch pointer events as soon as the page scrolls.
    function onMove(e) { if (e.pointerType !== 'touch') { ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.on = true; } }
    function onDown(e) { if (e.pointerType !== 'touch') ripple(e.clientX, e.clientY); }
    function onOut(e) { if (!e || e.pointerType !== 'touch') ptr.on = false; }
    function onTouch(e) {
      var p = e.touches[0];
      if (p) {
        ptr.cx = p.clientX; ptr.cy = p.clientY; ptr.on = true;
        if (e.type === 'touchstart') touch = { x: p.clientX, y: p.clientY, t: e.timeStamp };
        return;
      }
      ptr.on = false;
      if (touch && e.type === 'touchend' && e.timeStamp - touch.t < 350 && Math.abs(ptr.cx - touch.x) + Math.abs(ptr.cy - touch.y) < 14) ripple(ptr.cx, ptr.cy);
      touch = null;
    }
    function onMq() { init(el, o); }

    var ro = new ResizeObserver(function (es) { var c = es[es.length - 1].contentRect; size(c.width, c.height); }),
      io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; play(); }),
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
    ro.observe(cv); io.observe(cv);

    inst = el.__kbStar = { el: el, canvas: cv, ripple: ripple, destroy: function () {
      cancelAnimationFrame(raf); raf = -1; ro.disconnect(); io.disconnect();
      evs.forEach(function (v) { v[0].removeEventListener(v[1], v[2], PASSIVE); });
      if (mq.removeEventListener) mq.removeEventListener('change', onMq);
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      el.style.position = posWas; delete el.__kbStar;
      live.splice(live.indexOf(inst), 1);
    } };
    live.push(inst);
    return inst;
  }

  KB.starfield = {
    init: init,
    destroy: function (el) { live.slice().forEach(function (i) { if (!el || i.el === el) i.destroy(); }); },
    instances: live
  };
  function auto() { [].forEach.call(d.querySelectorAll('[data-fx~="starfield"]'), function (el) { if (!el.__kbStar) init(el); }); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', auto); else auto();
})(window, document);
