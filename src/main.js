import '@fontsource-variable/noto-sans-sc';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { teas, t, initialLang, saveLang, price, money } from './i18n.js';
import { fillContent, renderProcess, initProcess, renderBox, initBox, renderCompare, renderJournal, renderFaq, renderSitemap, boxProduct, renderArticle, storyExists, storyTitle } from './sections.js';
import { headerAutoHide, activeNav, imageReveal, smoothDetails, compareTable, dragScroll, pressMark, TICK, copyLink } from './micro.js';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (hover) root.classList.add('has-hover');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let lang = initialLang();
const T = (k, v) => t(lang, k, v);
const tf = (tea) => tea[lang];

const ctx = () => ({ lang, T, teas, esc, price, gsap, ScrollTrigger, reduce, $, $$, onModal: (on) => (on ? lenis.stop() : lenis.start()) });
let reobserveProcess = null;
let scanImages = null;
const view = { story: null };

function setFg(name) {
  if (root.dataset.fg === name) return;
  root.dataset.fg = name;
  root.style.setProperty('--fg', name === 'paper' ? 'var(--paper)' : 'var(--ink)');
  root.style.setProperty('--fg-inv', name === 'paper' ? 'var(--ink)' : 'var(--paper)');
}

/* ================================================================== */
/* Hero. The six canisters stand on the line                           */
/* ================================================================== */

const MARK = '<svg viewBox="11 258 845 1000" aria-hidden="true"><path fill="currentColor" d="M140 1258Q116 1258 93.5 1254.0Q71 1250 54 1241V1118Q68 1122 87.0 1125.0Q106 1128 122 1128Q166 1128 185.0 1107.5Q204 1087 216 1061L253 976L251 1101L11 492H172L331 925H271L430 492H591L357 1089Q335 1145 303.0 1183.0Q271 1221 230.5 1239.5Q190 1258 140 1258ZM611.0 1038V492H761.0V1038ZM516.0 378V258H856.0V378Z"/></svg>';

function renderLineup() {
  $('.lineup__row').innerHTML = teas.map((tea, i) => `
    <li class="unit" data-tea="${tea.no}">
      <button class="can-3d" type="button" data-goto="${i}" aria-label="${esc(T('six.go', { n: tf(tea).name }))}">
        <span class="can-3d__fill"></span><span class="can-3d__line"></span>
        <span class="can-3d__mark">${MARK}</span><span class="can-3d__no">${tea.no}</span>
      </button>
    </li>`).join('');
  $('.lineup__caps').innerHTML = teas.map((tea) => `
    <li class="unit__cap" data-tea="${tea.no}"><span class="unit__name">${esc(tf(tea).name)}</span><span class="unit__price">${price(lang, tea)}</span></li>`).join('');
}

