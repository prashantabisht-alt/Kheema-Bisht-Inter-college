/* KBFX magnetic: magnetic buttons + odometer counters. Vanilla JS, no libraries.
 *
 * Include once, deferred, BEFORE main.js:
 *   <script src="/assets/js/fx/magnetic.js" defer></script>
 *
 * MAGNETIC BUTTONS: put data-fx="magnetic" on a button/link, or on a container
 * (its .btn-primary and [data-fx-magnet] children are enhanced).
 *   data-fx-pull="8"      max pull toward the pointer, px
 *   data-fx-reach="80"    how far outside the button the pull starts, px
 *   data-fx-sweep="rgba(255,255,255,.2)"  hover fill colour, or "none"
 *   data-fx-target=".btn-primary,[data-fx-magnet]"  selector used on containers
 * Uses the CSS `translate` property, so theme `transform` hover lifts still work.
 *
 * ODOMETER COUNTERS: <p class="stat-value" data-fx="odometer">1,800+</p>
 * Digits roll like a mechanical counter when 40% of it scrolls into view.
 * The real text stays in a visually hidden span; the rolling copy is aria-hidden;
 * at the end the element's original markup is put back exactly.
 *   data-fx-duration="1500"  roll time of the leftmost digit, ms
 *   data-fx-stagger="160"    extra time per digit to the right, ms
 *   data-fx-turns="2"        extra full turns of the last digit
 *   data-fx-value="1,800+"   text to show (default: the element's own text)
 * Elements still using main.js counters (data-counter + data-counter-key, text
 * "0") are taken over: value read from SITE_CONFIG.counters, data-counter removed.
 *
 * API: KBFX.magnetic.init(el, opts) / destroy(el?)   (opts = {pull, reach, ...})
 *      KBFX.odometer.init(el, opts) / destroy(el?)
 * Reduced motion: no pull, no roll (hover tint appears without movement).
 */
