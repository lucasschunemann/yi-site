import { process, box, compare, journal, faq, sitemap } from './content.js';

// ctx: { lang, T, teas, esc, price, gsap, ScrollTrigger, reduce, $, $$ }

const pick = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

export function fillContent(ctx) {
  const all = { process: process[ctx.lang], box: box[ctx.lang], compare: compare[ctx.lang], journal: journal[ctx.lang], faq: faq[ctx.lang] };
  ctx.$$('[data-c]').forEach((el) => {
    const v = pick(all, el.dataset.c);
    if (typeof v === 'string') el.textContent = v;
  });
}

/* ---------- From leaf to six ---------- */

export function renderProcess(ctx) {
  const { $, esc } = ctx;
  const c = process[ctx.lang];
  $('.process__steps').innerHTML = c.steps.map((s, i) => `
    <li class="step" data-step="${i}">
      <p class="step__no">0${i + 1}</p>
      <h3 class="step__name">${esc(s.name)}</h3>
      <p class="step__text">${esc(s.text)}</p>
      <img class="step__img" src="img/${s.img}.webp" alt="" loading="lazy" />
    </li>`).join('');
  $('.process__imgs').innerHTML = c.steps.map((s, i) => `<img src="img/${s.img}.webp" alt="" ${i ? 'loading="lazy"' : ''} />`).join('');
  $('.process__dots').innerHTML = c.steps.map(() => '<li></li>').join('');
}

