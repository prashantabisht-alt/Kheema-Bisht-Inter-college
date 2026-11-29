/* =====================================================================
   KBFX transitions.js  -  page moves + gallery "grow" (View Transitions)
   ---------------------------------------------------------------------
   Load in <head> as a classic script, next to transitions.css:
     <link rel="stylesheet" href="/assets/js/fx/transitions.css">
     <script src="/assets/js/fx/transitions.js"></script>

   PAGE MOVES are done by the CSS alone (data-fx-vt="header|title|hero|main").
   This script adds three things:
   - timing options from <html> data-fx-* into CSS variables:
       data-fx-duration="380"   page move ms      data-fx-shift="18"  px
       data-fx-ease="cubic-bezier(...)"           data-fx-hero-time="520" ms
       data-fx-grow-time="440"  gallery grow ms
   - "back" direction: content slides the other way on Back.
   - card -> hero morph: <a href="news-1.html" data-fx-vt-link><img ...></a>
     The card photo turns into data-fx-vt="hero" on the next page (and back).

   GALLERY GROW: put data-fx="grow" on the box holding the thumbnails.
   The thumbnail grows into the open viewer, and shrinks back on close.
   Works with any lightbox that opens on a click (e.g. main.js #lightbox);
   the lightbox code is not changed, its clicks are replayed inside a
   view transition. Options on the host (defaults fit main.js):
     data-fx-thumb=".gallery-photo-btn"  clickable thumb (default "button, a")
     data-fx-lightbox="#lightbox"        viewer element
     data-fx-image=".lightbox-img"       image inside the viewer (default "img")
     data-fx-close=".lightbox-close"     close control(s)
     data-fx-prev=".lightbox-prev"  data-fx-next=".lightbox-next"
     data-fx-open-class="open"           class the viewer gets when open
   Thumb and full photo are paired by data-fx-full / href on the thumb, or
   by the file name with "-thumb" removed.

   API: KBFX.transitions.init(el, opts)  (el = <html> for timing, or a grow
        host; opts use the names above without "data-fx-", camelCase)
        KBFX.transitions.destroy()
   Taps during a running transition (which browsers send to <html>) end it
   at once and are passed to the element under the finger. Scrolling works.
   No support or reduced motion: nothing is intercepted, all works as before.
   ===================================================================== */