// One orchestrated entrance: copy settles, each canister fills with its tea, its line is drawn.
function heroIn() {
  if (reduce) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.hero__copy > *', { y: 28, opacity: 0, duration: 1.4, stagger: 0.09 }, 0.1)
    .from('.lineup__floor', { scaleX: 0, duration: 1.6, ease: 'expo.inOut' }, 0.2)
    .from('.unit', { y: 40, opacity: 0, duration: 1.4, stagger: 0.07 }, 0.55)
    .from('.can-3d__fill', { scaleY: 0, duration: 1.5, stagger: 0.09, ease: 'power3.inOut' }, 0.9)
    .from('.can-3d__line', { scaleX: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' }, 1.8)
    .from('.unit__cap', { opacity: 0, y: 8, duration: 1, stagger: 0.05 }, 2.0);
}

// On scroll the hero recedes a little, the way a product settles back into its page.
function heroScroll() {
  if (reduce) return;
  gsap.to('.hero__copy', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true } });
  gsap.to('.lineup', { scale: 0.94, y: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ================================================================== */
/* The six. A native carousel, one card per tea                        */
/* ================================================================== */

let current = 0;

function renderSix() {
  $('.six__track').innerHTML = teas.map((tea, i) => {
    const x = tf(tea);
    const other = tea[lang === 'zh' ? 'en' : 'zh'];
    return `
    <article class="card" data-tea="${tea.no}" aria-roledescription="slide" aria-label="${tea.no} / 06">
      <div class="card__text">
        <div>
          <p class="card__no">${tea.no}</p>
          <h3 class="card__name">${esc(x.name)}</h3>
          <p class="card__kind">${esc(other.name)}, ${esc(x.kind)}</p>
        </div>
        <dl class="card__meta">
          <dt>${esc(T('meta.origin'))}</dt><dd>${esc(x.origin)}</dd>
          <dt>${esc(T('meta.notes'))}</dt><dd>${esc(x.notes)}</dd>
          <dt>${esc(T('meta.brew'))}</dt><dd>${esc(T('brew', { c: tea.temp, t: tea.first, n: x.steeps }))}</dd>
          <dt>${esc(T('meta.weight'))}</dt><dd>${tea.weight}</dd>
        </dl>
        <div class="card__buy">
          <span class="card__price">${price(lang, tea)} / ${esc(T('shop.size'))}</span>
          <button class="btn-line" type="button" data-add="${i}"><span>${esc(T('tea.add'))}</span></button>
        </div>
      </div>
      <div class="card__visual">
        <div class="card__photo"><img src="img/${tea.img}.webp" alt="" loading="lazy" /></div>
        <span class="card__pct">${Math.round(tea.line * 100)}%</span>
      </div>
    </article>`;
  }).join('');
  $('.six__pips').innerHTML = teas.map((tea, i) => `<button class="six__pip" type="button" data-tea="${tea.no}" data-pip="${i}" aria-label="${esc(T('six.go', { n: tf(tea).name }))}"></button>`).join('');
  markCurrent(current);
}

function markCurrent(i) {
  current = i;
  $$('.card').forEach((c, j) => c.classList.toggle('is-current', j === i));
  $$('.six__pip').forEach((p, j) => p.setAttribute('aria-current', String(j === i)));
  const [prev, next] = $$('.six__btn');
  prev.disabled = i === 0;
  next.disabled = i === teas.length - 1;
}

function goTo(i, animate = true) {
  const track = $('.six__track');
  const card = $$('.card')[clamp(i, 0, teas.length - 1)];
  const pad = parseFloat(getComputedStyle(track).paddingLeft);
  track.scrollTo({ left: card.offsetLeft - pad, behavior: animate && !reduce ? 'smooth' : 'auto' });
}

function initSix() {
  const track = $('.six__track');
  let raf = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const pad = parseFloat(getComputedStyle(track).paddingLeft);
      const cards = $$('.card');
      const dist = (c) => Math.abs(c.offsetLeft - pad - track.scrollLeft);
      let best = 0;
      cards.forEach((c, j) => { if (dist(c) < dist(cards[best])) best = j; });
      if (best !== current) markCurrent(best);
    });
  });
  $('.six__arrows').addEventListener('click', (e) => {
    const b = e.target.closest('[data-dir]');
    if (b) goTo(current + +b.dataset.dir);
  });
  $('.six__pips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pip]');
    if (b) goTo(+b.dataset.pip);
  });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
  });
  // A canister in the hero opens its card.
  $('.lineup__row').addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto]');
    if (!b) return;
    const i = +b.dataset.goto;
    goTo(i, false);
    lenis.scrollTo('#teas', { duration: reduce ? 0 : 1.2 });
  });
}

