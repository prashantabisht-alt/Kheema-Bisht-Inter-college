/*! Kheema Bisht Inter College: Dusk, the halls of fame (fame.js)
 *
 * Used by pages/results.html and pages/results-2026.html. Load deferred, after
 * dusk/core.js:
 *   <script src="../assets/js/dusk/fame.js" defer></script>
 * Pairs with the "Light and motion" part of assets/css/theme-c-g4.css. Adds
 * light and touch only: no words, no links, no tab stops. The page is complete
 * without this file (the twenty windows, the niche and the ring are plain CSS).
 *
 * WHAT IT DOES
 *   numbers         every figure marked data-kb-roll rolls when it comes into
 *                   view, but only when it starts below the first screen, so
 *                   nothing on the first screen ever changes.
 *   halo            (results 2026) the ring round the lead portrait turns once
 *                   when the portrait comes into view.
 *   one celebration (results 2026) the first click or tap on the lead portrait
 *                   in a browser session releases one burst of gold leaf.
 *   sheen           NEW tags and the centum note: one pass after they are in view.
 *   buttons         the primary button of the closing band leans toward a mouse.
 */
(function (w, d) {
  'use strict';
  var KB = w.KB;
  if (!KB || !KB.gate || w.__kbFame) return;
  w.__kbFame = 1;

  var gate = KB.gate;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }

  /* ---------- numbers roll, but never on the first screen ----------
     Markup: data-kb-roll on a number (data-fx-duration / data-fx-stagger set the
     beat). A number already on screen at load is left as it is. A number that
     starts below is armed (the engine's data-kb-odo, which builds its rolling
     digits) only when it comes within a third of a screen (half a screen with a
     mouse), from below, from above, or from the side in a rail. So the page never carries the rolling digits of numbers nobody has
     reached: about forty spans each, which every step of the evening light had
     to restyle. A number first met on screen (a jump to the end, a fast fling),
     or met while MAX others are still rolling, simply stays final. */
  function rolls() {
    if (!gate.motion) return;
    var vh = w.innerHeight, wait = [], live = 0, MAX = gate.touch ? 4 : 8, io;
    $$('[data-kb-roll]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if ((r.width || r.height) && r.top >= vh) wait.push(el);
    });
    if (!wait.length) return;
    function arm(el) {
      var n = (el.textContent.match(/\d/g) || []).length,
        ms = (parseFloat(el.getAttribute('data-fx-duration')) || 1500) + (parseFloat(el.getAttribute('data-fx-stagger')) || 160) * n + 200;
      el.setAttribute('data-kb-odo', '');
      KB.scan(el.parentNode);
      KB.inView(el, function () { live++; setTimeout(function () { live--; }, ms); }, { ratio: 0.4 });
    }
    if (!w.IntersectionObserver) { wait.forEach(arm); return; }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var r = e.boundingClientRect;
        io.unobserve(e.target);
        /* still out of sight (below, above, or to the side in a rail), and room for one more */
        if (live < MAX && (r.top >= w.innerHeight || r.bottom <= 0 || r.left >= w.innerWidth || r.right <= 0)) arm(e.target);
      });
    }, { rootMargin: gate.touch ? '30%' : '50% 30%' });
    wait.forEach(function (el) { io.observe(el); });
  }

  /* ---------- the halo turns once ---------- */
  function halo() {
    var ring = $('.kb-halo');
    if (!ring || !gate.motion) return;
    KB.inView(ring, function (el) { el.classList.add('is-turning'); }, { ratio: 0.5 });
  }

  /* ---------- one celebration: gold leaf from the lead portrait ---------- */
  function celebrate() {
    var card = $('.rs26-lead'), photo = card && $('.rs26-lead-photo', card), ring = card && $('.kb-halo', card);
    if (!photo || !ring || !gate.motion) return;
    var KEY = 'lead-leaf', used = false;
    try { used = !!w.sessionStorage.getItem('kb1:' + KEY); } catch (e) {}
    if (used) return;
    ring.classList.add('can-burst');
    photo.addEventListener('click', function once(e) {
      photo.removeEventListener('click', once);
      ring.classList.remove('can-burst');
      if (!KB.once(KEY)) return;
      var x = e.clientX, y = e.clientY;
      KB.load('petals').then(function (P) {
        if (!P) return;
        /* the petals fall in their own layer over the card; it takes no pointer events,
           so the module never bursts a second time */
        var host = d.createElement('i'), r, inst;
        host.className = 'rs26-petals kb-deco';
        host.setAttribute('aria-hidden', 'true');
        card.appendChild(host);
        inst = P.init(host, { preset: 'gold', count: 16, trail: 0, z: 2 });
        if (!inst) { host.remove(); return; }
        r = host.getBoundingClientRect();
        /* the layer has no size until the next frame */
        w.requestAnimationFrame(function () {
          w.requestAnimationFrame(function () { P.burst(host, x - r.left, y - r.top, 16); });
        });
        setTimeout(function () { P.destroy(host); host.remove(); }, 6500);
      }, function () {});
    });
  }

  /* ---------- NEW tags and the centum note: one sheen pass ---------- */
  function sheen() {
    if (!gate.motion) return;
    $$('.new-tag, .rs26-note').forEach(function (tag) {
      KB.inView(tag, function (el) { el.classList.add('is-sheen'); }, { ratio: 1 });
    });
  }

  /* ---------- the closing button leans toward the pointer (mouse and pen only) ---------- */
  function magnets() {
    var M = w.KBFX && w.KBFX.magnetic;
    if (!M || !gate.fine || !gate.motion || gate.lite) return;
    $$('.rs-cta .btn-primary, .rs26-closing .btn-primary').forEach(function (b) {
      M.init(b, { pull: 6, reach: 70, sweep: 'rgba(255,255,255,.22)' });
    });
  }

  rolls(); /* measured in the same task as the engine, so the first screen never changes */
  function start() { halo(); celebrate(); sheen(); magnets(); }
  if (KB.ready) start(); else d.addEventListener('kb:ready', start);
})(window, document);
