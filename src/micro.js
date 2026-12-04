// Micro-interactions. Each one is small, answers something the person did,
// and switches off under prefers-reduced-motion.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Header: steps aside while reading down, returns the moment you scroll up. */
export function headerAutoHide(lenis, reduce) {
  const header = $('.header');
  let last = 0;
  lenis.on('scroll', ({ scroll }) => {
    if (document.querySelector('.bag:not([hidden])')) return;
    const down = scroll > last + 2;
    const up = scroll < last - 2;
    if (scroll < 120 || up) header.classList.remove('is-away');
    else if (down && !reduce) header.classList.add('is-away');
    header.classList.toggle('is-scrolled', scroll > 8);
    last = scroll;
  });
}

/* Nav: the link of the section in view carries the line. */
export function activeNav() {
  const links = $$('.header__nav a');
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const a = map.get(en.target.id);
      if (!a) return;
      if (en.isIntersecting) { links.forEach((l) => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
      else if (a.getAttribute('aria-current')) a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
}

/* Images settle into their frames once, as they arrive. */
export function imageReveal(reduce) {
  if (reduce) return () => {};
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  const scan = (root = document) => {
    $$('.story__img, .card__visual, .process__frame, .box__case, .art__next-img', root).forEach((el) => el.classList.add('reveal-img'));
    $$('.reveal-img:not(.is-in)', root).forEach((el) => io.observe(el));
  };
  scan();
  return scan;
}

/* Questions: open and close with a measured height, not a jump. */
export function smoothDetails(reduce) {
  document.addEventListener('click', (e) => {
    const summary = e.target.closest('.qa summary');
    if (!summary || reduce) return;
    const d = summary.parentElement;
    const body = $('p', d);
    e.preventDefault();
    if (d.dataset.busy) return;
    d.dataset.busy = '1';
    if (!d.open) {
      d.open = true;
      const h = body.offsetHeight;
      body.animate([{ height: '0px', opacity: 0, transform: 'translateY(-6px)' }, { height: `${h}px`, opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.7,.1,1)' })
        .onfinish = () => delete d.dataset.busy;
    } else {
      const h = body.offsetHeight;
      body.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.4,0,.2,1)' })
        .onfinish = () => { d.open = false; delete d.dataset.busy; };
    }
  });
}

/* Compare: the column under the pointer lifts; bars grow when the table arrives. */
export function compareTable(reduce) {
  const table = $('.compare__table');
  table.addEventListener('pointerover', (e) => {
    const cell = e.target.closest('td, thead th');
    $$('.is-col', table).forEach((c) => c.classList.remove('is-col'));
    if (!cell || cell.cellIndex === 0) return;
    const i = cell.cellIndex;
    $$('tr', table).forEach((tr) => tr.cells[i]?.classList.add('is-col'));
  });
  table.addEventListener('pointerleave', () => $$('.is-col', table).forEach((c) => c.classList.remove('is-col')));
  if (reduce) { table.classList.add('is-in'); return; }
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { table.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.25 });
  io.observe(table);
}

/* Carousel: drag it with a mouse like a touch surface; it settles on the nearest card. */
export function dragScroll(track, settle) {
  let down = false; let x0 = 0; let s0 = 0; let moved = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button, a')) return;
    down = true; moved = false; x0 = e.clientX; s0 = track.scrollLeft;
    track.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 4) moved = true;
    track.scrollLeft = s0 - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    track.classList.remove('is-dragging');
    if (moved) settle();
  });
  track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}

/* Steep: a quiet square ring marks where you pressed. */
export function pressMark(section, reduce) {
  if (reduce) return;
  section.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a') && !e.target.closest('.steep__hold')) return;
    const r = section.getBoundingClientRect();
    const m = document.createElement('span');
    m.className = 'press-mark';
    m.style.left = `${e.clientX - r.left}px`;
    m.style.top = `${e.clientY - r.top}px`;
    section.appendChild(m);
    m.addEventListener('animationend', () => m.remove());
  });
}

/* Buttons that confirm: a tick is drawn, then the label comes back. */
export const TICK = '<svg class="tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';

/* Copy link, with a confirmation that says exactly what happened. */
export function copyLink(btn) {
  const label = $('span', btn);
  const original = label.textContent;
  const done = () => {
    btn.classList.add('is-done');
    label.innerHTML = `${TICK}${btn.dataset.copied}`;
    setTimeout(() => { btn.classList.remove('is-done'); label.textContent = original; }, 1800);
  };
  try { navigator.clipboard.writeText(location.href).then(done, done); } catch { done(); }
}