function initReveal() {
  if (reduce) return;
  const els = $$('.section-title, .six__sub, .steep__title, .shelf__title, .shelf__sub, .letter__title, .process__sub, .box__title, .box__sub, .compare__sub, .journal__sub, .quote__text');
  els.forEach((el) => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  els.forEach((el) => io.observe(el));
}

/* ================================================================== */
/* Act 2. The screen is the cup                                        */
/* ================================================================== */

const steep = { sel: 4, start: 0, raf: 0, down: false };

function renderPicker() {
  $('.steep__picker').innerHTML = teas.map((tea, i) => `
    <button class="pick" type="button" role="radio" aria-checked="${i === steep.sel}" data-pick="${i}" data-tea="${tea.no}">
      <span class="pick__sw"></span><span class="pick__name">${esc(tf(tea).name)}</span>
    </button>`).join('');
}

function steepLabels() {
  const tea = teas[steep.sel];
  $('.steep__target-label').textContent = T('ritual.target', { t: tea.first, c: tea.temp });
  $('.steep__sub').textContent = T(hover ? 'steep.sub' : 'steep.subTouch');
  $('.steep__hold span').textContent = T(steep.down ? 'ritual.holding' : 'ritual.hold');
}

function steepFill(f, el) {
  const liquid = $('.steep__liquid');
  liquid.style.clipPath = `inset(${(1 - f) * 100}% 0 0 0)`;
  const w = Math.round(200 + 600 * f);
  $$('.steep__num').forEach((n) => (n.style.fontWeight = w));
  $$('.steep__v').forEach((v) => (v.textContent = el.toFixed(1)));
  $('.steep').classList.toggle('is-on-liquid', f > 0.86);
}

function selectSteep(i) {
  steep.sel = i;
  $('.steep').dataset.tea = teas[i].no;
  $$('.pick').forEach((p, j) => p.setAttribute('aria-checked', String(j === i)));
  $('.steep__verdict').textContent = '';
  $('.steep__liquid').classList.remove('is-over');
  const s = { f: 1 - (parseFloat($('.steep__liquid').style.clipPath.match(/[\d.]+/)?.[0] || 100) / 100) };
  gsap.to(s, { f: 0, duration: reduce ? 0 : 0.6, ease: 'power3.inOut', onUpdate: () => steepFill(s.f, 0) });
  steepLabels();
}

function initSteep() {
  const sec = $('.steep');
  const hold = $('.steep__hold');
  sec.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (b) selectSteep(+b.dataset.pick);
  });
  $('.steep__picker').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const n = (steep.sel + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + teas.length) % teas.length;
    selectSteep(n);
    $$('.pick')[n].focus();
  });

  const tick = () => {
    const tea = teas[steep.sel];
    const el = (performance.now() - steep.start) / 1000;
    steepFill(clamp(el / (tea.first * 2)), el);
    $('.steep__liquid').classList.toggle('is-over', el > tea.first * 1.3);
    steep.raf = requestAnimationFrame(tick);
  };
  const down = (e) => {
    if (steep.down) return;
    if (e && e.cancelable) e.preventDefault();
    steep.down = true;
    hold.classList.add('is-down');
    $('.steep__verdict').textContent = '';
    $('.steep__liquid').classList.remove('is-over');
    steep.start = performance.now();
    steepLabels();
    tick();
  };
  const up = () => {
    if (!steep.down) return;
    steep.down = false;
    cancelAnimationFrame(steep.raf);
    hold.classList.remove('is-down');
    const tea = teas[steep.sel];
    const el = (performance.now() - steep.start) / 1000;
    const r = el / tea.first;
    $('.steep__verdict').textContent = T(r < 0.75 ? 'ritual.under' : r <= 1.3 ? 'ritual.ok' : 'ritual.over', { s: el.toFixed(1) });
    steepLabels();
  };
  hold.addEventListener('pointerdown', down);
  if (hover) {
    sec.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button, a, input')) return;
      down(e);
    });
  }
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
  hold.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
  hold.addEventListener('blur', up);
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ================================================================== */
/* Act 3. The shelf is the colour scale                                */
/* ================================================================== */

let openCol = 4;

