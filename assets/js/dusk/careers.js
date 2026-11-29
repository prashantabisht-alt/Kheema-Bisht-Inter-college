/*! Kheema Bisht Inter College: Dusk, the Careers page (careers.js)
 *
 * Load at the end of <body>, before the deferred scripts, without defer:
 *   <script src="../assets/js/dusk/careers.js"></script>
 * so the page text is in the visitor's language at the first paint. It also
 * works deferred. Pairs with assets/css/theme-c-careers.css. Works without core.js.
 *
 * WHAT IT DOES
 *   language   main.js has no words for this page, so this file carries its own
 *              English and Hindi. [data-cr] = text, [data-cr-ph] = placeholder.
 *              Applied at start, on kb:lang, on any <html lang> change, and when
 *              site-lang changes in another tab.
 *   window     four panes light as the four parts of the form are done; the
 *              fanlight lamp lights when the application is ready to send.
 *   follower   .cr-mini, a small copy of the window in the corner of the form
 *              card, carries the same states. It shows while the large window
 *              is out of view, so the panes are seen to light on a phone too.
 *   checks     friendly messages under a field once it has been left (blur) or
 *              on submit: name, phone (10 digits), email, position, years,
 *              resume type (.pdf .doc .docx) and size (5 MB).
 *   send       fetch POST to SITE_CONFIG.contactFormEndpoint (Formspree) with the
 *              resume. If that fails, the text alone is sent again and the
 *              applicant is asked to email or WhatsApp the resume.
 *   other way  the email and WhatsApp buttons carry the applicant's name.
 */
