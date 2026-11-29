/*! Kheema Bisht Inter College: Dusk, page group 1 (g1.js)
 * About, Staff, FAQ, Admission Success. Loads after dusk/core.js.
 * Adds light and motion only: no words, links or tab stops. Every layer it
 * adds is aria-hidden, pointer-events:none and carries the class kb-deco.
 *
 *   about       (engine attributes and g1 CSS only)
 *   staff       the subjects line fades in after "Teaching Faculty" rises (.g1-wait)
 *   faq         a flame beside each numeral, --open on the layout (how many
 *               answers are open, 0..3, lights the arch),
 *               a deep link (#faq-5) pulses the rule of its row
 *   success     the bus lights each step it reaches,
 *               one burst of marigold petals from the seal (once a session)
 */
(function (w, d) {
  'use strict';
  var KB = w.KB;
  if (!KB || !d.body) return;
  var b = d.body, gate = KB.gate, PASSIVE = { passive: true };

  function $(s, r) { return (r || d).querySelectorAll(s); }
  function each(l, f) { for (var i = 0; i < l.length; i++) f(l[i], i); }
  function page(n) { return b.classList.contains('page-' + n); }
  function afterLoad(fn) {
    var go = function () { if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1500 }); else setTimeout(fn, 200); };
    if (d.readyState === 'complete') go(); else w.addEventListener('load', go);
  }

  /* a block that should follow a heading the engine has armed: it waits, hidden
     by opacity only, and fades in once the heading rises */
  function follow(head, el, delay) {
    if (!gate.motion || !head || !el || !head.classList.contains('kb-arm')) return;
    el.classList.add('g1-wait');
    if (delay) el.style.setProperty('--g1-delay', delay + 'ms');
    var done = function () { el.classList.add('is-in'); };
    if (head.classList.contains('is-in')) { done(); return; }
    if (!w.MutationObserver) { done(); return; }
    var mo = new MutationObserver(function () {
      if (head.classList.contains('is-in')) { mo.disconnect(); done(); }
    });
    mo.observe(head, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------------- STAFF ---------------- */
  function staff() {
    follow(d.querySelector('.staff-head h2'), d.querySelector('.staff-subjects'), 380);
  }

  /* ---------------- FAQ: every answer lights a lamp ---------------- */
  function faq() {
    var list = d.querySelector('.faq-list'), box = d.querySelector('.faq-layout') || list;
    if (!list) return;
    /* a small flame beside each numeral (decoration: no text, no tab stop) */
    function flames() {
      each($('.faq-item > summary', list), function (s) {
        if (s.querySelector('.faq-flame')) return;
        var i = d.createElement('i');
        i.className = 'faq-flame kb-deco';
        i.setAttribute('aria-hidden', 'true');
        s.appendChild(i);
      });
    }
    flames();
    d.addEventListener('kb:lang', flames);
    function count() {
      var n = String(Math.min(3, $('.faq-item[open]', list).length));
      if (box.style.getPropertyValue('--open') !== n) box.style.setProperty('--open', n);
    }
    list.addEventListener('toggle', count, true);
    count();
    /* deep link: the inline script on the page opens the row; its rule pulses once */
    function pulse() {
      var id = decodeURIComponent(w.location.hash.slice(1)), el = id && d.getElementById(id);
      if (!el || !el.classList.contains('faq-item')) return;
      if (!el.open) el.open = true;
      count();
      if (!gate.motion) return;
      el.classList.remove('is-pulse');
      void el.offsetWidth;
      el.classList.add('is-pulse');
      setTimeout(function () { el.classList.remove('is-pulse'); }, 1500);
    }
    w.addEventListener('hashchange', pulse);
    pulse();
  }

  /* ---------------- ADMISSION SUCCESS: the admit card ---------------- */
  function success() {
    var band = d.querySelector('.success-band'),
      check = d.querySelector('.success-check'), line = d.querySelector('.success-timeline');

    /* the road: in the margin beside the steps when there is room, else in the lane */
    if (line) {
      var gut = line.getBoundingClientRect().left, wide = w.innerWidth >= 900 && gut >= 64;
      line.setAttribute('data-fx-offset', String(wide ? -Math.round(Math.min(58, gut * 0.45)) : 12));
      if (!wide) line.setAttribute('data-fx-amp', '8');
      busStops(line);
    }

    /* one burst of marigold petals from the seal, once in a browser session */
    if (band && check && gate.motion && !gate.saveData && KB.once('success-petals')) afterLoad(function () {
      KB.load('petals').then(function (P) {
        if (!P) return;
        var host = d.createElement('span');
        host.className = 'g1-petals kb-deco';
        host.setAttribute('aria-hidden', 'true');
        band.appendChild(host);
        P.init(host, { preset: 'marigold', trail: 0, z: 4 });
        var wait = Math.max(0, 1150 - (w.performance ? w.performance.now() : 1150));
        setTimeout(function () {
          var r = check.getBoundingClientRect(), hr = host.getBoundingClientRect();
          if (r.bottom < 0) return; /* scrolled away already: no petals off screen */
          P.burst(host, r.left - hr.left + r.width / 2, r.top - hr.top + r.height * 0.42, 22);
        }, wait);
      }, function () {});
    });
  }

  /* busroute.js lights its own stops (circle.st gets .on); mirror that on the
     step numerals: stops passed rest in brass, the stop the bus is at in bus yellow */
  function busStops(line) {
    var nums = $('.success-timeline-num', line), lay = null, mo = null, refreshT = 0;
    if (!nums.length || !w.MutationObserver) return;
    function sync() {
      if (!lay) return;
      var st = $('circle.st', lay), last = -1;
      each(nums, function (n, i) {
        var on = !!(st[i] && st[i].classList.contains('on'));
        if (on) last = i;
        if (on !== n.classList.contains('is-reached')) n.classList.toggle('is-reached', on);
      });
      each(nums, function (n, i) { n.classList.toggle('is-here', i === last); });
    }
    function attach() {
      var l = line.querySelector('.kbfx-br');
      if (!l || l === lay) return;
      lay = l;
      if (mo) mo.disconnect();
      mo = new MutationObserver(sync);
      mo.observe(lay, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      sync();
    }
    new MutationObserver(attach).observe(line, { childList: true });
    attach();
    /* the steps rise into place after the road has measured them: measure again once they settle */
    line.addEventListener('transitionend', function (e) {
      if (e.propertyName !== 'transform' || !line.__kbfxBus) return;
      clearTimeout(refreshT);
      refreshT = setTimeout(function () { if (line.__kbfxBus) line.__kbfxBus.refresh(); }, 60);
    }, PASSIVE);
  }

  /* ---------------- ABOUT ---------------- */
  function about() { /* everything on this page is engine attributes and g1 CSS */ }

  function boot() {
    if (page('admission-success')) success();
    if (page('faq')) faq();
    if (page('staff')) staff();
    if (page('about')) about();
  }
  boot();
})(window, document);