function renderShelf() {
  $('.shelf__row').innerHTML = teas.map((tea, i) => {
    const x = tf(tea);
    const other = tea[lang === 'zh' ? 'en' : 'zh'];
    return `
    <li class="col ${tea.line > 0.5 ? 'is-below' : ''} ${i === openCol ? 'is-open' : ''}" data-tea="${tea.no}" data-i="${i}">
      <button class="col__hit" type="button" aria-expanded="${i === openCol}" aria-controls="col-${i}" aria-label="${esc(T('shelf.open', { n: x.name }))}"></button>
      <span class="col__no">${tea.no}</span>
      <span class="col__tag">${esc(x.name)}</span>
      <div class="col__body" id="col-${i}">
        <div class="col__text">
          <div><h3 class="col__name">${esc(x.name)}</h3><p class="col__alt">${esc(other.name)}, ${esc(x.kind)}</p></div>
          <dl class="col__meta">
            <dt>${esc(T('meta.origin'))}</dt><dd>${esc(x.origin)}</dd>
            <dt>${esc(T('meta.notes'))}</dt><dd>${esc(x.notes)}</dd>
            <dt>${esc(T('meta.brew'))}</dt><dd>${esc(T('brew', { c: tea.temp, t: tea.first, n: x.steeps }))}</dd>
          </dl>
          <div class="col__buy"><span class="col__price">${price(lang, tea)} / ${esc(T('shop.size'))}</span>
            <button class="btn-line" type="button" data-add="${i}"><span>${esc(T('tea.add'))}</span></button></div>
        </div>
        <figure class="col__photo"><img src="img/${tea.photo}.webp" alt="" loading="lazy" /></figure>
      </div>
    </li>`;
  }).join('');
}

function setOpen(i) {
  if (i === openCol) return;
  openCol = i;
  $$('.col').forEach((c, j) => {
    c.classList.toggle('is-open', j === i);
    $('.col__hit', c).setAttribute('aria-expanded', String(j === i));
  });
}

function initShelf() {
  const row = $('.shelf__row');
  row.addEventListener('click', (e) => {
    const hit = e.target.closest('.col__hit');
    if (hit) setOpen(+hit.closest('.col').dataset.i);
  });
  if (hover) {
    row.addEventListener('pointerover', (e) => {
      const c = e.target.closest('.col');
      if (c) setOpen(+c.dataset.i);
    });
  }
}

/* ================================================================== */
/* Language                                                            */
/* ================================================================== */

function applyLang() {
  root.lang = lang === 'zh' ? 'zh-Hans' : 'en';
  document.title = T('title');
  $$('[data-i18n]').forEach((el) => (el.textContent = T(el.dataset.i18n)));
  $$('[data-i18n-ph]').forEach((el) => (el.placeholder = T(el.dataset.i18nPh)));
  $$('.lang__opt').forEach((o) => o.classList.toggle('is-on', o.dataset.lang === lang));
  $('.lang').setAttribute('aria-label', T('lang.switch'));
  renderPicker();
  renderShelf();
  steepLabels();
  renderLineup();
  renderSix();
  const c = ctx();
  fillContent(c);
  renderProcess(c);
  renderBox(c);
  renderCompare(c);
  renderJournal(c);
  renderFaq(c);
  if (view.story) openStory(view.story, { instant: true, keepScroll: true });
  scanImages?.();
  renderSitemap(c);
  reobserveProcess?.();
  renderBag();
}

function switchLang() {
  const next = lang === 'en' ? 'zh' : 'en';
  const wipe = $('.wipe');
  wipe.style.setProperty('--tea', teas[Math.floor(Math.random() * teas.length)].colour);
  const go = () => { lang = next; saveLang(lang); applyLang(); ScrollTrigger.refresh(); };
  if (reduce) return go();
  gsap.timeline()
    .set(wipe, { transformOrigin: '50% 100%' })
    .to(wipe, { scaleY: 1, duration: 0.5, ease: 'power3.inOut' })
    .add(go)
    .set(wipe, { transformOrigin: '50% 0%' })
    .to(wipe, { scaleY: 0, duration: 0.6, ease: 'power3.inOut', delay: 0.05 });
}