(function (w, d) {
  'use strict';
  var form = d.getElementById('careers-form');
  if (!form) return;

  var root = d.documentElement, booted = d.readyState !== 'loading',
    MAX = 5 * 1024 * 1024, EXT = /\.(pdf|docx?)$/i,
    SUBJECT = 'Job application (website)';

  var T = {
    en: {
      title: 'Careers',
      lede: 'Would you like to teach or work at our school? We would be glad to hear from you.',
      applyNow: 'Apply now',
      kicker: 'Join our team',
      introTitle: 'Work with us',
      intro1: 'Good teachers and caring staff are the heart of a school. If you enjoy working with children and want to grow with us, please send us your details.',
      intro2: 'Fill in the form below and attach your resume. You can also send your resume by email or on WhatsApp.',
      roleTeacher: 'Teacher',
      roleTeacherText: 'Any subject, any class from Nursery to Class XII.',
      roleStaff: 'Non-teaching staff',
      roleStaffText: 'Office, support and other work that keeps the school running.',
      roleOther: 'Other',
      roleOtherText: 'Tell us how you would like to help.',
      roleApply: 'Apply',
      formKicker: 'Application form',
      formTitle: 'Apply for a job',
      reqNote: 'Fields marked * are required.',
      lampTitle: 'Light the window',
      lampCopy: 'Every part of the form you complete lights a pane. The lamp at the top comes on when your application is ready to send.',
      altTitle: 'Send your resume another way',
      altCopy1: 'You can email your resume to',
      altCopy2: 'or send it on WhatsApp to',
      altEmail: 'Email your resume',
      altWa: 'Send on WhatsApp',
      set1: 'About you',
      set2: 'The job',
      set3: 'Your experience',
      set4: 'Resume and message',
      nameLabel: 'Full name',
      namePh: 'Your full name',
      phoneLabel: 'Phone number',
      phonePh: '10-digit mobile number',
      emailLabel: 'Email',
      positionLabel: 'Position applied for',
      positionPick: 'Choose a position',
      subjectsLabel: 'Subjects and classes you can teach',
      subjectsPh: 'e.g. Maths and Science, Classes VI to X',
      qualLabel: 'Highest qualification',
      qualPh: 'e.g. M.Sc., B.Ed.',
      yearsLabel: 'Years of experience',
      yearsPh: 'e.g. 3',
      schoolLabel: 'Current or last school',
      schoolPh: 'Name of the school or workplace',
      resumeLabel: 'Resume (PDF or Word, up to 5 MB)',
      dropText: 'Choose a file or drop it here',
      resumeHint: 'If the file does not upload, you can send it by email or on WhatsApp instead.',
      remove: 'Remove',
      messageLabel: 'Message',
      messagePh: 'A few lines about yourself (optional)',
      submit: 'Send application',
      sending: 'Sending…',
      errName: 'Please enter your full name.',
      errPhoneReq: 'Please enter your phone number.',
      errPhone: 'Please enter a 10-digit mobile number, using digits only.',
      errEmail: 'Please check your email address.',
      errPosition: 'Please choose a position.',
      errYears: 'Please enter a number from 0 to 60.',
      errFileType: 'Please choose a PDF or Word file (.pdf, .doc or .docx).',
      errFileSize: 'This file is larger than 5 MB. Please choose a smaller file, or send it by email.',
      errForm: 'Please check the fields marked in red.',
      errSendTitle: 'We could not send your application.',
      errSendCopy: 'Please check your internet connection and try again. Your details are still in the form. You can also send them by email or on WhatsApp.',
      doneTitle: 'Thank you, {name}.',
      doneTitleNoName: 'Thank you.',
      doneCopy: 'Your application has been sent to the school. Thank you for your interest in working with us.',
      doneNoFile: 'Your resume could not be attached here. Please also send it by email or on WhatsApp.',
      doneSendLater: 'If you have a resume, you can send it by email or on WhatsApp.',
      doneAlso: 'If you like, you can also send your resume by email or on WhatsApp.',
      mailHello: 'Hello,',
      mailLine: 'I would like to apply for a job at your school. My resume is attached.',
      mailName: 'Name', mailPhone: 'Phone', mailPosition: 'Position',
      waNamed: 'Hello, my name is {name}. I would like to apply for a job{pos} at your school. I am sending my resume here.',
      waPlain: 'Hello, I would like to apply for a job{pos} at your school. I am sending my resume here.'
    },
    hi: {
      title: 'करियर',
      lede: 'क्या आप हमारे विद्यालय में पढ़ाना या काम करना चाहते हैं? हमें आपसे जुड़कर खुशी होगी।',
      applyNow: 'अभी आवेदन करें',
      kicker: 'हमारी टीम से जुड़ें',
      introTitle: 'हमारे साथ काम करें',
      intro1: 'अच्छे शिक्षक और मन से काम करने वाले कर्मचारी ही किसी विद्यालय की जान होते हैं। अगर आपको बच्चों के साथ काम करना अच्छा लगता है और आप हमारे साथ आगे बढ़ना चाहते हैं, तो अपनी जानकारी हमें भेजें।',
      intro2: 'नीचे दिया गया फ़ॉर्म भरें और अपना रिज़्यूमे (बायोडाटा) जोड़ें। आप अपना रिज़्यूमे ईमेल या व्हाट्सऐप से भी भेज सकते हैं।',
      roleTeacher: 'शिक्षक',
      roleTeacherText: 'नर्सरी से कक्षा XII तक, किसी भी विषय और कक्षा के लिए।',
      roleStaff: 'गैर-शिक्षण कर्मचारी',
      roleStaffText: 'कार्यालय, सहायता और विद्यालय चलाने से जुड़े दूसरे काम।',
      roleOther: 'अन्य',
      roleOtherText: 'हमें बताइए कि आप किस तरह जुड़ना चाहते हैं।',
      roleApply: 'आवेदन करें',
      formKicker: 'आवेदन फ़ॉर्म',
      formTitle: 'नौकरी के लिए आवेदन करें',
      reqNote: '* वाले खाने भरना ज़रूरी है।',
      lampTitle: 'खिड़की रोशन करें',
      lampCopy: 'फ़ॉर्म का हर पूरा हिस्सा खिड़की का एक शीशा रोशन करता है। आवेदन भेजने के लिए तैयार होते ही ऊपर का दीपक जल उठता है।',
      altTitle: 'रिज़्यूमे दूसरे तरीके से भेजें',
      altCopy1: 'आप अपना रिज़्यूमे इस पते पर ईमेल कर सकते हैं:',
      altCopy2: 'या इस नंबर पर व्हाट्सऐप कर सकते हैं:',
      altEmail: 'रिज़्यूमे ईमेल करें',
      altWa: 'व्हाट्सऐप पर भेजें',
      set1: 'आपके बारे में',
      set2: 'पद',
      set3: 'आपका अनुभव',
      set4: 'रिज़्यूमे और संदेश',
      nameLabel: 'पूरा नाम',
      namePh: 'आपका पूरा नाम',
      phoneLabel: 'फ़ोन नंबर',
      phonePh: '10 अंकों का मोबाइल नंबर',
      emailLabel: 'ईमेल',
      positionLabel: 'किस पद के लिए आवेदन',
      positionPick: 'पद चुनें',
      subjectsLabel: 'आप कौन से विषय और कक्षाएं पढ़ा सकते हैं',
      subjectsPh: 'जैसे गणित और विज्ञान, कक्षा VI से X',
      qualLabel: 'सबसे ऊँची योग्यता',
      qualPh: 'जैसे M.Sc., B.Ed.',
      yearsLabel: 'अनुभव (वर्षों में)',
      yearsPh: 'जैसे 3',
      schoolLabel: 'अभी का या पिछला विद्यालय',
      schoolPh: 'विद्यालय या कार्यस्थल का नाम',
      resumeLabel: 'रिज़्यूमे (PDF या Word, अधिकतम 5 MB)',
      dropText: 'फ़ाइल चुनें या यहाँ छोड़ें',
      resumeHint: 'अगर फ़ाइल अपलोड न हो, तो आप इसे ईमेल या व्हाट्सऐप से भेज सकते हैं।',
      remove: 'हटाएँ',
      messageLabel: 'संदेश',
      messagePh: 'अपने बारे में कुछ पंक्तियाँ (वैकल्पिक)',
      submit: 'आवेदन भेजें',
      sending: 'भेजा जा रहा है…',
      errName: 'कृपया अपना पूरा नाम लिखें।',
      errPhoneReq: 'कृपया अपना फ़ोन नंबर लिखें।',
      errPhone: 'कृपया 10 अंकों का मोबाइल नंबर लिखें, केवल अंकों में।',
      errEmail: 'कृपया अपना ईमेल पता जाँचें।',
      errPosition: 'कृपया एक पद चुनें।',
      errYears: 'कृपया 0 से 60 के बीच की संख्या लिखें।',
      errFileType: 'कृपया PDF या Word फ़ाइल चुनें (.pdf, .doc या .docx)।',
      errFileSize: 'यह फ़ाइल 5 MB से बड़ी है। कृपया छोटी फ़ाइल चुनें या इसे ईमेल से भेजें।',
      errForm: 'कृपया लाल रंग से चिह्नित खाने जाँचें।',
      errSendTitle: 'आपका आवेदन नहीं भेजा जा सका।',
      errSendCopy: 'कृपया अपना इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें। आपकी जानकारी फ़ॉर्म में बनी हुई है। आप इसे ईमेल या व्हाट्सऐप से भी भेज सकते हैं।',
      doneTitle: 'धन्यवाद, {name}।',
      doneTitleNoName: 'धन्यवाद।',
      doneCopy: 'आपका आवेदन विद्यालय को भेज दिया गया है। हमारे साथ काम करने में रुचि दिखाने के लिए धन्यवाद।',
      doneNoFile: 'आपका रिज़्यूमे यहाँ से नहीं जुड़ सका। कृपया उसे ईमेल या व्हाट्सऐप से भी भेजें।',
      doneSendLater: 'अगर आपके पास रिज़्यूमे है, तो उसे ईमेल या व्हाट्सऐप से भेज सकते हैं।',
      doneAlso: 'चाहें तो अपना रिज़्यूमे ईमेल या व्हाट्सऐप से भी भेज सकते हैं।',
      mailHello: 'नमस्ते,',
      mailLine: 'मुझे आपके विद्यालय में नौकरी के लिए आवेदन करना है। मेरा रिज़्यूमे साथ में है।',
      mailName: 'नाम', mailPhone: 'फ़ोन', mailPosition: 'पद',
      waNamed: 'नमस्ते, मेरा नाम {name} है। मुझे आपके विद्यालय में नौकरी{pos} के लिए आवेदन करना है। मेरा रिज़्यूमे इसी चैट में भेजा जा रहा है।',
      waPlain: 'नमस्ते, मुझे आपके विद्यालय में नौकरी{pos} के लिए आवेदन करना है। मेरा रिज़्यूमे इसी चैट में भेजा जा रहा है।'
    }
  };
  var POS_KEY = { 'Teacher': 'roleTeacher', 'Non-teaching staff': 'roleStaff', 'Other': 'roleOther' };

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function C() { return w.SITE_CONFIG || {}; }
  /* before main.js has run (this file is read as the page is parsed) the stored choice decides */
  function lang() {
    if (booted && (root.lang === 'hi' || root.lang === 'en')) return root.lang;
    try { return w.localStorage.getItem('site-lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; }
  }
  function t(k) { var L = T[lang()]; return L[k] != null ? L[k] : (T.en[k] || ''); }
  function motion() { return !(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function real(v) { return typeof v === 'string' && /^https?:\/\//.test(v) && !/[\[\]]|X{4,}/.test(v); }

  var F = {
    name: $('#cr-name'), phone: $('#cr-phone'), email: $('#cr-email'), position: $('#cr-position'),
    subjects: $('#cr-subjects'), qual: $('#cr-qual'), years: $('#cr-years'), school: $('#cr-school'),
    resume: $('#cr-resume'), message: $('#cr-message')
  };
  var lamp = $('#cr-lamp'), card = $('.cr-form-card'), mini = $('.cr-mini'), alertBox = $('.cr-alert', form),
    done = $('.cr-done'), btn = $('.cr-submit', form), fileBox = $('.cr-file', form),
    chip = $('.cr-file-chip', form), drop = $('.cr-drop', form),
    touched = {}, busy = false, wasLit = -1, state = { alert: null, done: null };
  /* the large window and its follower always change together */
  function windows(sel) { return $$('#cr-lamp ' + sel).concat($$('.cr-mini ' + sel)); }
  function setLit(n) { [lamp, mini].forEach(function (el) { if (el) el.style.setProperty('--lit', n); }); }

  /* ---------- checks ---------- */
  function phoneDigits(v) {
    var x = v.replace(/[\s\-().]/g, '');
    if (!/^\+?\d+$/.test(x)) return null;
    x = x.replace(/^\+/, '');
    if (x.length === 12 && x.indexOf('91') === 0) x = x.slice(2);
    else if (x.length === 11 && x.charAt(0) === '0') x = x.slice(1);
    return x.length === 10 ? x : null;
  }
  function file() { return F.resume && F.resume.files && F.resume.files[0] || null; }
  var CHECK = {
    name: function (v) { return v.trim().length < 2 ? 'errName' : ''; },
    phone: function (v) { return !v.trim() ? 'errPhoneReq' : phoneDigits(v) ? '' : 'errPhone'; },
    email: function (v) { return v.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'errEmail' : ''; },
    position: function (v) { return v ? '' : 'errPosition'; },
    years: function (v, el) {
      if (el.validity && el.validity.badInput) return 'errYears';
      if (!v.trim()) return '';
      var n = Number(v);
      return isFinite(n) && n >= 0 && n <= 60 ? '' : 'errYears';
    },
    resume: function () {
      var f = file();
      if (!f) return '';
      if (!EXT.test(f.name)) return 'errFileType';
      return f.size > MAX ? 'errFileSize' : '';
    }
  };
  function errOf(k) { var el = F[k]; return CHECK[k] ? CHECK[k](el.value || '', el) : ''; }
  function paint(k) {
    var el = F[k], key = errOf(k), box = d.getElementById(el.id + '-err');
    el.setAttribute('data-cr-err', key);
    if (box) box.textContent = key ? t(key) : '';
    el.classList.toggle('is-invalid', !!key);
    if (key) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    if (k !== 'resume' && k !== 'position') el.classList.toggle('is-valid', !key && !!el.value.trim());
    if (k === 'resume') fileBox.classList.toggle('is-bad', !!key);
    return key;
  }

  /* ---------- the window ---------- */
  function filled(k) { return !!(F[k].value || '').trim(); }
  function update() {
    var ok = function (k) { return !errOf(k); },
      s1 = ok('name') && ok('phone') && ok('email'),
      s2 = ok('position'),
      s3 = (filled('qual') || filled('years') || filled('school')) && ok('years'),
      s4 = (!!file() && ok('resume')) || (filled('message') && ok('resume')),
      ready = s1 && s2 && ok('years') && ok('resume'),
      parts = [s1, s2, s3, s4], lit = ready ? 1 : 0;
    parts.forEach(function (on, i) {
      if (on) lit++;
      var set = $('.cr-set[data-set="' + (i + 1) + '"]', form);
      if (set) set.classList.toggle('is-done', on);
      windows('.cr-pane[data-pane="' + (i + 1) + '"]').forEach(function (p) { p.classList.toggle('is-on', on); });
    });
    windows('.cr-fan').forEach(function (f) { f.classList.toggle('is-on', ready); });
    setLit(lit);
    /* one ring of light from the follower each time the window gains a light */
    if (mini && wasLit >= 0 && lit > wasLit && mini.classList.contains('is-shown')) {
      mini.classList.remove('is-pulse'); void mini.offsetWidth; mini.classList.add('is-pulse');
    }
    wasLit = lit;
    form.classList.toggle('is-ready', ready);
    links();
  }

  /* ---------- email and WhatsApp ---------- */
  function posLabel() { var v = F.position.value; return v ? t(POS_KEY[v] || 'roleOther') : ''; }
  function waNumber() {
    var cfg = C(), n = String(cfg.whatsappNumber || cfg.phone || '').replace(/\D/g, '');
    if (n.length === 10) n = '91' + n;
    return n;
  }
  function links() {
    var name = F.name.value.trim().replace(/\s+/g, ' '), mail = C().email || '',
      pos = posLabel(), phone = F.phone.value.trim(), body, msg, num = waNumber();
    body = [t('mailHello'), '', t('mailLine'), ''];
    if (name) body.push(t('mailName') + ': ' + name);
    if (phone) body.push(t('mailPhone') + ': ' + phone);
    if (pos) body.push(t('mailPosition') + ': ' + pos);
    msg = t(name ? 'waNamed' : 'waPlain').replace('{name}', name).replace('{pos}', pos ? ' (' + pos + ')' : '');
    $$('.cr-mail').forEach(function (a) {
      if (!mail) return;
      a.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Job application' + (name ? ' - ' + name : '')) +
        '&body=' + encodeURIComponent(body.join('\n'));
    });
    $$('.cr-wa').forEach(function (a) { if (num) a.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg); });
  }

  /* ---------- language ---------- */
  function applyLang() {
    $$('[data-cr]').forEach(function (el) { var v = t(el.getAttribute('data-cr')); if (v && el.textContent !== v) el.textContent = v; });
    $$('[data-cr-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-cr-ph'))); });
    var crumb = $('.breadcrumbs li[aria-current="page"]');
    if (crumb) crumb.textContent = t('title');
    Object.keys(F).forEach(function (k) {
      var key = F[k].getAttribute('data-cr-err'), box = d.getElementById(F[k].id + '-err');
      if (box && key) box.textContent = t(key);
    });
    if (busy) $('.cr-submit-label', form).textContent = t('sending');
    if (state.alert) showAlert(state.alert, true);
    if (state.done) showDone(state.done, true);
    links();
  }
  var lastLang = null;
  function onLang() { var l = lang(); if (l === lastLang) return; lastLang = l; applyLang(); }

  /* ---------- resume field ---------- */
  function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function fileChanged() {
    var f = file();
    fileBox.classList.toggle('has-file', !!f);
    chip.hidden = !f;
    if (f) { $('.cr-file-name', chip).textContent = f.name; $('.cr-file-size', chip).textContent = size(f.size); }
    touched.resume = true;
    paint('resume');
    update();
  }

  /* ---------- alerts and the done state ---------- */
  function showAlert(kind, quiet) {
    state.alert = kind;
    var send = kind === 'send';
    $('.cr-alert-title', alertBox).textContent = t(send ? 'errSendTitle' : 'errForm');
    $('.cr-alert-copy', alertBox).textContent = send ? t('errSendCopy') : '';
    $('.cr-alert-buttons', alertBox).hidden = !send;
    alertBox.hidden = false;
    if (!quiet && send) { alertBox.setAttribute('tabindex', '-1'); alertBox.focus(); }
  }
  function hideAlert() { state.alert = null; alertBox.hidden = true; }
  function showDone(kind, quiet) {
    state.done = kind;
    var name = F.name.value.trim().replace(/\s+/g, ' '), note = $('.cr-done-note', done);
    $('.cr-done-title', done).textContent = name ? t('doneTitle').replace('{name}', name) : t('doneTitleNoName');
    /* the buttons stay on every success: a form service may accept the post and still drop the file */
    note.textContent = t(kind === 'nofile' ? 'doneNoFile' : kind === 'none' ? 'doneSendLater' : 'doneAlso');
    note.classList.toggle('is-soft', kind === 'file');
    note.hidden = false;
    $('.cr-done-buttons', done).hidden = false;
    if (quiet) return;
    form.hidden = true;
    done.hidden = false;
    if (lamp) lamp.classList.add('is-done');
    windows('.cr-pane').concat(windows('.cr-fan')).forEach(function (p) { p.classList.add('is-on'); });
    setLit(5);
    done.focus({ preventScroll: true });
    done.scrollIntoView({ block: 'center', behavior: motion() ? 'smooth' : 'auto' });
    petals();
  }
  function petals() {
    var KB = w.KB;
    if (!KB || !KB.load || !motion() || (KB.gate && KB.gate.lite) || !KB.once('careers-petals')) return;
    KB.load('petals').then(function (P) {
      if (!P) return;
      P.init(card, { preset: 'gold', trail: 0, count: 16 });
      setTimeout(function () {
        var m = $('.cr-done-mark', done), b = card.getBoundingClientRect(), r = m.getBoundingClientRect();
        P.burst(card, r.left - b.left + r.width / 2, r.top - b.top + r.height / 2, 16);
      }, 520);
      setTimeout(function () { P.destroy(card); }, 6000);
    }, function () {});
  }

  /* ---------- sending ---------- */
  function post(fd) {
    var ctl = w.AbortController ? new AbortController() : null, timer = ctl && setTimeout(function () { ctl.abort(); }, 45000);
    return w.fetch(C().contactFormEndpoint, {
      method: 'POST', body: fd, headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined
    }).then(function (r) { clearTimeout(timer); return r.ok; }, function () { clearTimeout(timer); return false; });
  }
  function data(withFile) {
    var fd = new FormData(form);
    fd.set('_subject', SUBJECT);
    fd.set('form_type', 'careers');
    if (!withFile) fd.delete('resume');
    return fd;
  }
  function setBusy(on) {
    busy = on;
    btn.classList.toggle('is-sending', on);
    btn.disabled = on;
    form.setAttribute('aria-busy', on ? 'true' : 'false');
    $('.cr-submit-label', form).textContent = t(on ? 'sending' : 'submit');
  }
  function send() {
    var f = file(), withFile = !!f;
    if (!real(C().contactFormEndpoint) || !w.fetch || !w.FormData) { showAlert('send'); return; }
    setBusy(true);
    post(data(withFile)).then(function (ok) {
      if (ok) return withFile ? 'file' : 'none';
      if (!withFile) return null;
      var fd = data(false);
      fd.set('resume_note', 'The resume file "' + f.name + '" could not be attached. The applicant was asked to send it by email or WhatsApp.');
      return post(fd).then(function (ok2) { return ok2 ? 'nofile' : null; });
    }).then(function (kind) {
      setBusy(false);
      if (kind) { hideAlert(); showDone(kind); } else showAlert('send');
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var hp = form.querySelector('input[name="_gotcha"]');
    if (hp && hp.value) { showDone('file'); return; }
    var first = null;
    ['name', 'phone', 'email', 'position', 'years', 'resume'].forEach(function (k) {
      touched[k] = true;
      if (paint(k) && !first) first = F[k];
    });
    update();
    if (first) {
      showAlert('form', true);
      first.focus();
      return;
    }
    hideAlert();
    send();
  });

  /* ---------- wiring ---------- */
  Object.keys(F).forEach(function (k) {
    var el = F[k];
    if (!el || k === 'resume') return;
    el.addEventListener('input', function () {
      if (touched[k]) paint(k);
      if (state.alert === 'form' && !$$('.is-invalid', form).length) hideAlert();
      update();
    });
    el.addEventListener('change', function () { touched[k] = true; paint(k); update(); });
    el.addEventListener('blur', function () {
      if (!el.value && !touched[k]) return; /* passing through an empty field is not an error yet */
      touched[k] = true; paint(k);
    });
  });
  F.resume.addEventListener('change', fileChanged);
  $('.cr-file-remove', form).addEventListener('click', function () {
    F.resume.value = '';
    fileChanged();
    F.resume.focus();
  });
  ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function () { drop.classList.add('is-over'); }); });
  ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function () { drop.classList.remove('is-over'); }); });

  /* the three kinds of work choose the position and take the visitor to the form */
  function pickCards() {
    $$('.cr-role').forEach(function (c) { c.classList.toggle('is-picked', c.getAttribute('data-position') === F.position.value); });
  }
  F.position.addEventListener('change', pickCards);
  $$('.cr-role').forEach(function (c) {
    c.addEventListener('click', function (e) {
      e.preventDefault();
      F.position.value = c.getAttribute('data-position');
      touched.position = true;
      paint('position'); pickCards(); update();
      var target = d.getElementById('apply');
      if (target) target.scrollIntoView({ behavior: motion() ? 'smooth' : 'auto', block: 'start' });
      var next = !F.name.value.trim() ? F.name : !F.phone.value.trim() ? F.phone : F.subjects;
      setTimeout(function () { next.focus({ preventScroll: true }); }, motion() ? 450 : 0);
    });
  });

  /* language now, from the stored choice, so a Hindi visitor never sees this page in English first */
  if (!booted) root.lang = lang();
  onLang();
  d.addEventListener('kb:lang', onLang);
  if (w.MutationObserver) new MutationObserver(onLang).observe(root, { attributes: true, attributeFilter: ['lang'] });
  w.addEventListener('storage', function (e) {
    if (e.key !== 'site-lang' || !e.newValue || e.newValue === root.lang) return;
    var b = d.querySelector('.lang-toggle button[data-lang="' + e.newValue + '"]');
    if (b) b.click(); else onLang();
  });

  /* once main.js and the site settings have run: contact details, the form address, the breadcrumb */
  function late() {
    var cfg = C();
    booted = true;
    $$('.cr-email-text').forEach(function (a) { if (cfg.email) { a.textContent = cfg.email; a.href = 'mailto:' + cfg.email; } });
    $$('.cr-wa-text').forEach(function (s) { if (cfg.whatsappNumber) s.textContent = cfg.whatsappNumber; });
    if (real(cfg.contactFormEndpoint)) { form.setAttribute('action', cfg.contactFormEndpoint); form.setAttribute('method', 'post'); }
    lastLang = null;
    onLang();
  }
  if (booted) late(); else d.addEventListener('DOMContentLoaded', late);

  /* the follower shows while less than three fifths of the large window is in view below the header,
     and steps back once only the foot of the form card is left on screen (it never sits on the Send button) */
  function follow() {
    if (!mini) return;
    mini.classList.add('cr-live');
    var big = lamp && $('.cr-window', lamp), away = true, room = true;
    function show() { mini.classList.toggle('is-shown', away && room); }
    if (!big || !w.IntersectionObserver) { show(); return; }
    new w.IntersectionObserver(function (es) {
      away = es[es.length - 1].intersectionRatio < 0.6; show();
    }, { rootMargin: '-66px 0px 0px 0px', threshold: [0, 0.6, 1] }).observe(big);
    new w.IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      room = e.isIntersecting || e.boundingClientRect.top > 0; show();
    }, { rootMargin: '-280px 0px 0px 0px', threshold: 0 }).observe(card);
  }

  if (lamp) lamp.classList.add('cr-live');
  follow();
  update();
  if (file()) fileChanged(); /* a file kept by the browser after Back */
})(window, document);
