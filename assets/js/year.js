/* Our Year: open a photo large, step through them, in both languages. */
(() => {
  const all = [...document.querySelectorAll('.yr-photo')], view = document.getElementById('yr-view');
  const hi = () => document.documentElement.lang === 'hi';
  const names = () => all.forEach((b) => { b.querySelector('img').alt = hi() ? b.dataset.capHi : b.dataset.capEn; });
  names(); new MutationObserver(names).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (!view || !view.showModal) return;
  const img = view.querySelector('img'), cap = view.querySelector('p'); let at = 0, x0 = null;
  const show = (i) => { at = (i + all.length) % all.length; const b = all[at]; img.src = b.dataset.full; cap.textContent = img.alt = hi() ? b.dataset.capHi : b.dataset.capEn; };
  all.forEach((b, i) => b.addEventListener('click', () => { show(i); view.showModal(); document.documentElement.style.overflow = 'hidden'; }));
  view.addEventListener('close', () => { document.documentElement.style.overflow = ''; img.removeAttribute('src'); all[at].focus({ preventScroll: true }); all[at].scrollIntoView({ block: 'nearest' }); });
  view.querySelector('.yr-x').onclick = () => view.close();
  view.querySelector('.yr-prev').onclick = () => show(at - 1);
  view.querySelector('.yr-next').onclick = () => show(at + 1);
  view.addEventListener('click', (e) => { if (e.target === view || e.target === img) view.close(); });
  view.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  view.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  view.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1)); x0 = null; });
})();