export function initProcess(ctx) {
  const { $, $$, reduce } = ctx;
  let active = -1;
  const set = (i) => {
    if (i === active) return;
    active = i;
    const steps = process[ctx.lang].steps;
    $$('.process__imgs img').forEach((im, j) => im.classList.toggle('is-on', j === i));
    $$('.process__dots li').forEach((d, j) => d.classList.toggle('is-on', j <= i));
    $$('.step').forEach((s, j) => s.classList.toggle('is-on', j === i));
    const han = $('.process__han');
    // The glyph thickens step by step: the leaf gains weight as it is made.
    han.textContent = steps[i].han;
    han.style.fontWeight = 200 + i * 150;
    if (!reduce) ctx.gsap.fromTo(han, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' });
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) set(+en.target.dataset.step); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  const observe = () => { io.disconnect(); $$('.step').forEach((s) => io.observe(s)); active = -1; set(0); };
  observe();
  return observe;
}

/* ---------- The Six box ---------- */

export function renderBox(ctx) {
  const { $, teas } = ctx;
  const b = box[ctx.lang];
  $('.box__tins').innerHTML = teas.map((t) => `<span class="tin" data-tea="${t.no}"><span class="tin__line"></span></span>`).join('');
  $('.box__price').textContent = ctx.lang === 'zh' ? `¥${b.cny}` : `$${b.usd}`;
  $('.box__lid-mark').textContent = b.name;
}

export function initBox(ctx) {
  const { gsap, reduce } = ctx;
  if (reduce) return;
  // Scrolling lifts the lid; the tins rise in order of oxidation.
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.box__stage', start: 'top 85%', end: 'center 45%', scrub: 0.8 } });
  tl.fromTo('.box__lid', { yPercent: 0 }, { yPercent: -112, ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo('.tin', { yPercent: 18 }, { yPercent: 0, stagger: 0.06, ease: 'power3.out', duration: 0.6 }, 0.35);
}

/* ---------- Compare ---------- */

export function renderCompare(ctx) {
  const { $, teas, esc, price, T } = ctx;
  const r = compare[ctx.lang].rows;
  const x = (t) => t[ctx.lang];
  const head = `<thead><tr><th scope="col"><span class="visually-hidden">${esc(r.kind)}</span></th>${teas.map((t) => `
    <th scope="col" data-tea="${t.no}"><span class="cmp-can"><span></span></span><span class="cmp-name">${esc(x(t).name)}</span></th>`).join('')}</tr></thead>`;
  const row = (label, cells) => `<tr><th scope="row">${esc(label)}</th>${cells.join('')}</tr>`;
  const body = [
    row(r.kind, teas.map((t) => `<td>${esc(x(t).kind)}</td>`)),
    row(r.line, teas.map((t) => `<td data-tea="${t.no}"><span class="cmp-bar"><i style="width:${t.line * 100}%"></i></span><span class="cmp-pct">${Math.round(t.line * 100)}%</span></td>`)),
    row(r.origin, teas.map((t) => `<td>${esc(x(t).origin)}</td>`)),
    row(r.water, teas.map((t) => `<td class="num">${t.temp} °C</td>`)),
    row(r.first, teas.map((t) => `<td class="num">${t.first} ${esc(T('seconds'))}</td>`)),
    row(r.steeps, teas.map((t) => `<td>${esc(x(t).steeps)}</td>`)),
    row(r.notes, teas.map((t) => `<td>${esc(x(t).notes)}</td>`)),
    row(r.price, teas.map((t, i) => `<td><span class="num">${price(ctx.lang, t)}</span><button class="cmp-add" type="button" data-add="${i}"><span>${esc(T('tea.add'))}</span></button></td>`)),
  ].join('');
  $('.compare__table').innerHTML = head + `<tbody>${body}</tbody>`;
}

/* ---------- Journal ---------- */

export function renderJournal(ctx) {
  const { $, esc } = ctx;
  const j = journal[ctx.lang];
  $('.journal__grid').innerHTML = j.stories.map((s, i) => `
    <article class="story ${i === 0 ? 'story--lead' : ''}" data-tea="${s.tea}">
      <button class="story__hit" type="button" data-story="${i}" aria-label="${esc(j.read)}: ${esc(s.title)}"></button>
      <figure class="story__img"><img src="img/${s.img}.webp" alt="" loading="lazy" /></figure>
      <div class="story__text">
        <p class="story__meta">${esc(s.place)}</p>
        <h3 class="story__title">${esc(s.title)}</h3>
        <p class="story__dek">${esc(s.dek)}</p>
        <p class="story__read"><span>${esc(j.read)}</span><span class="story__mins">${esc(j.mins.replace('{n}', s.mins))}</span></p>
      </div>
    </article>`).join('');
}

export function initJournal(ctx) {
  const { $, esc } = ctx;
  const dlg = $('.reader');
  let opener = null;
  $('.journal__grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-story]');
    if (!b) return;
    const j = journal[ctx.lang];
    const s = j.stories[+b.dataset.story];
    $('.reader__body').innerHTML = `
      <figure class="reader__img" data-tea="${s.tea}"><img src="img/${s.img}.webp" alt="" /></figure>
      <div class="reader__text">
        <p class="story__meta">${esc(s.place)}</p>
        <h2 id="reader-title" class="reader__title">${esc(s.title)}</h2>
        <p class="reader__dek">${esc(s.dek)}</p>
        ${s.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>`;
    opener = b;
    ctx.onModal?.(true);
    dlg.showModal();
    dlg.scrollTop = 0;
  });
  const close = () => dlg.close();
  $('.reader__close').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => { ctx.onModal?.(false); opener?.focus(); });
}

/* ---------- FAQ ---------- */

export function renderFaq(ctx) {
  const { $, esc } = ctx;
  $('.faq__list').innerHTML = faq[ctx.lang].items.map((it) => `
    <details class="qa">
      <summary><span>${esc(it.q)}</span><i aria-hidden="true"></i></summary>
      <p>${esc(it.a)}</p>
    </details>`).join('');
}

/* ---------- Footer site map ---------- */

export function renderSitemap(ctx) {
  const { $, esc } = ctx;
  $('.sitemap').innerHTML = sitemap[ctx.lang].map((col) => `
    <div class="sitemap__col"><h3>${esc(col.h)}</h3><ul>${col.links.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul></div>`).join('');
}

export const boxProduct = (lang) => ({ slug: 'the-six', name: box[lang].name, usd: box[lang].usd, cny: box[lang].cny });
