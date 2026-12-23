/* Dusk direction: small behaviours layered on top of main.js.
 * Second half ("The frame"): nav lamp, menu sheet, language dissolve, progress lamp,
 * back-to-top arch, dock, WhatsApp pulse, footer bookend, idle rest, link prefetch.
 * Classes it sets on <html>: c-js c-live c-lamp c-dock c-dock-away c-idle.
 * Events on document: kb:idle (40 s without input), kb:wake (the next input). */
(function () {
  var root = document.documentElement;
  /* c-late: the page was already painted when main.js put its wording into the title band
     (the lines it rewrites were kept out of sight until now), so they fade in. See theme-c.css */
  try {
    if (window.performance && performance.getEntriesByType && performance.getEntriesByType('paint').length) root.classList.add('c-late');
  } catch (e) {}
  root.classList.add('c-js', 'c-live');

  /* Hero sequence waits for the photo; the inline handlers also clear this */
  var heroImg = document.querySelector('.hero-photo img');
  if (!heroImg || heroImg.complete) root.classList.remove('c-wait');

  /* Admissions dock: appears once the hero has scrolled away and steps aside
     for the footer */
  var dock = document.querySelector('.sticky-admission');
  var hero = document.querySelector('.hero');
  var footer = document.querySelector('.site-footer');
  if (dock && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var on = !entries[0].isIntersecting;
      dock.classList.toggle('is-shown', on);
      root.classList.toggle('c-dock', on);
    }, { rootMargin: '-120px 0px 0px 0px' }).observe(hero);
    if (footer) {
      new IntersectionObserver(function (entries) {
        dock.classList.toggle('in-footer', entries[0].isIntersecting);
      }, { threshold: 0.2 }).observe(footer);
    }
  } else if (dock) {
    dock.classList.add('is-shown');
    root.classList.add('c-dock');
  }

  /* Reduced motion: keep the testimonials still unless the reader moves them */
  var carousel = document.querySelector('.testimonial-carousel');
  if (carousel && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var hold = function () { carousel.dispatchEvent(new Event('mouseenter')); };
    hold();
    carousel.addEventListener('click', hold);
    carousel.addEventListener('mouseleave', hold);
    carousel.addEventListener('touchend', hold, { passive: true });
    carousel.addEventListener('keydown', hold);
  }

  /* Headings that stay in English while the page is in Hindi keep the Latin
     display face: they are marked .is-latin, re-checked on every language switch */
  var deva = /[\u0900-\u097F]/;
  var markLatin = function () {
    var els = document.querySelectorAll('h1, h2, h3, h4, summary, caption, .kicker, .section-eyebrow, .merit-section-label, .profile-role');
    for (var i = 0; i < els.length; i++) els[i].classList.toggle('is-latin', !deva.test(els[i].textContent));
  };
  markLatin();
  if ('MutationObserver' in window) {
    new MutationObserver(markLatin).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  /* Scroll reveal: main.js waits for 15% of a block, which a very tall block
     never reaches on a phone; this shows a block as soon as it enters the screen */
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var seenIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-visible'); seenIO.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px' });
      for (var r = 0; r < reveals.length; r++) seenIO.observe(reveals[r]);
    } else {
      for (var q = 0; q < reveals.length; q++) reveals[q].classList.add('is-visible');
    }
  }

  /* Announcement line: main.js writes every notice twice (for a ticker). This line
     shows each notice once, so the repeats are marked: they stay in the page, out of
     sight and out of the reading order (see .c-rep in theme-c.css) */
  var notes = document.querySelectorAll('.announcement-track > span'), noteKeys = {};
  for (var a = 0; a < notes.length; a++) {
    var noteKey = notes[a].getAttribute('data-i18n') || notes[a].textContent;
    if (noteKeys[noteKey]) { notes[a].classList.add('c-rep'); notes[a].setAttribute('aria-hidden', 'true'); }
    noteKeys[noteKey] = 1;
  }

  /* Wide tables and the announcement line scroll sideways inside their frame;
     make that frame reachable by keyboard */
  var wraps = document.querySelectorAll('.table-wrap, .announcement-track');
  for (var w = 0; w < wraps.length; w++) {
    if (wraps[w].scrollWidth > wraps[w].clientWidth && !wraps[w].hasAttribute('tabindex')) wraps[w].setAttribute('tabindex', '0');
  }

  /* The testimonial dots are plain buttons, so their row is a group, not a tab list */
  var dotRow = document.querySelector('.testimonial-carousel-dots');
  if (dotRow && dotRow.getAttribute('role') === 'tablist') dotRow.setAttribute('role', 'group');

  /* The contact strip above the header is added by main.js outside every
     landmark; name it so screen-reader users can find and skip it */
  var strip = document.querySelector('.top-utility-bar');
  if (strip && !strip.hasAttribute('role')) {
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'School contact');
  }

  var btn = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.site-nav');
  var header = document.querySelector('.site-header');

  /* Language switch: on wide screens it sits after the menu links, so it
     comes after them when tabbing too; on phones it stays before the menu
     button, so Tab goes from the button into the open menu */
  var lang = document.querySelector('.lang-toggle');
  if (lang && nav && btn && window.matchMedia) {
    var wide = window.matchMedia('(min-width: 1180px)');
    var place = function () {
      if (wide.matches) { if (nav.nextElementSibling !== lang) nav.after(lang); }
      else if (btn.previousElementSibling !== lang) btn.before(lang);
    };
    place();
    if (wide.addEventListener) wide.addEventListener('change', place);
    else if (wide.addListener) wide.addListener(place);
  }

  /* Phone menu: keep aria-expanded in step, close on link, Escape, or a tap
     outside the menu (including the dimmed page behind it) */
  var sync = function () { if (btn && nav) btn.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false'); };
  var close = function () { if (nav && nav.classList.contains('open')) { nav.classList.remove('open'); sync(); } };
  if (btn && nav) {
    if (!nav.id) nav.id = 'site-menu';
    if (!btn.hasAttribute('aria-controls')) btn.setAttribute('aria-controls', nav.id);
    btn.addEventListener('click', function () { setTimeout(sync, 0); });
    nav.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) { a.classList.add('is-flash'); close(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); btn.focus(); } });
    document.addEventListener('click', function (e) { if (!e.target.closest('.site-header') || e.target === header) close(); });
    sync();
  }

  /* ==========================================================================
     The frame: light and touch on the parts every page shares. Each piece adds
     only decoration (aria-hidden, class kb-deco) and leaves the page as it is
     when it does not run. Styles: theme-c.css, "THE FRAME".
     ========================================================================== */
  var W = window, D = document, PASSIVE = { passive: true },
    mq = function (q) { return !!(W.matchMedia && W.matchMedia(q).matches); },
    calm = mq('(prefers-reduced-motion: reduce)'),
    isWide = function () { return mq('(min-width: 1180px)'); },
    deco = function (cls) { var i = D.createElement('i'); i.className = cls + ' kb-deco'; i.setAttribute('aria-hidden', 'true'); return i; },
    session = function (k, v) { try { if (v === undefined) return W.sessionStorage.getItem(k); W.sessionStorage.setItem(k, v); } catch (e) {} return null; },
    relayout = [], frames = [], ticking = 0;

  /* one scroll frame for the frame pieces */
  var onFrame = function () {
    ticking = 0;
    var y = W.scrollY || W.pageYOffset || 0, max = root.scrollHeight - W.innerHeight, p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    for (var i = 0; i < frames.length; i++) frames[i](y, p);
  };
  var kick = function () { if (!ticking) { ticking = 1; (W.requestAnimationFrame || setTimeout)(onFrame); } };

  /* ---- nav lamp: one brass bar under the current page, carried to the link in hand ---- */
  if (nav && !calm) {
    var lamp = deco('kb-nav-lamp'), links = nav.querySelectorAll('a');
    nav.appendChild(lamp);
    root.classList.add('c-lamp');
    var lampTo = function (a) {
      if (!isWide()) return;
      if (!a || !a.offsetWidth) { lamp.classList.remove('is-set'); return; }
      var cs = W.getComputedStyle(a), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, fresh = !lamp.classList.contains('is-set');
      if (fresh) lamp.classList.add('is-now');
      lamp.style.setProperty('--x', Math.round(a.offsetLeft + pl) + 'px');
      lamp.style.setProperty('--w', Math.max(0, Math.round(a.offsetWidth - pl - pr)) + 'px');
      if (fresh) { void lamp.offsetWidth; lamp.classList.remove('is-now'); lamp.classList.add('is-set'); }
    };
    var lampHome = function () {
      var f = D.activeElement;
      lampTo(f && f.parentNode === nav && f.matches && f.matches('a:focus-visible') ? f : nav.querySelector('a.active, a[aria-current="page"]'));
    };
    nav.addEventListener('pointerover', function (e) { var a = e.target.closest && e.target.closest('a'); if (a && e.pointerType !== 'touch') lampTo(a); }, PASSIVE);
    nav.addEventListener('pointerleave', lampHome, PASSIVE);
    nav.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('a:focus-visible')) lampTo(e.target); });
    nav.addEventListener('focusout', function () { setTimeout(lampHome, 0); });
    relayout.push(function () { lamp.classList.remove('is-set'); lampHome(); });
    lampHome();
    for (var li = 0; li < links.length; li++) links[li].style.setProperty('--i', li);
    W.addEventListener('pageshow', function (e) { if (e.persisted) for (var k = 0; k < links.length; k++) links[k].classList.remove('is-flash'); });
  }

  /* ---- menu sheet (below 1180 px): drag down to close, focus stays in the sheet ---- */
  if (btn && nav) {
    var grab = deco('kb-sheet-grab'), drag = null, swallow = 0;
    nav.insertBefore(grab, nav.firstChild);
    btn.addEventListener('click', function (e) {
      /* opened with the keyboard: no slide */
      nav.classList.toggle('kb-nomove', e.detail === 0);
      nav.style.translate = '';
      if (nav.classList.contains('open')) (W.requestAnimationFrame || setTimeout)(function () {
        nav.classList.toggle('is-fit', nav.scrollHeight <= nav.clientHeight + 1);
      });
    });
    nav.addEventListener('pointerdown', function (e) {
      if (isWide() || !nav.classList.contains('open') || e.button) return;
      if (e.target !== grab && !(nav.classList.contains('is-fit') && e.pointerType !== 'mouse')) return;
      drag = { id: e.pointerId, y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0, dy: 0, moved: 0, h: nav.offsetHeight || 1 };
    }, PASSIVE);
    W.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = Math.max(0, e.clientY - drag.y0), dt = e.timeStamp - drag.t;
      if (!drag.moved && dy < 6) return;
      if (!drag.moved) { drag.moved = 1; nav.classList.add('is-drag'); }
      if (dt > 0) drag.v = 0.6 * drag.v + 0.4 * (e.clientY - drag.y) / dt;
      drag.y = e.clientY; drag.t = e.timeStamp; drag.dy = dy;
      nav.style.translate = '0 ' + Math.round(dy) + 'px';
    }, PASSIVE);
    var dragEnd = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null;
      if (!d.moved) return;
      swallow = Date.now();
      nav.classList.remove('is-drag', 'kb-nomove');
      if (e && e.type === 'pointerup' && (d.dy > 0.3 * d.h || d.v > 0.5)) { nav.style.translate = ''; close(); return; }
      nav.style.transition = 'translate 220ms cubic-bezier(0.32, 0.72, 0, 1)';
      nav.style.translate = '';
      setTimeout(function () { nav.style.transition = ''; }, 260);
    };
    W.addEventListener('pointerup', dragEnd, PASSIVE);
    W.addEventListener('pointercancel', dragEnd, PASSIVE);
    /* the tap that ends a drag is not a tap on a link */
    nav.addEventListener('click', function (e) { if (Date.now() - swallow < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
    if (header) header.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || isWide() || !nav.classList.contains('open')) return;
      var all = nav.querySelectorAll('a'), last = all[all.length - 1], a = D.activeElement;
      if (!e.shiftKey && a === last) { e.preventDefault(); btn.focus(); }
      else if (e.shiftKey && a === btn && last) { e.preventDefault(); last.focus(); }
    });
  }

  /* ---- language thumb: the page text changes through a soft dissolve ---- */
  var replaying = false;
  if (D.startViewTransition && W.ViewTransition && 'types' in W.ViewTransition.prototype && !calm) {
    D.addEventListener('click', function (e) {
      if (replaying || e.button || !e.target.closest) return;
      var b = e.target.closest('.lang-toggle button');
      if (!b || b.classList.contains('active')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var go = function () { replaying = true; try { b.click(); } finally { replaying = false; } }, vt, quiet = function () {};
      try { vt = D.startViewTransition({ update: go, types: ['kb-lang'] }); } catch (x) { go(); return; }
      if (vt.ready) vt.ready.then(quiet, quiet);
      if (vt.finished) vt.finished.then(quiet, quiet);
      if (vt.updateCallbackDone) vt.updateCallbackDone.then(quiet, quiet);
    }, true);
  }

  /* ---- progress lamp: fades out when the page rests, back on the next scroll ---- */
  var bar = D.getElementById('scroll-progress'), barT = 0;
  if (bar) {
    bar.classList.add('is-idle');
    W.addEventListener('scroll', function () {
      bar.classList.remove('is-idle');
      clearTimeout(barT);
      barT = setTimeout(function () { bar.classList.add('is-idle'); }, 600);
    }, PASSIVE);
  }

  /* ---- back to top: the arched window fills with light as the page is read ---- */
  var top = D.querySelector('.back-to-top'), topStep = -1;
  if (top) frames.push(function (y, p) {
    var s = Math.round(p * 40);
    if (s !== topStep) { topStep = s; top.style.setProperty('--kb-p', String(s / 40)); top.classList.toggle('is-half', s >= 23); }
  });

  /* ---- dock: steps aside on the way down, returns on the way up, hides while typing ---- */
  if (dock) {
    var lastY = W.scrollY || 0, down = false, typing = false, vv = W.visualViewport;
    var dockSet = function () { root.classList.toggle('c-dock-away', down || typing); };
    frames.push(function (y) {
      var dy = y - lastY;
      if (Math.abs(dy) < 8) return;
      lastY = y;
      if ((dy > 0) !== down) { down = dy > 0; dockSet(); }
    });
    if (vv) vv.addEventListener('resize', function () {
      var t = W.innerHeight - vv.height > 150;
      if (t !== typing) { typing = t; dockSet(); }
    }, PASSIVE);
  }

  /* ---- WhatsApp: once per session, after 8 s without input, one ring pulses out ---- */
  var wa = D.querySelector('.whatsapp-float'), waT = 0;
  if (wa && !calm && !session('c-wa-pulse')) {
    var waEv = ['pointerdown', 'keydown', 'scroll'];
    var waArm = function () { clearTimeout(waT); waT = setTimeout(waFire, 8000); };
    var waFire = function () {
      if (D.hidden || D.querySelector('.whatsapp-popup.is-open, .site-nav.open')) { waArm(); return; }
      for (var i = 0; i < waEv.length; i++) W.removeEventListener(waEv[i], waArm, PASSIVE);
      session('c-wa-pulse', '1');
      var ring = deco('kb-wa-ring');
      wa.appendChild(ring);
      setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 1000);
    };
    for (var wi = 0; wi < waEv.length; wi++) W.addEventListener(waEv[wi], waArm, PASSIVE);
    waArm();
  }

  /* ---- footer bookend: a brass line runs along the footer ridge, the far ridge rises,
     the logo gains a lamp glow and one small light circles it ---- */
  var ridge = footer && footer.querySelector('.footer-ridge'), front = ridge && ridge.querySelector('path'),
    logo = footer && footer.querySelector('.footer-logo');
  if (footer && 'IntersectionObserver' in W) {
    var cut = front && /^\s*M0,60\s*L(.*?)\s*L1440,60\s*Z\s*$/.exec(front.getAttribute('d') || '');
    if (cut) {
      var NS = 'http://www.w3.org/2000/svg', far = D.createElementNS(NS, 'path'), line = D.createElementNS(NS, 'path');
      far.setAttribute('d', front.getAttribute('d'));
      far.setAttribute('transform', 'translate(1440 -9) scale(-1 1)');
      far.setAttribute('class', 'kb-ridge-far kb-deco');
      line.setAttribute('d', 'M' + cut[1]);
      line.setAttribute('pathLength', '1');
      line.setAttribute('class', 'kb-ridge-line kb-deco');
      ridge.insertBefore(far, front);
      ridge.appendChild(line);
    }
    if (logo && logo.parentNode && !calm) {
      var star = deco('kb-evening-star');
      logo.parentNode.appendChild(star);
      relayout.push(function () {
        star.style.setProperty('--sx', Math.round(logo.offsetLeft + logo.offsetWidth / 2) + 'px');
        star.style.setProperty('--sy', Math.round(logo.offsetTop + logo.offsetHeight / 2) + 'px');
      });
    }
    new IntersectionObserver(function (en) { footer.classList.toggle('is-near', en[0].isIntersecting); }).observe(footer);
    /* the end of the page: the footer fills the lower 30% of the screen */
    var endIO = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { footer.classList.add('is-end'); endIO.disconnect(); }
    }, { rootMargin: '0px 0px -30% 0px' });
    endIO.observe(footer);
  } else if (footer) footer.classList.add('is-end', 'is-near');

  /* ---- announcement line: its marks rest while it is off screen ---- */
  var ann = D.querySelector('.announcement-bar');
  if (ann && 'IntersectionObserver' in W) new IntersectionObserver(function (en) { ann.classList.toggle('is-off', !en[0].isIntersecting); }).observe(ann);

  /* ---- idle: after 40 s without input the loops rest (dusk/core.js freezes its canvases on kb:idle) ---- */
  var idleT = 0, idle = false, say = function (name) { try { D.dispatchEvent(new CustomEvent(name)); } catch (e) {} };
  var wake = function () {
    if (idle) { idle = false; root.classList.remove('c-idle'); say('kb:wake'); }
    clearTimeout(idleT);
    idleT = setTimeout(function () { idle = true; root.classList.add('c-idle'); say('kb:idle'); }, 40000);
  };
  ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (n) { W.addEventListener(n, wake, PASSIVE); });
  wake();

  /* ---- the next page is fetched ahead when a link is about to be used (never on Save-Data) ---- */
  var conn = W.navigator.connection || {};
  if (!conn.saveData && W.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var spec = D.createElement('script');
    spec.type = 'speculationrules';
    spec.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { selector_matches: '[download], [target="_blank"], [rel~="external"]' } }] }, eagerness: 'moderate' }] });
    D.head.appendChild(spec);
  }

  /* ---- the 3D tour is made ready when a visitor shows interest in its link ----
     The page comes first. The scripts it names in its own head follow on a fast line only, so no file name is
     written here (the tour's names change with every release). A link that is only in view does not spend
     mobile data on them. Save-Data gets nothing. */
  var tours = D.querySelectorAll('a[href$="campus-3d"]');
  if (tours.length && !conn.saveData && W.fetch && W.DOMParser) {
    var tourPage = null, tourFiles = false;
    var lineFast = conn.effectiveType === '4g' && conn.downlink >= 5;
    var lineFair = conn.effectiveType ? conn.effectiveType === '4g' && conn.downlink >= 2.5 : W.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var ahead = function (url) { return W.fetch(url, { priority: 'low', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }); };
    var tourReady = function (url, files) {
      if (!tourPage) tourPage = ahead(url).catch(function () { tourPage = null; return ''; });
      if (!files || tourFiles) return;
      tourFiles = true;
      tourPage.then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html'), had = {};
        [].forEach.call(doc.querySelectorAll('link[rel="preload"], link[rel="modulepreload"], script[src]'), function (el) {
          var file = new URL(el.getAttribute('href') || el.getAttribute('src') || '', url), media = el.getAttribute('media');
          if (file.origin !== W.location.origin || had[file.href] || (media && !W.matchMedia(media).matches)) return;
          had[file.href] = 1;
          ahead(file.href).catch(function () {});
        });
      });
    };
    [].forEach.call(tours, function (a) {
      ['pointerenter', 'touchstart', 'focus'].forEach(function (n) { a.addEventListener(n, function () { tourReady(a.href, lineFair); }, PASSIVE); });
    });
    if (lineFair && conn.effectiveType && 'IntersectionObserver' in W) W.addEventListener('load', function () {
      setTimeout(function () {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); tourReady(e.target.href, lineFast && conn.type !== 'cellular'); } });
        });
        [].forEach.call(tours, function (a) { io.observe(a); });
      }, 2500);
    });
  }

  /* ---- keep everything in step ---- */
  var settle = function () { for (var i = 0; i < relayout.length; i++) relayout[i](); kick(); };
  W.addEventListener('scroll', kick, PASSIVE);
  W.addEventListener('resize', settle, PASSIVE);
  W.addEventListener('load', settle);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(settle, function () {});
  if ('MutationObserver' in W) new MutationObserver(function () { setTimeout(settle, 0); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  settle();
})();
