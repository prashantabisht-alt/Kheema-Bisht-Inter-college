/*! Kheema Bisht Inter College: Dusk, living forms (forms.js)
 *
 * Used on admissions, contact and fees, after main.js and core.js:
 *   <script src="../assets/js/dusk/forms.js" defer></script>
 * The look lives in theme-c-g3.css. This file only keeps state in step:
 *   - aria-invalid="true" on a field once the visitor has left it invalid
 *     (blur) or the browser has refused the form (invalid). It is removed as
 *     soon as the field is valid again. No message, label or field is added.
 *   - The submit button becomes the progress bar when a submit really goes ahead
 *     (family.js and main.js run first and may cancel it). The form is sent in the
 *     background; the tick appears only after the form service has said yes. If the
 *     service refuses the background post, the form is sent the ordinary way. If the
 *     internet fails, nothing is lost: the text stays and the visitor is told.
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

  /* ---------- the button that shows its progress ---------- */
  function tr(en, hi) { return d.documentElement.lang === 'hi' ? hi : en; }
  function say(form, btn, text, bad) {
    var p = form.querySelector('.kb-send-note');
    if (!p) {
      p = d.createElement('p');
      p.className = 'kb-send-note';
      p.setAttribute('role', 'status');
      btn.insertAdjacentElement('afterend', p);
    }
    p.classList.toggle('is-bad', !!bad);
    p.textContent = text;
  }
  function face(btn, state, label) {
    btn.classList.toggle('is-sending', state === 'sending');
    btn.classList.toggle('is-sent', state === 'sent');
    btn.querySelector('.kb-send-label').textContent = label;
  }
  function rest(form, btn) {
    if (!btn.kbLabel) return;
    btn.classList.remove('is-sending', 'is-sent');
    btn.textContent = btn.kbLabel[d.documentElement.lang] || btn.kbLabel.now;
    btn.style.minWidth = '';
    btn.disabled = false;
    btn.kbLabel = null;
    form.removeAttribute('aria-busy');
  }
  function send(form, btn, e) {
    var url = form.getAttribute('action') || '';
    if (!w.fetch || !w.FormData || !/^https?:/.test(url)) return; /* the ordinary way */
    e.preventDefault();
    if (btn.kbLabel) return;
    var fd = new FormData(form), ctl = w.AbortController ? new AbortController() : null,
      timer = w.setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
    btn.kbLabel = { now: btn.textContent };
    btn.kbLabel[d.documentElement.lang] = btn.textContent;
    btn.style.minWidth = btn.offsetWidth + 'px';
    btn.innerHTML = '<span class="kb-send-bar" aria-hidden="true"></span><svg class="kb-send-tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path pathLength="1" d="M5 12.5l4.6 4.5L19 7.5"/></svg><span class="kb-send-label"></span>';
    void btn.offsetWidth;
    face(btn, 'sending', tr('Sending…', 'भेज रहे हैं…'));
    btn.disabled = true;
    form.setAttribute('aria-busy', 'true');
    say(form, btn, '');
    w.fetch(url, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined }).then(function (r) {
      w.clearTimeout(timer);
      if (!r.ok) { form.submit(); return; }
      face(btn, 'sent', tr('Sent', 'भेज दिया'));
      if (form.id === 'admission-form') { w.setTimeout(function () { w.location.assign('admission-success'); }, motion ? 1000 : 500); return; }
      form.reset();
      say(form, btn, tr('Your message has been sent. We will reply within 24 hours on school days.', 'आपका संदेश भेज दिया गया है। हम स्कूल के कार्य दिवसों में 24 घंटे के भीतर जवाब देंगे।'));
      w.setTimeout(function () { rest(form, btn); }, 4000);
    }, function () {
      w.clearTimeout(timer);
      rest(form, btn);
      say(form, btn, tr('We could not confirm that this was sent. Your details are still here. Check your internet and try again, or call 97616 21360.', 'भेजने की पुष्टि नहीं हो सकी। आपकी जानकारी यहीं है। इंटरनेट जाँचकर दोबारा भेजें, या 97616 21360 पर फ़ोन करें।'), true);
      btn.focus();
    });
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
      send(form, btn, e);
      if (motion && android && form.id !== 'fee-form' && w.navigator.vibrate) {
        try { w.navigator.vibrate(8); } catch (x) {}
      }
    });
  });

  w.addEventListener('pageshow', function () {
    Array.prototype.forEach.call(d.querySelectorAll('form.form input[type="tel"]'), tel);
    Array.prototype.forEach.call(forms, function (form) { var b = form.querySelector('button[type="submit"]'); if (b) rest(form, b); });
  });
})(window, document);
