// Forward only the language preference and the reply view.
(() => {
  const target = new URL('https://kbic-voice.prashantabisht.workers.dev/');
  try {
    if (localStorage.getItem('site-lang') === 'hi') target.searchParams.set('lang', 'hi');
  } catch {}
  if (location.hash === '#reply') target.hash = 'reply';
  location.replace(target.href);
})();