(function () {
  var W = window, D = document, KB = (W.KBFX = W.KBFX || {});
  var RM = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)");
  var still = function () { return !!(RM && RM.matches); };
  var num = function (v, d) { v = parseFloat(v); return isFinite(v) ? v : d; };
  function opt(el, o, k) { return o && o[k] != null ? o[k] : el.getAttribute("data-fx-" + k); }

  function css() {
    if (D.getElementById("kbfx-mag-css")) return;
    var s = D.createElement("style");
    s.id = "kbfx-mag-css";
    s.textContent =
      ".kbfx-mag{isolation:isolate}" +
      ".kbfx-sw{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1}" +
      ".kbfx-sw i{position:absolute;left:var(--x);top:var(--y);width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);border-radius:50%;background:var(--c);transform:scale(0);opacity:0;transition:transform .6s cubic-bezier(.2,.7,.2,1),opacity .4s}" +
      ".kbfx-on>.kbfx-sw i{transform:scale(1);opacity:1}" +
      ".kbfx-sr{position:absolute!important;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
      ".kbfx-col{display:inline-block;position:relative;clip-path:inset(0 -50%)}" +
      ".kbfx-col>b{visibility:hidden;font:inherit}" +
      ".kbfx-strip{position:absolute;left:0;right:0;top:0;text-align:center;will-change:transform}" +
      ".kbfx-strip>span{display:block}" +
      "@media (prefers-reduced-motion:reduce){.kbfx-sw i{transition:none;transform:scale(1)}}";
    D.head.appendChild(s);
  }

  /* ---------------- magnetic buttons ---------------- */
  var items = [], seen = new Set(), px = -1e4, py = -1e4, raf = 0, on = false, io;

  function tick() {
    raf = 0;
    var moving = false, k, it, r, i;
    for (i = 0; i < items.length; i++) { /* reads first */
      it = items[i];
      it.tx = it.ty = 0;
      if (!on || !seen.has(it.el) || still()) continue;
      r = it.el.getBoundingClientRect();
      var w = r.width / 2, h = r.height / 2;
      var dx = px - (r.left - it.x + w), dy = py - (r.top - it.y + h);
      var ex = Math.max(Math.abs(dx) - w, 0), ey = Math.max(Math.abs(dy) - h, 0);
      var f = 1 - Math.sqrt(ex * ex + ey * ey) / it.reach;
      if (f <= 0) continue;
      f = f * f * (3 - 2 * f); /* smoothstep falloff */
      it.tx = Math.max(-1, Math.min(1, dx / (w + it.reach / 2))) * it.pull * f;
      it.ty = Math.max(-1, Math.min(1, dy / (h + it.reach / 2))) * it.pull * f;
    }
    for (i = 0; i < items.length; i++) { /* then writes */
      it = items[i];
      it.vx = (it.vx + (it.tx - it.x) * 0.16) * 0.74;
      it.vy = (it.vy + (it.ty - it.y) * 0.16) * 0.74;
      it.x += it.vx; it.y += it.vy;
      k = Math.abs(it.vx) + Math.abs(it.vy) + Math.abs(it.tx - it.x) + Math.abs(it.ty - it.y);
      if (k < 0.02) { it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0; } else moving = true;
      it.el.style.translate = it.x || it.y ? it.x.toFixed(2) + "px " + it.y.toFixed(2) + "px" : "";
    }
    if (moving && !D.hidden) go();
  }
  /* Stay asleep while nothing can move: reduced motion, or no enhanced button on screen, and none displaced. */
  function busy() { for (var i = 0; i < items.length; i++) if (items[i].x || items[i].y || items[i].vx || items[i].vy) return true; return false; }
  function go() { if (!raf && items.length && (busy() || (seen.size && !still()))) raf = requestAnimationFrame(tick); }
  function move(e) {
    if (e.type === "pointerup" || e.type === "pointercancel") { if (e.pointerType !== "mouse") on = false; }
    else { px = e.clientX; py = e.clientY; on = true; }
    go();
  }
  function off() { on = false; go(); }
  var EV = ["pointermove", "pointerdown", "pointerup", "pointercancel"];
  function listen(add) {
    var m = add ? "addEventListener" : "removeEventListener", P = { passive: true };
    EV.forEach(function (t) { W[m](t, move, P); });
    W[m]("scroll", go, P); W[m]("blur", off); D.documentElement[m]("mouseleave", off);
  }

  function enter(e) {
    var it = this.__kbfx, r = this.getBoundingClientRect();
    if (!it || !it.sw) return;
    var s = it.sw.firstChild.style;
    s.setProperty("--x", e.clientX - r.left + "px");
    s.setProperty("--y", e.clientY - r.top + "px");
    s.setProperty("--d", 2.2 * Math.hypot(r.width, r.height) + "px");
    clearTimeout(it.t); this.classList.add("kbfx-on");
  }
  function leave(e) {
    var el = this, it = el.__kbfx;
    if (!it || (e.type === "pointerup" && e.pointerType === "mouse")) return;
    clearTimeout(it.t);
    it.t = setTimeout(function () { el.classList.remove("kbfx-on"); }, e.pointerType === "mouse" ? 0 : 260);
  }

  function addBtn(el, o) {
    if (el.__kbfx) return;
    var it = { el: el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0,
      pull: num(o.pull, 8), reach: Math.max(num(o.reach, 80), 1) };
    var c = o.sweep || "rgba(255,255,255,.2)";
    if (c !== "none") {
      it.sw = D.createElement("span");
      it.sw.className = "kbfx-sw";
      it.sw.setAttribute("aria-hidden", "true");
      it.sw.innerHTML = "<i></i>";
      it.sw.firstChild.style.setProperty("--c", c);
      if (getComputedStyle(el).position === "static") { el.style.position = "relative"; it.pos = 1; }
      el.appendChild(it.sw);
    }
    el.__kbfx = it;
    el.classList.add("kbfx-mag");
    el.addEventListener("pointerenter", enter, { passive: true });
    el.addEventListener("pointerleave", leave, { passive: true });
    el.addEventListener("pointerup", leave, { passive: true });
    if (!items.length) listen(true);
    items.push(it);
    io ? io.observe(el) : seen.add(el);
  }

  KB.magnetic = {
    init: function (host, o) {
      css();
      o = o || {};
      var x = {}, sel;
      ["pull", "reach", "sweep", "target"].forEach(function (k) { x[k] = opt(host, o, k); });
      if (!io && W.IntersectionObserver) io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); });
      });
      sel = x.target || ".btn-primary,[data-fx-magnet]";
      var list = host.matches("a,button,.btn,[data-fx-magnet]") ? [host] : host.querySelectorAll(sel);
      Array.prototype.forEach.call(list, function (el) { addBtn(el, x); });
    },
    destroy: function (host) {
      items = items.filter(function (it) {
        var el = it.el;
        if (host && host !== el && !host.contains(el)) return true;
        if (it.sw) it.sw.remove();
        if (it.pos) el.style.position = "";
        el.style.translate = "";
        el.classList.remove("kbfx-mag", "kbfx-on");
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("pointerup", leave);
        if (io) io.unobserve(el);
        seen.delete(el); delete el.__kbfx;
        return false;
      });
      if (!items.length) listen(false);
    }
  };
  D.addEventListener("visibilitychange", go);

  /* ---------------- odometer counters ---------------- */
  var odos = [], oio;
  function roll(o) {
    if (o.done) return;
    if (D.hidden) { D.addEventListener("visibilitychange", function f() { D.removeEventListener("visibilitychange", f); roll(o); }); return; }
    o.done = 1;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var end = 0;
      o.strips.forEach(function (s, i) {
        var t = o.dur + i * o.stag; end = Math.max(end, t);
        s.el.style.transition = "transform " + t + "ms cubic-bezier(.2,.8,.2,1)";
        s.el.style.transform = "translateY(" + (-100 * (s.n - 1) / s.n) + "%)";
      });
      o.t = setTimeout(function () { restore(o); }, end + 80);
    }); });
  }
  function restore(o) { clearTimeout(o.t); if (o.el.__kbodo) { o.el.innerHTML = o.html; delete o.el.__kbodo; } }

  KB.odometer = {
    init: function (el, op) {
      if (el.__kbodo) return;
      css();
      var C = W.SITE_CONFIG && W.SITE_CONFIG.counters, key = el.getAttribute("data-counter-key");
      var txt = opt(el, op, "value") || el.textContent.trim();
      if (!/[1-9]/.test(txt) && key && C && isFinite(C[key])) {
        txt = Number(C[key]).toLocaleString();
        el.removeAttribute("data-counter");
        el.textContent = txt;
      }
      if (!/\d/.test(txt) || still()) return;
      var o = { el: el, html: el.innerHTML, strips: [], dur: num(opt(el, op, "duration"), 1500),
        stag: num(opt(el, op, "stagger"), 160) };
      var turns = num(opt(el, op, "turns"), 2), digits = txt.replace(/\D/g, "").length, pos = 0;
      var vis = D.createElement("span"), sr = D.createElement("span");
      sr.className = "kbfx-sr"; sr.textContent = txt;
      vis.setAttribute("aria-hidden", "true");
      txt.split("").forEach(function (ch) {
        if (!/\d/.test(ch)) { vis.appendChild(D.createTextNode(ch)); return; }
        var d = +ch, extra = Math.max(0, turns - (digits - 1 - pos++)), n = extra * 10 + d + 1, h = "";
        for (var k = 0; k < n; k++) h += "<span>" + (k % 10) + "</span>";
        var col = D.createElement("span");
        col.className = "kbfx-col";
        col.innerHTML = "<b>" + d + "</b><span class=\"kbfx-strip\">" + h + "</span>";
        vis.appendChild(col);
        o.strips.push({ el: col.lastChild, n: n });
      });
      el.textContent = "";
      el.appendChild(sr); el.appendChild(vis);
      el.__kbodo = o; odos.push(o);
      if (!W.IntersectionObserver) return roll(o);
      if (!oio) oio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { oio.unobserve(e.target); if (e.target.__kbodo) roll(e.target.__kbodo); }
        });
      }, { threshold: 0.4 });
      oio.observe(el);
    },
    destroy: function (el) {
      odos = odos.filter(function (o) {
        if (el && el !== o.el) return true;
        if (oio) oio.unobserve(o.el);
        restore(o); return false;
      });
    }
  };

  function boot() {
    D.querySelectorAll('[data-fx~="magnetic"]').forEach(function (el) { KB.magnetic.init(el); });
    D.querySelectorAll('[data-fx~="odometer"]').forEach(function (el) { KB.odometer.init(el); });
  }
  D.readyState === "loading" ? D.addEventListener("DOMContentLoaded", boot) : boot();
})();
