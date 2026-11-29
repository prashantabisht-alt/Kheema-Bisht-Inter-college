/*! Kheema Bisht Inter College: Dusk, living forms (forms.js)
 *
 * Used on admissions, contact and fees, after main.js and core.js:
 *   <script src="../assets/js/dusk/forms.js" defer></script>
 * The look lives in theme-c-g3.css. This file only keeps state in step:
 *   - aria-invalid="true" on a field once the visitor has left it invalid
 *     (blur) or the browser has refused the form (invalid). It is removed as
 *     soon as the field is valid again. No message, label or field is added.
 *   - .is-sending on the submit button when a submit really goes ahead (main.js
 *     runs first and may cancel it: the fee form always, the others when no
 *     endpoint is set). Cleared on pageshow (Back) and after 15 s.
 *   - Android only, never under reduced motion, never on the fee form: one 8 ms
 *     buzz on the tap that sends the admission or contact form.
 *   - Phone fields (input[type=tel]) have no rule of their own, so the browser
 *     calls any text valid. The brass tick is held back (one inline custom
 *     property, --kb-tick: none) until the value is a 10-digit number; spaces,
 *     hyphens, +91 and a leading 0 are allowed. No error is raised and the
 *     field's attributes and validity are never changed.
 * Placeholders, labels, field order and required flags are never touched.
 */
(function (w, d) {
  'use strict';
  var forms = d.querySelectorAll('form.form'), FIELDS = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea',
    motion = !(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches),
    android = /Android/i.test(w.navigator.userAgent || '');
  if (!forms.length) return;

  function userInvalid(f) {
    try { return f.matches(':user-invalid'); } catch (e) { return f.hasAttribute('data-kb-touched') && !f.checkValidity(); }
  }
  function mark(f) {
    if (!f || f.closest('.hp-field') || !f.willValidate) return;
    if (userInvalid(f)) f.setAttribute('aria-invalid', 'true');
    else f.removeAttribute('aria-invalid');
  }

  /* a phone number: 10 digits, with +91 / 91 or one leading 0 allowed in front */
  function phoneOk(v) {
    var x = String(v || '').replace(/[\s\-().]/g, '');
    if (!/^\+?\d+$/.test(x)) return false;
    x = x.replace(/^\+/, '');
    if (x.length === 12 && x.indexOf('91') === 0) x = x.slice(2);
    else if (x.length === 11 && x.charAt(0) === '0') x = x.slice(1);
    return x.length === 10;
  }
  /* the tick itself is CSS (:user-valid); here it is only held back on a short number */
  function tel(f) {
    if (!f || f.type !== 'tel' || !f.style) return;
    if (!phoneOk(f.value)) { f.style.setProperty('--kb-tick', 'none'); return; }
    f.style.removeProperty('--kb-tick');
    if (!f.getAttribute('style')) f.removeAttribute('style');
  }

  Array.prototype.forEach.call(forms, function (form) {
    Array.prototype.forEach.call(form.querySelectorAll('input[type="tel"]'), tel);
    form.addEventListener('input', function (e) { tel(e.target); });
    form.addEventListener('change', function (e) { tel(e.target); });
    form.addEventListener('reset', function () {
      w.setTimeout(function () { Array.prototype.forEach.call(form.querySelectorAll('input[type="tel"]'), tel); }, 0);
    });
    form.addEventListener('focusout', function (e) {
      var f = e.target;
      if (!f.matches || !f.matches(FIELDS)) return;
      f.setAttribute('data-kb-touched', '');
      /* :user-invalid updates in the same task as the blur */
      w.setTimeout(function () { mark(f); }, 0);
    });
    /* the browser refused the form: every invalid field is now "touched" */
    form.addEventListener('invalid', function (e) {
      var f = e.target;
      if (f.closest && f.closest('.hp-field')) return;
      f.setAttribute('data-kb-touched', '');
      f.setAttribute('aria-invalid', 'true');
    }, true);
    form.addEventListener('input', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('aria-invalid')) mark(e.target); });
    form.addEventListener('change', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('aria-invalid')) mark(e.target); });

    /* registered after main.js, so its decision is already known here */
    form.addEventListener('submit', function (e) {
      var btn = form.querySelector('button[type="submit"], .btn[type="submit"]');
      if (e.defaultPrevented || !btn) return;
      btn.classList.add('is-sending');
      w.setTimeout(function () { btn.classList.remove('is-sending'); }, 15000);
      if (motion && android && form.id !== 'fee-form' && w.navigator.vibrate) {
        try { w.navigator.vibrate(8); } catch (x) {}
      }
    });
  });

  w.addEventListener('pageshow', function () {
    Array.prototype.forEach.call(d.querySelectorAll('form.form input[type="tel"]'), tel);
    Array.prototype.forEach.call(d.querySelectorAll('form.form .is-sending'), function (b) { b.classList.remove('is-sending'); });
  });
})(window, document);
