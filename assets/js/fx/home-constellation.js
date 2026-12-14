/*! KBFX constellation: clear constellations that draw themselves in the sky
 *  band of a hero, one after another, and answer the pointer.
 *
 * USAGE (purely decorative, adds no text):
 *   <section class="hero" data-fx="constellation" data-fx-band="0,0.45"> ... </section>
 *   <script src="assets/js/fx/constellation.js" defer></script>
 * or, better, on an empty layer that covers the sky only:
 *   <i class="hero-sky" data-fx="constellation" data-fx-band="0,1" aria-hidden="true"></i>
 * The module puts one <canvas aria-hidden="true" style="pointer-events:none">
 * as the FIRST child of the host and listens on window (passive), so scrolling
 * and clicks on the content are never blocked. A static host gets
 * position:relative. Nothing is ever drawn outside the band (the canvas is
 * clipped to it) and everything fades out toward the band's bottom edge, so
 * no line or star reaches the buildings below the sky.
 * It can share a host with starfield.js (data-fx="starfield constellation");
 * then set data-fx-links="false" so only this module draws lines.
 *
 * WHAT HAPPENS
 *   sky stars     a few still, softly twinkling stars of its own
 *   the cycle     a constellation appears star by star, thin brass lines draw
 *                 themselves from star to star, it holds, then fades, while the
 *                 next one forms somewhere else in the sky. One is always there.
 *   the pointer   stars near the pointer join it and each other with lines
 *   click / tap   a new constellation forms from the stars around that point
 *
 * OPTIONS (data-fx-* on the host, or init(el, {same names})). If the host also
 * carries another effect with the same option name (starfield: colors, band,
 * density, radius, intensity, opacity, size, z), write data-fx-con-<name> for
 * this one; it wins.
 *   band       "top,bottom" as fractions of the host height   default "0,0.45"
 *   colors     "star,line,glow"                default "#ffffff,#ebcb8a,#d2a24c"
 *   shapes     comma list from: book, lotus, ridge, dipper, kite, crown, swan, lyre
 *              default all. book and lotus are the quiet nod to the school.
 *   count      how many at once                default "auto" (2, phones 1)
 *   draw       seconds to draw one             default 2.6
 *   hold       seconds it stays                default 6
 *   fade       seconds to fade                 default 2.2
 *   gap        pause before the next starts    default 1.4
 *   size       size of the shapes (1 = default)
 *   line       line width in px                default 1.2
 *   density    sky stars (1 = default, 0 = none)
 *   twinkle    0..1                            default 1
 *   intensity  pointer lines                   0 = none
 *   radius     reach of the pointer in px      default 190
 *   avoid      CSS selector (whole document) of things the shapes should keep
 *              clear of, e.g. "#hero-title, .hero .badge". For plain text the real
 *              extent of every line is measured. A preference: a shape may still
 *              pass behind text when the sky has no room.
 *   click      "false" = no constellation on click / tap
 *   opacity    0..1 overall                    default 1
 *   seed       number: same seed, same sky stars   default 11
 *   z          z-index of the canvas           default 0
 *
 * API: KBFX.constellation.init(el, opts) -> { el, canvas, next(shape), form(clientX, clientY), destroy() }
 *        next("book") starts the named (or the next) shape now; form() = the click
 *      KBFX.constellation.destroy(el)   (no argument = all)
 * prefers-reduced-motion: the sky stars and ONE still, softly drawn constellation; no listeners.
 * The loop stops while the tab is hidden or the host is off screen. DPR is capped at 2.
 */
