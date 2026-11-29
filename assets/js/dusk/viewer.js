/*! Kheema Bisht Inter College: Dusk, the photo viewer (viewer.js)
 * Load deferred after dusk/core.js on the gallery. It keeps the #lightbox that
 * main.js builds (open, close, step, keys, counter, caption) and only adds:
 *   ambient   the dark around the photo glows with the photo's own colours
 *             (one colour per quarter of the photo, sampled once per photo,
 *             set as --amb-1..4 with their fall-off stops --ambm-1..4)
 *   swipe     sideways past 48 px or a flick: the existing next/previous button
 *   pull      downward: the photo follows the finger and shrinks to 0.9, the
 *             dark fades; past 90 px or a flick: the existing close button
 *             (both work from anywhere in the viewer, not only on the photo)
 *   loupe     double tap / double click 2.5x at that point, pinch 1x..4x, drag
 *             to pan when zoomed, keys + - 0
 *   ahead     the next and previous originals are decoded while the viewer is open
 * The viewer always shows the original file. Reduced motion: no glide, no
 * spring; gestures still work (they are the visitor's own movement).
 */
(function (w, d) {
  'use strict';
  var lb = d.getElementById('lightbox');
  if (!lb) return;
  var img = lb.querySelector('.lightbox-img'), fig = lb.querySelector('.lightbox-figure'),
    bNext = lb.querySelector('.lightbox-next'), bPrev = lb.querySelector('.lightbox-prev'), bClose = lb.querySelector('.lightbox-close'),
    root = d.getElementById('gallery-root'),
    KB = w.KB || { gate: { motion: true } },
    motion = KB.gate.motion, raf = w.requestAnimationFrame.bind(w);
  if (!img || !fig) return;
  lb.classList.add('kb-viewer');

  function isOpen() { return lb.classList.contains('open'); }
  function src() { return img.getAttribute('src') || ''; }

  /* ---------- ambient glow from the photo's own colours ---------- */
  var cv = d.createElement('canvas'), cx, NEUTRAL = 'rgba(24,20,20,0.92)', fam = [0, 0, 0, 0], ambT = 0;
  cv.width = 12; cv.height = 8;
  try { cx = cv.getContext('2d', { willReadFrequently: true }); } catch (e) { cx = null; }
  function hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn, h = 0, sa = 0;
    if (dl > 0.0001) {
      sa = dl / (1 - Math.abs(2 * l - 1) || 1);
      h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, sa, l];
  }
  function rgb(h, sa, l) {
    var c = (1 - Math.abs(2 * l - 1)) * sa, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2,
      t = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return [Math.round((t[0] + m) * 255), Math.round((t[1] + m) * 255), Math.round((t[2] + m) * 255)];
  }
  /* one glow from one sampled colour: [corner colour, fall-off stop, family].
     The colour is lifted (saturation x1.4, lightness 32% to 56%) so it reads over the night.
     The dusk stays navy, so nothing may mix to purple, plum or lilac on its way into the dark:
       a violet goes to its blue, a pink or magenta to a warm red, a pure red leans to vermilion;
       a plain grey becomes a pale warm neutral (grey over navy reads lilac), a blue-grey stays blue;
       a warm glow ('w') falls off through a neutral dark stop, because red light laid straight
       over navy turns plum as it thins out; a cool one ('c') simply fades. */
  function tone(r, g, b) {
    var c = hsl(r, g, b), h = c[0], sa = Math.min(1, c[1] * 1.4), l = Math.max(0.32, Math.min(0.56, c[2])), warm, o;
    if (sa < 0.2 && h >= 150 && h < 244) sa = Math.max(sa, 0.24);
    else if (sa < 0.2) { h = 50; sa = Math.max(sa, 0.16); }
    else if (h >= 244 && h < 300) h = 236;
    else if (h >= 300 || h < 10) h = 10;
    warm = h < 48;
    if (h < 22 && sa < 0.5) h = 22;
    o = rgb(h, sa, l).join(',');
    return warm ? ['rgba(' + o + ',0.66)', NEUTRAL, 'w'] : ['rgba(' + o + ',0.5)', 'rgba(' + o + ',0.2)', 'c'];
  }
  function put(k, a, m) {
    lb.style.setProperty('--amb-' + (k + 1), a);
    lb.style.setProperty('--ambm-' + (k + 1), m);
  }
  function ambient() {
    if (!cx || !src()) return;
    var px, q = [[0, 0], [6, 0], [0, 4], [6, 4]], v = [], k, wait = false;
    try { cx.drawImage(img, 0, 0, 12, 8); px = cx.getImageData(0, 0, 12, 8).data; } catch (e) { return; }
    for (k = 0; k < 4; k++) {
      /* the quarter's mean, weighted toward its coloured cells (a plain mean of a blazer and a wall is grey) */
      var r = 0, g = 0, b = 0, n = 0, x, y, o, mx, wt;
      for (y = q[k][1]; y < q[k][1] + 4; y++) for (x = q[k][0]; x < q[k][0] + 6; x++) {
        o = (y * 12 + x) * 4;
        mx = Math.max(px[o], px[o + 1], px[o + 2]);
        wt = 0.12 + (mx ? (mx - Math.min(px[o], px[o + 1], px[o + 2])) / mx : 0);
        r += px[o] * wt; g += px[o + 1] * wt; b += px[o + 2] * wt; n += wt;
      }
      v.push(tone(r / n, g / n, b / n));
    }
    clearTimeout(ambT);
    /* a corner changes straight to its new colour when the two are of one family. A warm glow
       that follows the bare night or a cool glow (and a cool one after a warm one) first settles
       to the neutral dark, then comes up: a straight fade between them would pass through purple. */
    for (k = 0; k < 4; k++) {
      if (!motion || fam[k] === 'n' || fam[k] === v[k][2] || (!fam[k] && v[k][2] === 'c')) { put(k, v[k][0], v[k][1]); fam[k] = v[k][2]; }
      else { put(k, NEUTRAL, NEUTRAL); fam[k] = 'n'; wait = true; }
    }
    if (wait) ambT = setTimeout(function () {
      for (var i = 0; i < 4; i++) if (fam[i] === 'n') { put(i, v[i][0], v[i][1]); fam[i] = v[i][2]; }
    }, 240);
  }
  function dark() {
    clearTimeout(ambT);
    for (var k = 1; k < 5; k++) { lb.style.removeProperty('--amb-' + k); lb.style.removeProperty('--ambm-' + k); }
    fam = [0, 0, 0, 0];
  }

  /* ---------- the next and previous originals, ready before the swipe ---------- */
  var ready = {};
  function full(t) { return (t.currentSrc || t.getAttribute('src') || '').replace(/-thumb(\.\w+)$/, '$1'); }
  function ahead() {
    if (!root || !isOpen()) return;
    var thumbs = root.querySelectorAll('.gallery-photo-btn img'), here = src().split(/[?#]/)[0], i, n = thumbs.length;
    for (i = 0; i < n; i++) if (full(thumbs[i]).split(/[?#]/)[0] === here || new URL(full(thumbs[i]), d.baseURI).pathname === new URL(here, d.baseURI).pathname) break;
    if (i >= n) return;
    [thumbs[(i + 1) % n], thumbs[(i - 1 + n) % n]].forEach(function (t) {
      var u = full(t), im;
      if (!u || ready[u]) return;
      ready[u] = 1;
      im = new Image();
      im.src = u;
      if (im.decode) im.decode().then(null, function () {});
    });
  }

  /* ---------- zoom state: one transform on the original photo ---------- */
  var Z = { s: 1, x: 0, y: 0 }, MAX = 4;
  function apply() {
    img.style.transform = Z.s === 1 && !Z.x && !Z.y ? '' : 'translate(' + Z.x.toFixed(1) + 'px,' + Z.y.toFixed(1) + 'px) scale(' + Z.s.toFixed(3) + ')';
    var z = Z.s > 1.01;
    if (z !== lb.classList.contains('is-zoomed')) lb.classList.toggle('is-zoomed', z);
  }
  function clamp() {
    var wd = img.offsetWidth, ht = img.offsetHeight, mx = wd * (Z.s - 1) / 2, my = ht * (Z.s - 1) / 2;
    Z.x = Math.max(-mx, Math.min(mx, Z.x));
    Z.y = Math.max(-my, Math.min(my, Z.y));
  }
  /* zoom to s keeping the screen point (px, py) under the finger */
  function zoomAt(s, px, py, glide) {
    var r = img.getBoundingClientRect(), cxp = r.left + r.width / 2 - Z.x, cyp = r.top + r.height / 2 - Z.y,
      ax = px - cxp, ay = py - cyp, k;
    s = Math.max(1, Math.min(MAX, s));
    k = s / Z.s;
    Z.x = ax - (ax - Z.x) * k; Z.y = ay - (ay - Z.y) * k; Z.s = s;
    if (s === 1) Z.x = Z.y = 0;
    clamp();
    settle(glide);
    apply();
  }
  function settle(on) {
    if (!motion || !on) { lb.classList.remove('is-settling'); return; }
    lb.classList.add('is-settling');
    clearTimeout(settle.t);
    settle.t = setTimeout(function () { lb.classList.remove('is-settling'); }, 240);
  }
  function reset() {
    Z.s = 1; Z.x = Z.y = 0;
    img.style.transform = ''; img.style.opacity = '';
    lb.style.removeProperty('--kb-drag');
    each2(['is-zoomed', 'is-panning', 'is-settling'], function (c) { if (lb.classList.contains(c)) lb.classList.remove(c); });
  }
  function each2(a, f) { for (var i = 0; i < a.length; i++) f(a[i]); }
  function centre() { var r = img.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  /* ---------- gestures: anywhere in the open viewer except its three buttons ---------- */
  var P = {}, n = 0, g = null, lastTap = 0, tapX = 0, tapY = 0, downX = 0, downY = 0, lastType = '', hush = -1e9;
  function pts() { var a = []; for (var k in P) a.push(P[k]); return a; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function onButton(t) { return !!(t && t.closest && t.closest('.lightbox-close, .lightbox-prev, .lightbox-next')); }
  function hold(id) { try { fig.setPointerCapture(id); } catch (x) {} }

  lb.addEventListener('pointerdown', function (e) {
    lastType = e.pointerType;
    if (!isOpen() || (e.pointerType === 'mouse' && e.button) || onButton(e.target)) return;
    var inFig = fig.contains(e.target);
    if (!P[e.pointerId]) n++;
    P[e.pointerId] = { x: e.clientX, y: e.clientY };
    /* on the photo the figure holds the pointer from the start; on the dark around it only once the
       finger really moves, so a plain tap there still reaches main.js and closes the viewer */
    if (inFig) hold(e.pointerId);
    var a = pts();
    if (n === 2) {
      g = { mode: 'pinch', d0: dist(a[0], a[1]) || 1, s0: Z.s };
      for (var k in P) hold(+k);
    } else if (n === 1) {
      downX = e.clientX; downY = e.clientY;
      g = { mode: Z.s > 1.01 ? 'pan' : 'wait', x0: e.clientX, y0: e.clientY, t0: e.timeStamp, zx: Z.x, zy: Z.y, dx: 0, dy: 0, moved: false, fig: inFig, tr: [[e.timeStamp, e.clientX, e.clientY]] };
      if (g.mode === 'pan') lb.classList.add('is-panning');
    }
    lb.classList.remove('is-settling');
  });

  lb.addEventListener('pointermove', function (e) {
    if (!g || !P[e.pointerId]) return;
    P[e.pointerId] = { x: e.clientX, y: e.clientY };
    var a = pts();
    if (g.mode === 'pinch' && a.length > 1) {
      var mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2;
      zoomAt(g.s0 * dist(a[0], a[1]) / g.d0, mx, my, false);
      return;
    }
    var dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    g.dx = dx; g.dy = dy;
    /* the trail of the last 100 ms: the speed of a flick is its last stretch, not the whole gesture */
    if (g.tr) { g.tr.push([e.timeStamp, e.clientX, e.clientY]); while (g.tr.length > 2 && e.timeStamp - g.tr[1][0] > 100) g.tr.shift(); }
    if (!g.moved && Math.abs(dx) + Math.abs(dy) > 6) { g.moved = true; hold(e.pointerId); }
    if (g.mode === 'pan') { Z.x = g.zx + dx; Z.y = g.zy + dy; clamp(); apply(); return; }
    if (g.mode === 'wait' && g.moved) g.mode = Math.abs(dx) > Math.abs(dy) ? 'x' : dy > 0 ? 'y' : 'none';
    if (g.mode === 'x') {
      img.style.transform = 'translate(' + dx.toFixed(1) + 'px,0)';
      img.style.opacity = String(Math.max(0.4, 1 - Math.abs(dx) / 600));
    } else if (g.mode === 'y') {
      var yy = Math.max(0, dy), s = 1 - 0.1 * Math.min(1, yy / 220);
      img.style.transform = 'translate(' + (dx * 0.3).toFixed(1) + 'px,' + yy.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
      lb.style.setProperty('--kb-drag', String(Math.min(1, yy / 320).toFixed(3)));
    }
  });

  function end(e) {
    if (!P[e.pointerId]) return;
    delete P[e.pointerId]; n = Math.max(0, n - 1);
    if (!g) return;
    var mode = g.mode;
    if (mode === 'pinch') {
      if (n === 1) { var a = pts()[0]; g = { mode: 'pan', x0: a.x, y0: a.y, t0: e.timeStamp, zx: Z.x, zy: Z.y, dx: 0, dy: 0, moved: true, fig: true }; }
      else g = null;
      hush = e.timeStamp;
      if (Z.s < 1.05) { zoomAt(1, 0, 0, true); }
      return;
    }
    if (n) return;
    var still = !g.moved, inFig = g.fig, t = g.tr && g.tr[0], dt = t ? Math.max(1, e.timeStamp - t[0]) : 1,
      vx = t ? (e.clientX - t[1]) / dt : 0, vy = t ? (e.clientY - t[2]) / dt : 0;
    g = null;
    lb.classList.remove('is-panning');
    /* a drag that ends on the dark must not count as the click that closes the viewer */
    if (!still) hush = e.timeStamp;
    if (e.type === 'pointercancel') { spring(); return; }
    var mx = e.clientX - downX, my = e.clientY - downY;
    if (mode === 'x' && (Math.abs(mx) > 48 || (Math.abs(vx) > 0.4 && Math.abs(mx) > 16))) return step(mx < 0 ? 1 : -1);
    if (mode === 'y' && (my > 90 || (vy > 0.45 && my > 24))) return away();
    if (mode === 'x' || mode === 'y') return spring();
    /* a tap on the photo: two taps close together = loupe (mouse uses dblclick) */
    if (inFig && (mode === 'wait' || (mode === 'pan' && still)) && e.pointerType !== 'mouse') {
      if (e.timeStamp - lastTap < 300 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 30) { lastTap = 0; loupe(e.clientX, e.clientY); }
      else { lastTap = e.timeStamp; tapX = e.clientX; tapY = e.clientY; }
    }
  }
  lb.addEventListener('pointerup', end);
  lb.addEventListener('pointercancel', end);
  w.addEventListener('click', function (e) {
    if (e.target === lb && e.timeStamp - hush < 80) e.stopPropagation();
  }, true);

  function spring() {
    settle(true);
    img.style.transform = ''; img.style.opacity = '';
    lb.style.setProperty('--kb-drag', '0');
    setTimeout(function () { lb.style.removeProperty('--kb-drag'); }, 240);
  }
  var pending = 0;
  /* dir 1 = next (the photo leaves to the left), -1 = previous */
  function step(dir) {
    var btn = dir > 0 ? bNext : bPrev;
    if (!btn) return spring();
    pending = dir;
    if (motion) {
      img.style.transition = 'transform 140ms ease-in, opacity 140ms ease-in';
      img.style.transform = 'translate(' + (-dir * 90) + 'px,0)';
      img.style.opacity = '0';
      setTimeout(function () {
        img.style.transition = '';
        btn.click();
        /* if the next photo never loads, bring the viewer back as it was */
        setTimeout(function () { if (pending) { pending = 0; reset(); } }, 2500);
      }, 130);
    } else { reset(); btn.click(); }
  }
  function away() {
    /* closing by a swipe commits: one short buzz on Android (the engine's, when it has one) */
    if (KB.buzz) KB.buzz();
    else if (navigator.vibrate && motion && /Android/i.test(navigator.userAgent || '')) try { navigator.vibrate(8); } catch (x) {}
    if (bClose) bClose.click();
  }
  function loupe(x, y) {
    if (Z.s > 1.01) zoomAt(1, x, y, true);
    else zoomAt(2.5, x, y, true);
  }
  /* mouse and pen: dblclick (touch has its own double tap above) */
  fig.addEventListener('dblclick', function (e) { if (lastType === 'touch') return; e.preventDefault(); loupe(e.clientX, e.clientY); });

  /* keys: + - 0 (main.js keeps Escape and the arrows) */
  d.addEventListener('keydown', function (e) {
    if (!isOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    var c = centre(), k = e.key;
    if (k === '+' || k === '=') zoomAt(Z.s * 1.5, c[0] + Z.x, c[1] + Z.y, true);
    else if (k === '-' || k === '_') zoomAt(Z.s / 1.5, c[0] + Z.x, c[1] + Z.y, true);
    else if (k === '0') zoomAt(1, c[0], c[1], true);
    else return;
    e.preventDefault();
  });

  /* each new photo: sample its colours, start fresh, glide in after a swipe */
  img.addEventListener('load', function () {
    if (!src() || !isOpen()) return;
    var from = pending;
    pending = 0;
    reset();
    ambient();
    ahead();
    if (from && motion && img.animate) {
      img.animate([{ transform: 'translate(' + (from * 70) + 'px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 280, easing: 'cubic-bezier(.2,1,.2,1)' });
    }
  });
  img.addEventListener('error', function () { pending = 0; reset(); });
  /* closed: nothing to sample (main.js empties the src); start fresh */
  var wasOpen = isOpen();
  if (w.MutationObserver) new MutationObserver(function () {
    var o = isOpen();
    if (o === wasOpen) return; /* only the open / closed change (our own classes also live here) */
    wasOpen = o;
    if (!o) { reset(); dark(); pending = 0; g = null; P = {}; n = 0; }
    else raf(ahead);
  }).observe(lb, { attributes: true, attributeFilter: ['class'] });
})(window, document);
