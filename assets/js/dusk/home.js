/*! Kheema Bisht Inter College: Dusk, home page (home.js)
 *
 * Load deferred, after dusk/core.js:
 *   <script src="assets/js/dusk/home.js" defer></script>
 * Pairs with assets/css/theme-c-home-fx.css. Adds touch and light only: no
 * words, no links, no tab stops. Everything the page shows is in the markup
 * and the engine attributes; if this file never loads, nothing is hidden.
 *
 * WHAT IT DOES
 *   numbers         the scores and fact chips marked data-kb-roll roll when they
 *                   come into view, but only when they start below the first
 *                   screen (see rolls below).
 *   nursery swipe   a sideways drag over 40 px on the nursery photos clicks the
 *                   existing arrows (an up or down drag still scrolls the page).
 *                   The testimonial carousel already swipes in main.js.
 *   buttons         the primary buttons of the hero, the hall of fame and the
 *                   helpdesk band lean toward a mouse pointer (KBFX.magnetic).
 *   NEW tags        one sheen pass, 1.2 s after a tag has come into view.
 *   ink nudge       makes the quick-information icons draw (see inkNudge below).
 */
(function (w, d) {
  'use strict';
  var KB = w.KB;
  if (!KB || !KB.gate || w.__kbHome) return;
  w.__kbHome = 1;

  var gate = KB.gate, PASSIVE = { passive: true };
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
     or met while MAX others are still rolling, simply stays final. (The three
     counters are the engine's own: data-kb-odo.) */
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

  /* ---------- nursery: swipe ---------- */
  var slider = $('.nursery-slider'), prev = $('.nursery-prev'), next = $('.nursery-next');
  if (slider && prev && next) {
    var sx = 0, sy = 0, st = 0, live = false;
    slider.addEventListener('touchstart', function (e) {
      var t = e.touches[0];
      live = e.touches.length === 1 && !e.target.closest('button');
      if (live) { sx = t.clientX; sy = t.clientY; st = e.timeStamp; }
    }, PASSIVE);
    slider.addEventListener('touchend', function (e) {
      if (!live) return;
      live = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      /* a clear sideways drag: longer than 40 px, flatter than 30 degrees, under 0.8 s */
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.7 * Math.abs(dy) && e.timeStamp - st < 800) (dx < 0 ? next : prev).click();
    }, PASSIVE);
    slider.addEventListener('touchcancel', function () { live = false; }, PASSIVE);
  }

  /* ---------- buttons that lean toward the pointer (mouse and pen only) ---------- */
  function magnets() {
    var M = w.KBFX && w.KBFX.magnetic;
    if (!M || !gate.fine || !gate.motion || gate.lite) return;
    $$('.hero-actions .btn-primary, .fame-cta .btn-primary, .helpdesk-band .btn-primary').forEach(function (b) {
      M.init(b, { pull: 6, reach: 70, sweep: 'rgba(255,255,255,.22)' });
    });
  }

  /* ---------- NEW tags: one sheen pass ---------- */
  function sheen() {
    if (!gate.motion) return;
    $$('.new-tag').forEach(function (tag) {
      KB.inView(tag, function (el) { el.classList.add('is-sheen'); }, { ratio: 1 });
    });
  }

  /* ---------- ink nudge ----------
     The engine holds an icon below the first screen (.kb-arm) and lets it draw
     when it comes into view (.is-in). Chrome does not always restyle the shapes
     at that moment: the engine rule reaches them through [pathLength], an SVG
     attribute it does not track for class changes. One harmless custom property
     on each shape makes it restyle, so the strokes draw. */
  function inkNudge() {
    if (!gate.motion || !w.MutationObserver) return;
    $$('[data-kb-ink].kb-arm').forEach(function (el) {
      var mo = new MutationObserver(function () {
        if (!el.classList.contains('is-in')) return;
        mo.disconnect();
        $$('[pathLength]', el).forEach(function (s) { s.style.setProperty('--kb-n', '1'); });
      });
      mo.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }

  rolls(); /* measured in the same task as the engine, so the first screen never changes */
  function start() { magnets(); sheen(); inkNudge(); }
  if (KB.ready) start(); else d.addEventListener('kb:ready', start);
})(window, document);
