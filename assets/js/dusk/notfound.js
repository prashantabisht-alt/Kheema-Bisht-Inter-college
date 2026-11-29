/* Kheema Bisht Inter College: Dusk, the 404 page ("the bus that missed its stop").
 * Loaded after dusk/core.js. The night sky, the lit lamp, the lantern, the ridge,
 * the parked bus and the three stops are plain markup and CSS in 404.html. This
 * file adds two things: the headlight beam rests while the band is off screen,
 * and the code "404" is written in ink once over the real heading. */
(function (w, d) {
  'use strict';
  var KB = w.KB, band = d.querySelector('.notfound'), h1 = band && band.querySelector('.notfound-code');
  if (!KB || !band) return;

  KB.inView(band, function (el, isIn) { band.classList.toggle('is-off', !isIn); }, { once: false, ratio: 0.01 });

  /* The real heading stays painted from the first frame (dim while the ink runs).
     The drawn copy is decoration: aria-hidden, laid exactly over the numerals, and
     removed when the writing is done. No motion, light tier or no font: nothing happens. */
  function ink() {
    if (!h1 || !KB.gate.motion || KB.gate.lite || !KB.once('404-ink')) return;
    var text = h1.textContent.trim(), host = d.createElement('span'), probe = d.createElement('i'), done = 0, INK;
    KB.load('inkletters').then(function (K) {
      if (!K || !text) return;
      INK = K;
      host.className = 'notfound-ink kb-deco';
      host.setAttribute('aria-hidden', 'true');
      host.style.opacity = '0';
      h1.appendChild(host);
      K.init(host, { text: text, ink: '#ebcb8a', fill: '#ebcb8a', duration: 1400, swell: 0, glowStrength: 0, split: 'letter', replay: 'once' });
      var tries = 0;
      (function place() {
        var svg = host.querySelector('svg'), vb = svg && svg.viewBox && svg.viewBox.baseVal;
        if (!svg || !vb || !vb.width) {
          if (++tries < 240) w.requestAnimationFrame(place); else { K.destroy(host); host.remove(); }
          return;
        }
        /* register the drawing on the real numerals: same start edge, same baseline */
        probe.style.cssText = 'display:inline-block;width:0;height:0';
        h1.insertBefore(probe, h1.firstChild);
        var hr = h1.getBoundingClientRect(), pr = probe.getBoundingClientRect(), sr = svg.getBoundingClientRect(), k = sr.width / vb.width;
        h1.removeChild(probe);
        host.style.left = (pr.left - hr.left + vb.x * k) + 'px';
        host.style.top = (pr.bottom - hr.top + vb.y * k) + 'px';
        host.style.opacity = '';
        start();
      })();
    }, function () {});
    function start() {
      h1.classList.add('is-inking');
      function finish() {
        if (done) return; done = 1;
        h1.classList.remove('is-inking');
        host.classList.add('is-gone');
        setTimeout(function () { INK.destroy(host); if (host.parentNode) host.parentNode.removeChild(host); }, 400);
      }
      host.addEventListener('animationend', function (e) { if (e.animationName === 'kbfxF' && host.classList.contains('done')) finish(); });
      var poll = setInterval(function () { if (host.classList.contains('done')) { clearInterval(poll); finish(); } }, 120);
      setTimeout(function () { clearInterval(poll); finish(); }, 4200);
    }
  }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(ink, ink); else ink();
})(window, document);