/* ================================================================== */
/* Bag                                                                 */
/* ================================================================== */

const BAG_KEY = 'yi-bag';
let bag = {};
try { bag = JSON.parse(localStorage.getItem(BAG_KEY)) || {}; } catch { bag = {}; }
const saveBag = () => { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch { /* storage unavailable */ } };

// One catalogue: the six teas, then the box.
const catalog = () => [
  ...teas.map((tea) => ({ slug: tea.slug, name: tf(tea).name, usd: tea.usd, cny: tea.cny, tea })),
  { ...boxProduct(lang), tea: null },
];

function renderBag() {
  const list = $('.bag__items');
  const entries = catalog().map((item, i) => ({ item, i, q: bag[item.slug] || 0 })).filter((e) => e.q > 0);
  const count = entries.reduce((s, e) => s + e.q, 0);
  $('.bag-btn__count').textContent = count;
  list.innerHTML = entries.map(({ item, i, q }) => `
    <li class="bag__item" ${item.tea ? `data-tea="${item.tea.no}"` : ''}>
      <span class="bag__sw ${item.tea ? '' : 'bag__sw--six'}">${item.tea ? '' : teas.map((x) => `<i style="background:${x.colour}"></i>`).join('')}</span>
      <div>
        <p class="bag__item-name">${esc(item.name)}</p>
        <div class="bag__qty">
          <button type="button" data-dec="${i}" aria-label="${esc(T('bag.remove'))}"><img src="icons/minus.svg" alt="" /></button>
          <span>${q}</span>
          <button type="button" data-inc="${i}" aria-label="+"><img src="icons/plus.svg" alt="" /></button>
        </div>
      </div>
      <span class="bag__line-price">${money(lang, item.usd * q, item.cny * q)}</span>
    </li>`).join('');
  $('.bag__sum').textContent = money(lang, entries.reduce((s, e) => s + e.item.usd * e.q, 0), entries.reduce((s, e) => s + e.item.cny * e.q, 0));
  $('.bag__empty').hidden = count > 0;
  $('.bag__foot').hidden = count === 0;
}

function addToBag(key, btn) {
  const items = catalog();
  const item = key === 'six' ? items[items.length - 1] : items[+key];
  if (btn.classList.contains('is-done')) return;
  bag[item.slug] = (bag[item.slug] || 0) + 1;
  saveBag();
  const target = $('.bag-btn__count');
  const label = $('span', btn) || btn;
  if (btn.classList.contains('is-done')) return;
  const original = label.innerHTML;
  btn.classList.add('is-done');
  label.innerHTML = `${TICK}${esc(T('tea.added'))}`;
  setTimeout(() => { btn.classList.remove('is-done'); label.innerHTML = original; }, 1700);
  const done = () => { renderBag(); target.classList.remove('is-bump'); void target.offsetWidth; target.classList.add('is-bump'); };
  if (reduce) return done();
  // A small canister, with its line, travels to the bag.
  const src = btn.getBoundingClientRect();
  const dst = target.getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'flyer';
  const tea = item.tea;
  fly.style.cssText = tea
    ? `left:${src.left}px;top:${src.top - 40}px;width:28px;height:44px;background:${tea.colour};box-shadow:inset 0 -${Math.round(44 * tea.line)}px 0 -${Math.round(44 * tea.line) - 1.5}px ${tea.onColour}`
    : `left:${src.left}px;top:${src.top - 40}px;width:56px;height:30px;background:linear-gradient(90deg,${teas.map((x, j) => `${x.colour} ${j * 100 / 6}% ${(j + 1) * 100 / 6}%`).join(',')})`;
  document.body.appendChild(fly);
  gsap.timeline({ onComplete: () => { fly.remove(); done(); } })
    .to(fly, { x: dst.left - src.left, duration: 0.8, ease: 'power3.inOut' }, 0)
    .to(fly, { y: dst.top - src.top + 40, scale: 0.5, duration: 0.8, ease: 'power4.in' }, 0);
}

