/* Lightweight photo viewer for archive galleries: click a photo to open it full-screen,
   browse with arrows / keyboard / swipe, close with Esc, the × button or a click outside. */
(() => {
  const galleries = document.querySelectorAll('.gallery');
  if (!galleries.length) return;

  const box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.hidden = true;
  box.innerHTML = `
    <button class="lb-close" aria-label="Close">×</button>
    <button class="lb-prev" aria-label="Previous photo">‹</button>
    <figure class="lb-fig"><img class="lb-img" alt=""><figcaption class="lb-count"></figcaption></figure>
    <button class="lb-next" aria-label="Next photo">›</button>`;
  document.body.appendChild(box);
  const img = box.querySelector('.lb-img');
  const count = box.querySelector('.lb-count');
  let items = [], i = 0, lastFocus = null;

  const show = n => {
    i = (n + items.length) % items.length;
    const a = items[i];
    img.src = a.href;
    img.alt = a.querySelector('img')?.alt || '';
    count.textContent = `${i + 1} / ${items.length}`;
    // preload neighbours
    [i + 1, i - 1].forEach(k => { const b = items[(k + items.length) % items.length]; if (b) new Image().src = b.href; });
  };
  const open = (list, n) => {
    items = list; lastFocus = document.activeElement;
    box.hidden = false; document.documentElement.classList.add('lb-open');
    show(n); box.querySelector('.lb-close').focus();
  };
  const close = () => {
    box.hidden = true; document.documentElement.classList.remove('lb-open');
    img.removeAttribute('src'); lastFocus?.focus();
  };

  galleries.forEach(g => {
    const links = [...g.querySelectorAll('a[href]')];
    links.forEach((a, n) => a.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;   // let people open in a new tab
      ev.preventDefault(); open(links, n);
    }));
  });

  box.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(i - 1); });
  box.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(i + 1); });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('lb-fig')) close(); });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(i + 1);
    else if (e.key === 'ArrowLeft') show(i - 1);
  });
  let x0 = null;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