(function () {
  'use strict';
  var W = window, D = document, R = D.documentElement;
  var KB = W.KBFX = W.KBFX || {};
  if (KB.transitions) return;
  var VT = typeof D.startViewTransition === 'function';
  var TYPED = VT && W.ViewTransition && 'types' in W.ViewTransition.prototype;
  var mq = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)');
  var VARS = { duration: 'duration', shift: 'shift', ease: 'ease', heroTime: 'hero', growTime: 'grow' };
  var passing = false, token = 0, tagged = [], live = false, last = null, active = null, caught = false;

  function calm() { return !!(mq && mq.matches); }
  function name(el, n) { if (el) { el.style.viewTransitionName = n || ''; if (n) tagged.push(el); } }
  function untag() { while (tagged.length) tagged.pop().style.viewTransitionName = ''; }
  function inView(el) {
    var r = el && el.getBoundingClientRect();
    return !!r && r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  }
  function abs(u) { try { return new URL(u, location.href).href; } catch (e) { return ''; } }
  function key(u) { return abs(u).split(/[?#]/)[0].replace(/-thumb(\.\w+)$/, '$1'); }
  /* Resolves true when the image is ready, false when time ran out. */
  function wait(img, ms) {
    var p = img && img.decode && img.getAttribute('src') ? img.decode().then(function () { return true; }, function () { return false; }) : null;
    return Promise.race([p || Promise.resolve(false), new Promise(function (r) { setTimeout(r, ms, false); })]);
  }
  /* Slow photo: drop its name so it simply fades in (no 0x0 shrink). */
  function ready(img, ms) { return wait(img, ms).then(function (ok) { if (!ok) name(img, ''); }); }

  function setVars(o) {
    for (var k in VARS) {
      var v = o[k];
      if (v == null || v === '') continue;
      v = String(v);
      if (/^\d+(\.\d+)?$/.test(v)) v += k === 'shift' ? 'px' : 'ms';
      R.style.setProperty('--kbfx-vt-' + VARS[k], v);
    }
  }

  function opts(host) {
    var d = host.dataset;
    return {
      thumb: d.fxThumb || 'button, a', lb: d.fxLightbox || '#lightbox', img: d.fxImage || 'img',
      close: d.fxClose || '.lightbox-close', prev: d.fxPrev || '.lightbox-prev',
      next: d.fxNext || '.lightbox-next', open: d.fxOpenClass || 'open'
    };
  }

  /* Run update() inside a view transition (or directly when not possible). */
  function run(type, update, after) {
    var my = ++token, vt = null;
    function end() { if (my === token) { untag(); R.removeAttribute('data-fx-vt-busy'); if (after) after(); } }
    if (!VT || calm()) { update(); end(); return; }
    R.setAttribute('data-fx-vt-busy', '');
    try {
      vt = TYPED ? D.startViewTransition({ update: update, types: [type] }) : D.startViewTransition(update);
    } catch (e) { update(); end(); return; }
    track(vt);
    vt.finished.then(end, end);
  }
  /* While a transition plays, the browser sends taps to <html>. A press ends
     the transition at once and the tap is handed to what is under the finger. */
  function track(vt) {
    active = vt;
    function off() { if (active === vt) active = null; }
    function quiet() {}
    vt.finished.then(off, off);
    /* A skipped transition rejects these two; without a handler the console shows an error. */
    if (vt.ready) vt.ready.then(quiet, quiet);
    if (vt.updateCallbackDone) vt.updateCallbackDone.then(quiet, quiet);
  }
  function onDown(e) {
    caught = !!active && e.isPrimary !== false;
    if (caught) try { active.skipTransition(); } catch (x) {}
  }
  function handOn(e) {
    caught = false;
    var el = D.elementFromPoint(e.clientX, e.clientY);
    if (!el || el === R || el === D.body) return;
    e.stopImmediatePropagation();
    var f = el.closest('a,button,input,select,textarea,summary,[tabindex]');
    if (f && f.focus) f.focus({ preventScroll: true });
    el.click();
  }
  function replay(fn) { passing = true; try { fn(); } finally { passing = false; } }

  function thumbsOf(host, o) { return host.querySelectorAll(o.thumb); }
  function thumbImg(t) { return t.querySelector('img') || t; }
  function matchThumb(host, o, src) {
    var k = key(src), list = thumbsOf(host, o);
    for (var i = 0; i < list.length; i++) {
      var t = list[i], im = thumbImg(t), f = t.getAttribute('data-fx-full') || t.getAttribute('href');
      if ((f && key(f) === k) || key(im.currentSrc || im.src || '') === k) return im;
    }
    return null;
  }

  /* Find the grow host whose viewer is open (and holds el, if given). */
  function openViewer(el) {
    var hosts = D.querySelectorAll('[data-fx~="grow"]');
    for (var i = 0; i < hosts.length; i++) {
      var o = opts(hosts[i]), lb = D.querySelector(o.lb);
      if (lb && (lb.classList.contains(o.open) || lb.open) && (!el || lb.contains(el)))
        return { host: hosts[i], o: o, lb: lb, im: lb.querySelector(o.img) };
    }
    return null;
  }

  function grow(t, host, o) {
    var lb = D.querySelector(o.lb), big = lb && lb.querySelector(o.img), small = thumbImg(t);
    name(small, inView(small) ? 'kb-grow' : '');
    run('kb-grow', function () {
      name(small, '');
      replay(function () { t.click(); });
      name(big, 'kb-grow');
      return ready(big, 450);
    });
  }
  function swap(v, fire) {
    name(v.im, 'kb-grow');
    run('kb-swap', function () { replay(fire); return ready(v.im, 350); });
  }
  function shrink(v, fire) {
    var src = v.im && (v.im.currentSrc || v.im.src);
    name(v.im, 'kb-grow');
    run('kb-grow', function () {
      name(v.im, '');
      replay(fire);
      var back = src && matchThumb(v.host, v.o, src);
      if (back && inView(back)) name(back, 'kb-grow');
    });
  }

  function onClick(e) {
    last = e.target && e.target.closest ? e.target.closest('a[data-fx-vt-link]') : null;
    var el = e.target, t, host, v;
    if (caught && (el === R || el === D.body)) return handOn(e);
    caught = false;
    if (passing || !VT || calm() || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!el || !el.closest) return;
    host = el.closest('[data-fx~="grow"]');
    if (host) {
      var o = opts(host);
      t = el.closest(o.thumb);
      if (t && host.contains(t) && !openViewer()) {
        e.preventDefault(); e.stopImmediatePropagation();
        grow(t, host, o);
      }
      return;
    }
    v = openViewer(el);
    if (!v) return;
    function hit(s) { var x = el.closest(s); return x && v.lb.contains(x) ? x : null; }
    var c = hit(v.o.close), p = hit(v.o.prev), n = hit(v.o.next);
    if (!c && !p && !n && el !== v.lb) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var target = c || p || n || v.lb;
    (c || el === v.lb ? shrink : swap)(v, function () { target.click(); });
  }

  function onKey(e) {
    if (passing || !VT || calm()) return;
    var k = e.key;
    if (k !== 'Escape' && k !== 'ArrowLeft' && k !== 'ArrowRight') return;
    var v = openViewer();
    if (!v) return;
    var el = e.target;
    e.preventDefault(); e.stopImmediatePropagation();
    (k === 'Escape' ? shrink : swap)(v, function () {
      el.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true }));
    });
  }

  /* ---- Cross-page helpers ---- */
  function heroes(off) {
    var h = D.querySelectorAll('[data-fx-vt="hero"]');
    for (var i = 0; i < h.length; i++) h[i].style.viewTransitionName = off ? 'none' : '';
  }
  function cardFor(url, only) {
    var a = only ? [only] : D.querySelectorAll('a[data-fx-vt-link]');
    for (var i = 0; i < a.length; i++) {
      if (key(a[i].href) === key(url)) { var im = thumbImg(a[i]); if (inView(im)) return im; }
    }
    return null;
  }
  /* Card -> hero only on the way in (the clicked card), hero -> card on Back. */
  function onSwap(e) {
    untag();
    var a = e.activation, cur = W.navigation && W.navigation.currentEntry;
    if (!e.viewTransition || !a || !a.entry) return;
    var back = a.navigationType === 'traverse' && cur && a.entry.index < cur.index;
    var im = !back && last && cardFor(a.entry.url, last);
    if (im) { heroes(true); name(im, 'kb-hero'); }
  }
  function onReveal(e) {
    untag(); heroes(false);
    var vt = e.viewTransition, a = W.navigation && W.navigation.activation;
    if (vt) track(vt);
    if (!vt || !a) return;
    if (a.navigationType === 'traverse' && a.from && a.entry && a.from.index > a.entry.index) {
      if (vt.types) vt.types.add('kb-back');
      var im = cardFor(a.from.url);
      if (im) { heroes(true); name(im, 'kb-hero'); }
    }
    vt.finished.then(function () { untag(); heroes(false); }, function () {});
  }
  function onShow(e) { if (e.persisted) { untag(); heroes(false); } }

  function on(flag) {
    var f = flag ? 'addEventListener' : 'removeEventListener';
    D[f]('click', onClick, true);
    W[f]('pointerdown', onDown, { capture: true, passive: true });
    W[f]('keydown', onKey, true);
    W[f]('pageswap', onSwap);
    W[f]('pagereveal', onReveal);
    W[f]('pageshow', onShow);
    live = flag;
  }

  function init(el, o) {
    el = el || R; o = o || {};
    if (el === R) setVars(o);
    else {
      var m = { thumb: 'fxThumb', lightbox: 'fxLightbox', image: 'fxImage', close: 'fxClose',
        prev: 'fxPrev', next: 'fxNext', openClass: 'fxOpenClass' };
      for (var k in m) if (o[k]) el.dataset[m[k]] = o[k];
      if (!/(^|\s)grow(\s|$)/.test(el.dataset.fx || '')) el.dataset.fx = ((el.dataset.fx || '') + ' grow').trim();
    }
    if (!live) on(true);
    return KB.transitions;
  }
  function destroy() {
    on(false); untag(); heroes(false); R.removeAttribute('data-fx-vt-busy');
    for (var k in VARS) R.style.removeProperty('--kbfx-vt-' + VARS[k]);
  }

  KB.transitions = { init: init, destroy: destroy, supported: VT };
  var d = R.dataset;
  init(R, { duration: d.fxDuration, shift: d.fxShift, ease: d.fxEase, heroTime: d.fxHeroTime, growTime: d.fxGrowTime });
})();