function initBag(lenis) {
  const el = $('#bag');
  const panel = $('.bag__panel');
  let opener = null;
  const open = () => {
    opener = document.activeElement;
    el.hidden = false;
    lenis.stop();
    gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: reduce ? 0 : 0.6, ease: 'power3.out' });
    gsap.fromTo('.bag__scrim', { opacity: 0 }, { opacity: 1, duration: reduce ? 0 : 0.4 });
    $('.bag__close').focus();
  };
  const close = () => {
    gsap.to(panel, { xPercent: 100, duration: reduce ? 0 : 0.45, ease: 'power3.in', onComplete: () => { el.hidden = true; lenis.start(); opener?.focus(); } });
    gsap.to('.bag__scrim', { opacity: 0, duration: reduce ? 0 : 0.4 });
  };
  $('.bag-btn').addEventListener('click', open);
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) return close();
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    if (inc) { const sl = catalog()[+inc.dataset.inc].slug; bag[sl] = (bag[sl] || 0) + 1; saveBag(); renderBag(); }
    if (dec) {
      const s = catalog()[+dec.dataset.dec].slug;
      bag[s] = Math.max(0, (bag[s] || 0) - 1);
      if (!bag[s]) delete bag[s];
      saveBag(); renderBag();
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden) close(); });
  $('.btn-signal').addEventListener('click', () => {
    $('.bag__empty').hidden = false;
    $('.bag__empty').textContent = T('bag.checkoutDone');
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (b) addToBag(b.dataset.add, b);
  });
}

function initLetter() {
  $('.letter').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#email');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    $('.letter__msg').textContent = T(ok ? 'footer.ok' : 'footer.err');
    input.setAttribute('aria-invalid', String(!ok));
    if (ok) input.value = '';
  });
}

/* ================================================================== */
/* Boot                                                                */
/* ================================================================== */


