import { process, box, compare, faq, sitemap } from './content.js';
import { journal } from './journal.js';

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
    <a class="story ${i === 0 ? 'story--lead' : ''}" data-tea="${s.tea}" href="?story=${s.slug}">
      <figure class="story__img"><img src="img/${s.img}.webp" alt="" loading="lazy" /></figure>
      <div class="story__text">
        <p class="story__meta">${esc(s.place)}</p>
        <h3 class="story__title">${esc(s.title)}</h3>
        <p class="story__dek">${esc(s.dek)}</p>
        <p class="story__read"><span>${esc(j.read)}</span><span class="story__mins">${esc(j.mins.replace('{n}', s.mins))}</span></p>
      </div>
    </a>`).join('');
}

export const storyExists = (slug) => journal.en.stories.some((s) => s.slug === slug);
export const storyTitle = (lang, slug) => journal[lang].stories.find((s) => s.slug === slug)?.title;

export function renderArticle(ctx, slug) {
  const { $, esc, teas, price, T } = ctx;
  const j = journal[ctx.lang];
  const idx = j.stories.findIndex((s) => s.slug === slug);
  const s = j.stories[idx];
  const next = j.stories[(idx + 1) % j.stories.length];
  const tea = teas.find((t) => t.no === s.tea);
  const ti = teas.indexOf(tea);
  const x = tea[ctx.lang];
  const block = (b) => {
    if (b.lede) return `<p class="art__lede">${esc(b.lede)}</p>`;
    if (b.p) return `<p>${esc(b.p)}</p>`;
    if (b.h) return `<h2 class="art__h">${esc(b.h)}</h2>`;
    if (b.img) return `<figure class="art__fig reveal-img"><div class="art__fig-frame"><img src="img/${b.img}.webp" alt="" loading="lazy" /></div><figcaption>${esc(b.cap)}</figcaption></figure>`;
    if (b.quote) return `<blockquote class="art__quote"><p>${esc(b.quote)}</p></blockquote>`;
    if (b.note) return `<aside class="art__note"><h3>${esc(b.note.title)}</h3><p>${esc(b.note.text)}</p></aside>`;
    return '';
  };
  $('#article').innerHTML = `
    <article class="art" data-tea="${s.tea}">
      <header class="art__head">
        <a class="art__back" href="#journal"><img src="icons/arrow-left.svg" alt="" /><span>${esc(j.back)}</span></a>
        <h1 class="art__title">${esc(s.title)}</h1>
        <p class="art__dek">${esc(s.dek)}</p>
        <div class="art__meta">
          <span>${esc(s.kicker)}, ${esc(s.place)}</span>
          <span>${esc(j.mins.replace('{n}', s.mins))}</span>
          <button class="art__share" type="button" data-copied="${esc(j.copied)}"><span>${esc(j.share)}</span></button>
        </div>
      </header>
      <figure class="art__hero"><img src="img/${s.img}.webp" alt="" /></figure>
      <div class="art__body">${s.blocks.map(block).join('')}</div>
      <aside class="art__tea" data-tea="${tea.no}">
        <p class="art__tea-label">${esc(j.inStory)}</p>
        <div class="art__tea-row">
          <span class="art__can"><span></span></span>
          <div class="art__tea-text">
            <h2 class="art__tea-name">${esc(x.name)}</h2>
            <p class="art__tea-sub">${esc(tea[ctx.lang === 'zh' ? 'en' : 'zh'].name)}, ${esc(x.kind)}, ${Math.round(tea.line * 100)}%</p>
            <p class="art__tea-notes">${esc(x.notes)}</p>
          </div>
          <div class="art__tea-buy">
            <span class="art__tea-price">${price(ctx.lang, tea)} / ${esc(T('shop.size'))}</span>
            <button class="btn-solid" type="button" data-add="${ti}"><span>${esc(T('tea.add'))}</span></button>
            <a class="btn-text" href="#steep" data-steep="${ti}">${esc(j.steep)}</a>
          </div>
        </div>
      </aside>
      <a class="art__next" href="?story=${next.slug}" data-tea="${next.tea}">
        <div class="art__next-text"><p class="art__next-label">${esc(j.next)}</p><h2 class="art__next-title">${esc(next.title)}</h2><p class="art__next-dek">${esc(next.dek)}</p></div>
        <figure class="art__next-img"><img src="img/${next.img}.webp" alt="" loading="lazy" /></figure>
      </a>
    </article>`;
  return { title: s.title, tea };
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