(function (w, d) {
  'use strict';
  var KB = (w.KBFX = w.KBFX || {}), live = [], TAU = Math.PI * 2, rnd = Math.random, PASSIVE = { passive: true };
  var BASE = { band: '0,0.45', colors: '#ffffff,#ebcb8a,#d2a24c', shapes: '', count: 'auto', draw: 2.6, hold: 6, fade: 2.2, gap: 1.4,
    size: 1, line: 1.2, density: 1, twinkle: 1, intensity: 1, radius: 190, avoid: '', click: true, opacity: 1, seed: 11, z: 0 };
  var OFF = /^(false|0|off|no|none)$/;

  // Shapes in a box of about -1..1. p = stars, e = lines in drawing order (each
  // line starts at a star that is already lit), w = width / height, r = most turn (rad).
  var SHAPES = {
    book: { w: 1.3, r: 0.07, p: [[0, -0.2], [-1, -0.5], [-1, 0.36], [0, 0.66], [1, 0.36], [1, -0.5]], e: [[0, 3], [0, 1], [1, 2], [2, 3], [0, 5], [5, 4], [4, 3]] },
    lotus: { w: 1.2, r: 0.07, p: [[0, 0.72], [0, -0.9], [-0.5, -0.46], [0.5, -0.46], [-1, 0.02], [1, 0.02]], e: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [4, 2], [2, 1], [1, 3], [3, 5]] },
    ridge: { w: 1.7, r: 0.12, p: [[-1, 0.4], [-0.62, -0.18], [-0.3, 0.2], [0.12, -0.62], [0.52, 0.06], [1, -0.16]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
    dipper: { w: 1.6, r: 0.4, p: [[-1, -0.34], [-0.6, -0.44], [-0.22, -0.2], [0.12, -0.04], [0.2, 0.48], [0.86, 0.52], [1, -0.02]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    kite: { w: 1, r: 0.35, p: [[0, -0.88], [0.5, -0.3], [0, 0.18], [-0.5, -0.3], [0.2, 0.56], [0.04, 0.92]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5]] },
    crown: { w: 1.6, r: 0.3, p: [[-1, -0.3], [-0.52, 0.36], [0, -0.16], [0.5, 0.4], [1, -0.34]], e: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    swan: { w: 1.25, r: 0.5, p: [[0, -0.9], [0, -0.2], [0, 0.36], [0, 0.92], [-0.5, -0.3], [-0.98, -0.5], [0.5, -0.26], [0.98, -0.4]], e: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6], [6, 7]] },
    lyre: { w: 1, r: 0.3, p: [[0, -0.9], [-0.42, -0.2], [0.42, -0.2], [-0.3, 0.62], [0.36, 0.56], [0.1, 0.95]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]] }
  };

  function read(el, o) {
    var ds = el.dataset, out = {}, k, v, n;
    for (k in BASE) {
      v = o[k]; n = k[0].toUpperCase() + k.slice(1);
      if (v == null) v = ds['fxCon' + n]; // data-fx-con-band wins over data-fx-band
      if (v == null) v = ds['fx' + n];
      if (v == null) v = BASE[k];
      out[k] = typeof BASE[k] === 'number' ? (isNaN(+v) ? BASE[k] : +v) : typeof BASE[k] === 'boolean' ? !OFF.test(v) : ('' + v).trim();
    }
    return out;
  }
  function prng(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  function sprite(col) {
    var c = d.createElement('canvas'), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    c.width = c.height = 64;
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.7)');
    g.addColorStop(0.48, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 64, 64);
    x.globalCompositeOperation = 'lighter';
    g = x.createRadialGradient(32, 32, 0, 32, 32, 8);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  }

  function init(el, o) {
    if (!el) return null;
    if (el.__kbCon) el.__kbCon.destroy();
    o = o || {};
    var opt = read(el, o), cv = d.createElement('canvas'), ctx = cv.getContext('2d'),
      mq = w.matchMedia('(prefers-reduced-motion: reduce)'), still = mq.matches,
      cols = opt.colors.split(',').map(function (s) { return s.trim(); }),
      cStar = cols[0] || '#ffffff', cLine = cols[1] || cStar, cGlow = cols[2] || cLine,
      sprS = sprite(cStar), sprL = sprite(cLine), sprG = sprite(cGlow),
      bd = opt.band.split(','), b0 = +bd[0] || 0, b1 = +bd[1] || 1,
      names = (opt.shapes ? opt.shapes.split(',') : Object.keys(SHAPES)).map(function (s) { return s.trim(); }).filter(function (s) { return SHAPES[s]; }),
      W = 0, H = 0, y0 = 0, y1 = 0, yb = 0, dpr = 1, sky = [], cons = [], bag = [], hist = [], rects = [], near = [],
      t = 0, last = 0, raf = 0, seen = true, nextAt = 0.5, made = 0, look = 9, lastForm = -9,
      ptr = { cx: 0, cy: 0, on: false, x: 0, y: 0, e: 0 }, touch = null, posWas = el.style.position, inst;
    if (!names.length) names = Object.keys(SHAPES);

    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:' + opt.z;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.insertBefore(cv, el.firstChild);

    var hero = el.matches('.home .hero-sky'), leftWing = el.classList.contains('hero-con-sky');
    // The two sky hosts are constrained to separate pockets above the roof.
    // Turn the shapes over one at a time, without random cross-links.
    var leftSeries=['dipper','book','crown','ridge','kite','swan'];
    var rightSeries=['kite','swan','ridge','dipper','book','crown'];
    var cycle=0;
    function firstShape(){return leftWing && w.innerWidth>=960?'dipper':'kite'}
    function maxCount() { if (hero) return 1; var n = parseInt(opt.count, 10); n = n > 0 ? n : W < 700 ? 1 : 2; return W < 700 ? Math.min(n, 1) : n; }  /* phones: one at a time (owner, 3 Dec) */
    // light left at height y: 1 in the sky, 0 at the bottom edge of the band (and at a top edge below 0)
    function fy(y) { var f = 0.24 * (y1 - y0); return clamp(Math.min((y1 - y) / f, b0 > 0 ? (y - y0) / (f * 0.5) : 1)); }

    function makeSky() {
      var R = prng(opt.seed * 104729 + 7), n = Math.round(Math.min(W < 700 ? 34 : 90, W * (y1 - y0) / 5200 * opt.density)),
        dm = Math.sqrt(W * (y1 - y0) / Math.max(1, n)) * 0.62, i, j, k, x, y, ok;
      sky = [];
      for (i = 0; i < n; i++) {
        for (k = 0; k < 12; k++) { // keep them apart, so the sky looks even
          x = R() * W; y = y0 + R() * (y1 - y0) * 0.97; ok = true;
          for (j = 0; j < sky.length; j++) if (Math.abs(sky[j].x - x) < dm && Math.abs(sky[j].y - y) < dm) { ok = false; break; }
          if (ok) break;
        }
        sky.push({ x: x, y: y, r: 1.6 + 3.4 * R() * R(), a: 0.4 + 0.5 * R(), ph: R() * TAU, tw: 0.5 + 1.4 * R(), warm: R() < 0.3, f: 0 });
      }
    }

    function measure() {
      var b = cv.getBoundingClientRect();
      rects = [];
      if (!opt.avoid) return;
      try {
        [].forEach.call(d.querySelectorAll(opt.avoid), function (n) {
          var c = getComputedStyle(n), box = parseFloat(c.borderTopWidth) > 0 || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor), rs = [], tw, tn, rg;
          if (!box) { // plain text: the real extent of each line of text, not the block it sits in
            tw = d.createTreeWalker(n, 4, null); rg = d.createRange();
            while ((tn = tw.nextNode())) if (/\S/.test(tn.nodeValue)) { rg.selectNodeContents(tn); rs = rs.concat([].slice.call(rg.getClientRects())); }
          }
          if (!rs.length) rs = [].slice.call(n.getClientRects());
          rs.forEach(function (r) {
            if (r.width > 0 && r.bottom > b.top + y0 && r.top < b.top + y1) rects.push([r.left - b.left - 8, r.top - b.top - 4, r.right - b.left + 8, r.bottom - b.top + 4]);
          });
        });
      } catch (e) {}
    }
    function hit(x, y) { for (var i = 0; i < rects.length; i++) if (x > rects[i][0] && x < rects[i][2] && y > rects[i][1] && y < rects[i][3]) return 1; return 0; }

    // Turn stars + lines into a thing with a clock. Lines share the drawing time by length.
    function compose(pts, edges, cx, cy, S, click) {
      var total = 0, acc = 0, i, e, a, b, c = { pts: pts, edges: [], x: cx, y: cy, S: S, age: 0, click: !!click, out: 0,
        D: opt.draw * (click ? 0.75 : hero ? 1.37 : 1), Hd: opt.hold * (hero ? .72 : click ? 0.7 : 1), F: opt.fade * (hero ? 1.14 : 1) };
      for (i = 0; i < pts.length; i++) pts[i].at = i ? 9 : 0;
      for (i = 0; i < edges.length; i++) {
        a = pts[edges[i][0]]; b = pts[edges[i][1]];
        e = { a: a, b: b, len: Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)) + 12 };
        total += e.len; c.edges.push(e);
      }
      for (i = 0; i < c.edges.length; i++) {
        e = c.edges[i]; e.t0 = acc / total; acc += e.len; e.t1 = acc / total;
        e.a.at = Math.min(e.a.at, e.t0); e.b.at = Math.min(e.b.at, e.t1);
      }
      return c;
    }

    // Find a place: clear of the other constellations and, where it can be, of the text.
    // Fit by the true extents: never clip a star, even on a small laptop.
    function sideFigure(name) {
      var sh=SHAPES[name], xMin=Infinity, xMax=-Infinity, yMin=Infinity, yMax=-Infinity;
      var tilt=sh.r*(rnd()-.5)*.78, cs=Math.cos(tilt), sn=Math.sin(tilt);
      var pts=sh.p.map(function(p) {
        var x=p[0]*sh.w*cs-p[1]*sn, y=p[0]*sh.w*sn+p[1]*cs;
        xMin=Math.min(xMin,x); xMax=Math.max(xMax,x);
        yMin=Math.min(yMin,y); yMax=Math.max(yMax,y);
        return {x:x,y:y,ph:rnd()*TAU,m:.92+rnd()*.18};
      });
      var cx=W*.5, cy=H*(.41+.045*rnd());
      var scale=Math.min(W*(W<120 ? .74 : .67)/(xMax-xMin),H*.45/(yMax-yMin),H*.30);
      pts.forEach(function(p) {
        p.x=cx+(p.x-(xMin+xMax)*.5)*scale;
        p.y=cy+(p.y-(yMin+yMax)*.5)*scale;
      });
      made++;
      return compose(pts, sh.e, cx, cy, scale, false);
    }

    function place(name) {
      if (hero) return sideFigure(name);
      var sh = SHAPES[name], bh = yb - y0, S, S0 = Math.min(Math.max(30, Math.min(84, bh * 0.36)) * opt.size, (bh - 10) / 1.9, (W - 24) / (2 * sh.w)),
        hw, flip = name === 'book' || name === 'lotus' ? 1 : rnd() < 0.5 ? -1 : 1, best = null, k, i, j, cx, cy, th, co, si, pts, sc, n, x, y, o, q, gx;
      gx = (made * 0.618034 + 0.12) % 1; // walk across the sky by golden steps
      for (k = 0; k < 84; k++) { // the later tries are a little smaller, to fit a narrow piece of open sky
        S = S0 * (k < 44 ? 1 : 0.8); hw = S * sh.w;
        cx = hw + 12 + (W - 2 * hw - 24) * (k < 14 ? clamp(gx + (rnd() - 0.5) * 0.24) : rnd());
        cy = y0 + S * 0.95 + 5 + rnd() * Math.max(0, bh - 1.9 * S - 10);
        th = (rnd() * 2 - 1) * sh.r; co = Math.cos(th); si = Math.sin(th); pts = []; sc = 0; n = 0;
        for (i = 0; i < sh.p.length; i++) {
          x = (sh.p[i][0] + (rnd() - 0.5) * 0.1) * hw * flip; y = (sh.p[i][1] + (rnd() - 0.5) * 0.1) * S;
          pts.push({ x: cx + x * co - y * si, y: Math.min(yb - 2, Math.max(y0 + 4, cy + x * si + y * co)), m: 0.75 + 0.5 * rnd(), ph: rnd() * TAU });
        }
        for (i = 0; i < sh.e.length; i++) for (j = 0; j <= 4; j++) { // sample every line against the text
          x = pts[sh.e[i][0]]; y = pts[sh.e[i][1]]; n++;
          sc -= (j % 4 ? 300 : 600) * hit(x.x + (y.x - x.x) * j / 4, x.y + (y.y - x.y) * j / 4);
        }
        sc /= n;
        for (i = 0; i < cons.length; i++) { // keep off the others
          o = cons[i]; q = Math.sqrt((o.x - cx) * (o.x - cx) + (o.y - cy) * (o.y - cy));
          if (q < (o.S + S) * 1.6) sc -= 900 * (1 - q / ((o.S + S) * 1.6)) * (o.out ? 0.4 : 1);
        }
        for (i = 0; i < hist.length; i++) sc += Math.min(Math.abs(hist[i] - cx) / W, 0.3) * 40; // and off the last places
        sc -= Math.abs(cx / W - gx) * 30;
        if (!best || sc > best.sc) best = { sc: sc, pts: pts, cx: cx, cy: cy, S: S };
      }
      hist.push(best.cx); if (hist.length > 3) hist.shift();
      made++;
      return compose(best.pts, sh.e, best.cx, best.cy, best.S, false);
    }

    function next(name) {
      if (!W || yb - y0 < 40) return null;
      if(hero){
        if(cons.length)return null;
        var sequence=leftWing?leftSeries:rightSeries;
        if(!SHAPES[name])name=sequence[cycle%sequence.length];
        cycle=(sequence.indexOf(name)+1)%sequence.length;
      }
      if (!SHAPES[name]) {
        if (!bag.length) { // every shape once, in a new order; the book early in the first round
          bag = names.slice().sort(function () { return rnd() - 0.5; });
          if (!made && bag.indexOf('book') >= 0 && names.length > 2) { bag.splice(bag.indexOf('book'), 1); bag.splice(bag.length - 1, 0, 'book'); }
        }
        name = bag.pop();
      }

      var c = place(name); cons.push(c); nextAt = t + c.D + opt.gap; play();
      return c;
    }

    // Click / tap: join the sky stars around the point, shortest links first (Prim's tree).
    function form(cx, cy) {
      var b = cv.getBoundingClientRect(), x = cx - b.left, y = cy - b.top, reach = Math.max(70, Math.min(170, (yb - y0) * 0.8)),
        pts = [], edges = [], inT, i, j, bi, bj, bd2, q, s, n;
      if (still || !W || x < 0 || x > W || y < y0 || y > y1 - 0.1 * (y1 - y0) || t - lastForm < 0.5) return null;
      if (hero) {
        // A click dissolves the current shape before the next one appears.
        cons.forEach(function(c){ c.Hd=Math.max(0,c.age-c.D); c.F=1.2; });
        lastForm=t;
        return cons[0];
      }
      lastForm = t;
      s = sky.map(function (p) { return { p: p, q: (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) }; })
        .filter(function (v) { return v.q < reach * reach && v.p.y < yb; }).sort(function (a, c) { return a.q - c.q; }).slice(0, 6);
      for (i = 0; i < s.length; i++) pts.push({ x: s[i].p.x, y: s[i].p.y, m: 0.8 + 0.4 * rnd(), ph: rnd() * TAU });
      for (n = 0; pts.length < 5 && n < 40; n++) { // too few stars here: light a few new ones
        q = rnd() * TAU; j = reach * (0.3 + 0.6 * rnd());
        s = { x: Math.min(W - 6, Math.max(6, x + Math.cos(q) * j * 1.3)), y: Math.min(yb - 4, Math.max(y0 + 5, y + Math.sin(q) * j * 0.8)), m: 0.8 + 0.4 * rnd(), ph: rnd() * TAU };
        for (i = 0, bi = 1; i < pts.length; i++) if (Math.abs(pts[i].x - s.x) + Math.abs(pts[i].y - s.y) < 34) bi = 0;
        if (bi) pts.push(s);
      }
      if (pts.length < 3) return null;
      inT = [0];
      while (inT.length < pts.length) {
        bd2 = 1e9;
        for (i = 0; i < inT.length; i++) for (j = 0; j < pts.length; j++) if (inT.indexOf(j) < 0) {
          q = (pts[inT[i]].x - pts[j].x) * (pts[inT[i]].x - pts[j].x) + (pts[inT[i]].y - pts[j].y) * (pts[inT[i]].y - pts[j].y);
          if (q < bd2) { bd2 = q; bi = inT[i]; bj = j; }
        }
        edges.push([bi, bj]); inT.push(bj);
      }
      for (i = 0, n = 0; i < cons.length; i++) if (cons[i].click && !cons[i].out) { if (n++) break; cons[i].out = 1; cons[i].age = Math.max(cons[i].age, cons[i].D + cons[i].Hd); }
      s = compose(pts, edges, x, y, reach * 0.6, true); cons.push(s); play();
      return s;
    }

    function size(w2, h2) {
      if (!w2 || !h2) return;
      var fresh = !W || Math.abs(w2 - W) > 0.5 || Math.abs(h2 - H) > 0.5;
      W = w2; H = h2; dpr = Math.min(Math.sqrt(1600000 / (W * H)), w.devicePixelRatio || 1, 2);
      y0 = b0 * H; y1 = b1 * H; yb = y1 - 0.2 * (y1 - y0);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (fresh) { if (hero) cons = []; makeSky(); cons = cons.filter(function (c) { return c.pts.every(function (p) { return p.x < W && p.y < yb; }); }); }
      measure();
      if (hero && fresh && !still) {
        var first=next(firstShape());
        if(first)first.age=leftWing?first.D:0.25;
      }
      if (still) { // one still constellation, already drawn
        cons = []; made = 0;
        var c = next(hero ? firstShape() : names.indexOf('book') >= 0 ? 'book' : names[0]); if (c) c.age = c.D + 0.01;
      }
      draw(0); play();
    }

    function seg(ax, ay, bx, by, a, wd) {
      ctx.globalAlpha = a * 0.16; ctx.lineWidth = wd + 2.6; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); // soft glow
      ctx.globalAlpha = a; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }

    function draw(dt) {
      t += dt;
      var O = opt.opacity, I = opt.intensity * (hero ? 0.65 : 1), R = Math.min(opt.radius, W * 0.5), goal = 0, k = 1 - Math.exp(-dt * 9),
        i, j, c, e, p, s, a, f, g, q, r, x, y, tx, ty, dx, dy, al, pr, ux, uy, L, gp, lit, x2, y2;

      if (ptr.on && I) {
        r = cv.getBoundingClientRect(); tx = ptr.cx - r.left; ty = ptr.cy - r.top;
        if (tx > -20 && tx < W + 20 && ty > y0 - 20 && ty < y1 + 10) {
          goal = fy(Math.max(ty, y0));
          if (ptr.e < 0.02) { ptr.x = tx; ptr.y = ty; }
          ptr.x += (tx - ptr.x) * k; ptr.y += (ty - ptr.y) * k;
        }
      }
      ptr.e += (goal - ptr.e) * (1 - Math.exp(-dt * 4));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip(); // nothing below the band, ever
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = cLine;
      near.length = 0;

      for (i = 0; i < sky.length; i++) { // the module's own quiet stars
        s = sky[i]; f = 0;
        if (ptr.e > 0.01) {
          dx = ptr.x - s.x; dy = ptr.y - s.y; q = dx * dx + dy * dy;
          if (q < R * R) { f = 1 - Math.sqrt(q) / R; f *= f * ptr.e; }
        }
        s.f += (f - s.f) * k;
        g = 0.5 + 0.5 * Math.sin(t * s.tw + s.ph);
        a = s.a * O * (1 - 0.6 * opt.twinkle * g) * (1 + 2.2 * s.f) * fy(s.y);
        if (a < 0.01) continue;
        r = s.r * (1 + 0.7 * s.f);
        ctx.globalAlpha = a > 1 ? 1 : a; ctx.drawImage(s.warm ? sprL : sprS, s.x - r, s.y - r, r * 2, r * 2);
        if (!hero && s.f > 0.05 && near.length < 42) near.push(s.x, s.y, s.f);
      }

      for (i = cons.length; i--;) {
        c = cons[i]; c.age += dt;
        al = c.age < c.D + c.Hd ? 1 : 1 - ease((c.age - c.D - c.Hd) / c.F);
        if (c.age >= c.D + c.Hd) c.out = 1;
        if (al <= 0) { cons.splice(i, 1); continue; }
        if (still) al *= 0.7;
        pr = c.age / c.D; g = 0.9 + 0.1 * Math.sin(t * 0.9 + c.x); // a slow breath while it holds
        for (j = 0; j < c.edges.length; j++) {
          e = c.edges[j]; q = clamp((pr - e.t0) / (e.t1 - e.t0)); q = hero ? q * .65 + ease(q) * .35 : ease(q);
          if (q <= 0) continue;
          dx = e.b.x - e.a.x; dy = e.b.y - e.a.y; L = Math.sqrt(dx * dx + dy * dy) || 1; ux = dx / L; uy = dy / L;
          gp = Math.min(hero&&W<120?3.5:7, L * 0.2); // star-chart look: the line stops short of each star
          x = e.a.x + ux * gp; y = e.a.y + uy * gp; x2 = x + ux * (L - 2 * gp) * q; y2 = y + uy * (L - 2 * gp) * q;
          a = 0.82 * al * g * O * Math.min(fy(y), fy(y2));
          if (a > 0.004) seg(x, y, x2, y2, a, hero ? (W<120?1.0:1.08) : opt.line);
          if (q < 1 && !still) { // a spark at the tip of the growing line
            ctx.globalAlpha = Math.min(1, 0.95 * al * O * fy(y2) * (hero ? Math.sin(q*Math.PI) : 1)); ctx.drawImage(sprL, x2 - 5, y2 - 5, 10, 10);
          }
        }
        for (j = 0; j < c.pts.length; j++) {
          p = c.pts[j]; lit = clamp((pr - p.at) * c.D / (hero ? 0.72 : 0.45));
          if (lit <= 0) continue;
          f = fy(p.y); g = 0.82 + 0.18 * Math.sin(t * 1.7 + p.ph);
          r = (6.5 + 3.5 * p.m) * (1 + (hero ? 0.48 : 0.9) * Math.sin(Math.PI * lit) * (lit < 1 ? 1 : 0)) * (W < 700 ? 0.85 : 1); // a small pop as it lights
          if(hero && W<120) r*=.69;
          a = lit * al * O * f;
          ctx.globalAlpha = Math.min(1, a * 0.55 * g); ctx.drawImage(sprG, p.x - r * 1.5, p.y - r * 1.5, r * 3, r * 3);
          ctx.globalAlpha = Math.min(1, a * g); ctx.drawImage(sprS, p.x - r * 0.62, p.y - r * 0.62, r * 1.24, r * 1.24);
          ctx.globalAlpha = Math.min(1, a * 0.5 * g); ctx.fillStyle = cStar; q = r * 0.95; // fine cross of light
          ctx.fillRect(p.x - q, p.y - 0.3, q * 2, 0.6); ctx.fillRect(p.x - 0.3, p.y - q, 0.6, q * 2);
          if (!hero && ptr.e > 0.01 && near.length < 42) {
            dx = ptr.x - p.x; dy = ptr.y - p.y; q = Math.sqrt(dx * dx + dy * dy);
            if (q < R) { q = 1 - q / R; near.push(p.x, p.y, q * q * ptr.e * al); }
          }
        }
      }

      if (ptr.e > 0.01 && near.length) { // the pointer joins the stars around it
        q = R * 0.5; ctx.strokeStyle = cLine;
        if (near.length > 24) { // only the eight nearest, so the web stays light
          e = []; for (i = 0; i < near.length; i += 3) e.push([near[i], near[i + 1], near[i + 2]]);
          e.sort(function (m, n) { return n[2] - m[2]; }); near.length = 0;
          for (i = 0; i < 8; i++) near.push(e[i][0], e[i][1], e[i][2]);
        }
        for (i = 0; i < near.length; i += 3) {
          a = Math.min(0.6, near[i + 2] * 1.5) * O * I * Math.min(fy(near[i + 1]), fy(ptr.y));
          if (a > 0.01) seg(near[i], near[i + 1], ptr.x, ptr.y, a, opt.line * 0.9);
          for (j = i + 3; j < near.length; j += 3) {
            dx = near[i] - near[j]; dy = near[i + 1] - near[j + 1]; g = dx * dx + dy * dy;
            if (g < q * q) {
              a = Math.min(0.7, (1 - Math.sqrt(g) / q) * Math.min(near[i + 2], near[j + 2]) * 3.2) * O * I * Math.min(fy(near[i + 1]), fy(near[j + 1]));
              if (a > 0.01) seg(near[i], near[i + 1], near[j], near[j + 1], a, opt.line * 0.9);
            }
          }
        }
        a = ptr.e * O * Math.min(1, I); // the pointer is a star too
        ctx.globalAlpha = 0.5 * a; ctx.drawImage(sprG, ptr.x - 14, ptr.y - 14, 28, 28);
        ctx.globalAlpha = 0.9 * a; ctx.drawImage(sprS, ptr.x - 4.5, ptr.y - 4.5, 9, 9);
      }
      ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    function tick(now) {
      // Decorative backgrounds need only 30 updates per second.
      if (now - last < 32) { raf = seen && !still && !d.hidden ? requestAnimationFrame(tick) : 0; return; }
      // Keep raf set while next() or shoot() can re-enter play().
      var dt = Math.max(0, Math.min((now - last) / 1000, 0.066)), n = 0, i; last = now;
      for (i = 0; i < cons.length; i++) if (hero || (!cons[i].out && !cons[i].click)) n++;
      if (n < maxCount() && (t >= nextAt || !n)) next();
      if ((look += dt) > 1.5) { look = 0; measure(); }
      draw(dt);
      raf = !still && seen && !d.hidden && W ? requestAnimationFrame(tick) : 0;
    }
    function play() { if (!raf && !still && seen && !d.hidden && W) { last = performance.now(); raf = requestAnimationFrame(tick); } }

    // Mouse / pen use pointer events. Touch uses touch events, because the
    // browser cancels touch pointer events as soon as the page scrolls.
    function onMove(e) { if (e.pointerType !== 'touch') { ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.on = true; } }
    function onDown(e) { if (e.pointerType !== 'touch' && opt.click) form(e.clientX, e.clientY); }
    function onOut(e) { if (!e || e.pointerType !== 'touch') ptr.on = false; }
    function onTouch(e) {
      var p = e.touches[0];
      if (p) {
        ptr.cx = p.clientX; ptr.cy = p.clientY; ptr.on = true;
        if (e.type === 'touchstart') touch = { x: p.clientX, y: p.clientY, t: e.timeStamp };
        return;
      }
      ptr.on = false;
      if (opt.click && touch && e.type === 'touchend' && e.timeStamp - touch.t < 350 && Math.abs(ptr.cx - touch.x) + Math.abs(ptr.cy - touch.y) < 14) form(ptr.cx, ptr.cy);
      touch = null;
    }
    function onMq() { init(el, o); }

    var ro = new ResizeObserver(function (es) { var c = es[es.length - 1].contentRect; if (W !== c.width || H !== c.height) size(c.width, c.height); else play(); }),
      io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting;
        if (seen) ro.observe(cv);
        else ro.unobserve(cv); }),
      evs = still ? [] : [[w, 'pointermove', onMove], [w, 'pointerdown', onDown], [w, 'blur', onOut], [d.documentElement, 'pointerleave', onOut],
        [w, 'touchstart', onTouch], [w, 'touchmove', onTouch], [w, 'touchend', onTouch], [w, 'touchcancel', onTouch], [d, 'visibilitychange', play]];
    evs.forEach(function (v) { v[0].addEventListener(v[1], v[2], PASSIVE); });

    if (mq.addEventListener) mq.addEventListener('change', onMq);
    // Let the intersection observer start sizing only visible skies.
    io.observe(cv);
    // the still constellation is placed once: place it again when the fonts and the page have settled
    function settle() { if (still && W && raf !== -1) size(W, H); }
    if (still) { w.addEventListener('load', settle, { once: true }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(settle); }

    inst = el.__kbCon = { el: el, canvas: cv, next: function (name) { return still ? null : !!next(name); }, form: function (x, y) { return !!form(x, y); },
      destroy: function () {
        cancelAnimationFrame(raf); raf = -1; ro.disconnect(); io.disconnect();
        evs.forEach(function (v) { v[0].removeEventListener(v[1], v[2], PASSIVE); });
        if (mq.removeEventListener) mq.removeEventListener('change', onMq);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
        el.style.position = posWas; delete el.__kbCon;
        live.splice(live.indexOf(inst), 1);
      } };
    live.push(inst);
    return inst;
  }

  KB.constellation = {
    init: init,
    destroy: function (el) { live.slice().forEach(function (i) { if (!el || i.el === el) i.destroy(); }); },
    instances: live,
    shapes: SHAPES
  };
  function auto() {
    var phone = w.matchMedia && w.matchMedia('(max-width: 699px)').matches, seen = 0;
    [].forEach.call(d.querySelectorAll('[data-fx~="constellation"]'), function (el) {
      if (el.__kbCon) return;
      /* phones (owner, 3 Dec): skip the extra sky set, and keep only every other section's constellations */
      if (phone && el.classList.contains('kb-sky-layer') && (seen++ % 2)) return;
      init(el);
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', auto); else auto();
})(window, document);