const lenis = new Lenis({ lerp: 0.09, smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ------------------------------------------------------------------ */
/* Views: the home page and full article pages, without reloads        */
/* ------------------------------------------------------------------ */

const home = $('#main');
const articleView = $('#article');
const progress = $('.read-progress');

function swap(fn, instant) {
  if (instant || reduce) { fn(); return Promise.resolve(); }
  const out = view.story ? articleView : home;
  return new Promise((done) => {
    gsap.to(out, { opacity: 0, y: -12, duration: 0.32, ease: 'power2.in', onComplete: () => {
      fn();
      const into = view.story ? articleView : home;
      gsap.fromTo(into, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform', onComplete: done });
      gsap.set(out, { opacity: 1, y: 0 });
    } });
  });
}

function openStory(slug, { instant = false, keepScroll = false } = {}) {
  return swap(() => {
    view.story = slug;
    const { title, tea } = renderArticle(ctx(), slug);
    home.hidden = true;
    articleView.hidden = false;
    document.title = `${title} | yī`;
    progress.style.background = tea.colour;
    root.classList.add('is-article');
    lenis.resize();
    if (!keepScroll) lenis.scrollTo(0, { immediate: true });
    setFg('ink');
    root.classList.remove('nav-ink');
    scanImages?.();
    articleScenes();
    ScrollTrigger.refresh();
  }, instant);
}

function closeStory(hash) {
  return swap(() => {
    view.story = null;
    articleView.hidden = true;
    articleView.innerHTML = '';
    home.hidden = false;
    document.title = T('title');
    root.classList.remove('is-article');
    progress.style.transform = 'scaleX(0)';
    lenis.resize();
    ScrollTrigger.refresh();
    const target = hash ? $(hash) : null;
    lenis.scrollTo(target || 0, { immediate: true, offset: target && target.id !== 'top' ? -56 : 0 });
  });
}

let articleTriggers = [];
function articleScenes() {
  articleTriggers.forEach((t) => t.kill());
  articleTriggers = [];
  if (reduce) return;
  const tw = gsap.fromTo('.art__hero img', { yPercent: -6, scale: 1.08 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: '.art__hero', start: 'top bottom', end: 'bottom top', scrub: true } });
  articleTriggers.push(tw.scrollTrigger);
  gsap.from('.art__head > *', { y: 22, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out', delay: 0.1 });
}

const urlStory = () => { const s = new URLSearchParams(location.search).get('story'); return s && storyExists(s) ? s : null; };

function navigate(url, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState'](null, '', url);
}

document.addEventListener('click', (e) => {
  const story = e.target.closest('a[href^="?story="]');
  if (story) {
    e.preventDefault();
    const slug = new URLSearchParams(story.getAttribute('href').slice(1)).get('story');
    const url = new URL(location.href); url.searchParams.set('story', slug); url.hash = '';
    navigate(url);
    openStory(slug);
    return;
  }
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const hash = a.getAttribute('href');
  e.preventDefault();
  if (view.story) {
    const url = new URL(location.href); url.searchParams.delete('story'); url.hash = '';
    navigate(url);
    const steepIdx = a.dataset.steep;
    closeStory(hash).then(() => { if (steepIdx != null) selectSteep(+steepIdx); });
    return;
  }
  const target = $(hash);
  if (!target) return;
  lenis.scrollTo(target, { duration: reduce ? 0 : 1.4, offset: target.id === 'top' ? 0 : -56 });
});

addEventListener('popstate', () => {
  const slug = urlStory();
  if (slug && slug !== view.story) openStory(slug);
  else if (!slug && view.story) closeStory('#journal');
});

document.addEventListener('click', (e) => { const b = e.target.closest('.art__share'); if (b) copyLink(b); });

lenis.on('scroll', ({ scroll, limit }) => {
  if (!view.story) return;
  const art = articleView.querySelector('.art__body');
  if (!art) return;
  const start = art.offsetTop - innerHeight * 0.5;
  const end = art.offsetTop + art.offsetHeight - innerHeight * 0.5;
  progress.style.transform = `scaleX(${clamp((scroll - start) / (end - start))})`;
});
$('.lang').addEventListener('click', switchLang);

applyLang();
heroScroll();
initSix();
reobserveProcess = initProcess(ctx());
initBox(ctx());
initReveal();
initSteep();
initShelf();
initBag(lenis);
initLetter();
selectSteep(steep.sel);
ScrollTrigger.create({ trigger: '.footer', start: 'top 56px', end: 'bottom top', onToggle: (s) => setFg(s.isActive ? 'paper' : 'ink') });
ScrollTrigger.create({
  trigger: '.box', start: 'top 56px', end: 'bottom 56px',
  onToggle: (s) => { root.classList.toggle('nav-ink', s.isActive); setFg(s.isActive ? 'paper' : 'ink'); },
});

scanImages = imageReveal(reduce);
headerAutoHide(lenis, reduce);
activeNav();
smoothDetails(reduce);
compareTable(reduce);
dragScroll($('.six__track'), () => {
  const track = $('.six__track');
  const pad = parseFloat(getComputedStyle(track).paddingLeft);
  const cards = $$('.card');
  const dist = (c) => Math.abs(c.offsetLeft - pad - track.scrollLeft);
  let best = 0;
  cards.forEach((c, j) => { if (dist(c) < dist(cards[best])) best = j; });
  goTo(best);
});
pressMark($('.steep'), reduce);

const first = urlStory();
if (first) openStory(first, { instant: true });
else heroIn();

addEventListener('resize', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());
