import '@fontsource-variable/noto-sans-sc';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { teas, t, initialLang, saveLang, price, money } from './i18n.js';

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

function setFg(name) {
  if (root.dataset.fg === name) return;
  root.dataset.fg = name;
  root.style.setProperty('--fg', name === 'paper' ? 'var(--paper)' : 'var(--ink)');
  root.style.setProperty('--fg-inv', name === 'paper' ? 'var(--ink)' : 'var(--paper)');
}

/* ================================================================== */
/* Act 1. The screen is the canister                                   */
/* ================================================================== */

// Stops: intro, the six teas, fully oxidised (held twice so the end can rest).
const STOPS = [0.02, ...teas.map((x) => x.line), 1, 1];
const HOLD = 0.55;     // share of each segment where the line rests
const SLIT = 0.30;     // fully open slit, as a share of the viewport height

const stage = $('.stage');
const field = $('.field');
const slit = $('.slit');
const edgeTop = $('.edge--top');
const edgeBot = $('.edge--bottom');
const num = $('.num');
const numV = $('.num__v');
const teaBox = $('.tea');
const teaInner = $('.tea__inner');
const intro = $('.intro');
const cue = $('.cue');
const end = $('.end');
let shown = -1;        // tea currently written in the box, -1 for none
let colourIdx = -1;

function renderSlit() {
  $('.slit__imgs').innerHTML = teas.map((tea) => `<img src="img/${tea.img}.webp" alt="" />`).join('');
}

function teaMarkup(i) {
  const tea = teas[i];
  const x = tf(tea);
  return `
    <h2 class="tea__name">${esc(x.name)}</h2>
    <dl class="tea__meta">
      <div><dt>${esc(T('meta.origin'))}</dt><dd>${esc(x.origin)}</dd></div>
      <div><dt>${esc(T('meta.notes'))}</dt><dd>${esc(x.notes)}</dd></div>
      <div><dt>${esc(T('meta.brew'))}</dt><dd>${esc(T('brew', { c: tea.temp, t: tea.first, n: x.steeps }))}</dd></div>
      <div><dt>${esc(T('meta.weight'))}</dt><dd>${tea.weight}</dd></div>
      <div class="tea__buy"><span class="tea__price">${price(lang, tea)}</span>
        <button class="btn-line" type="button" data-add="${i}"><span>${esc(T('tea.add'))}</span></button></div>
    </dl>`;
}

function showTea(i, rest) {
  if (i === shown) return;
  const prev = shown;
  shown = i;
  const reveal = () => {
    if (i < 0) { teaInner.innerHTML = ''; return; }
    teaBox.dataset.tea = teas[i].no;
    teaBox.classList.toggle('is-rest', rest);
    teaInner.innerHTML = teaMarkup(i);
    gsap.fromTo(teaInner,
      { clipPath: rest ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)' },
      { clipPath: 'inset(-30% -10% -30% -10%)', duration: reduce ? 0 : 0.8, ease: 'power3.out' });
  };
  if (prev < 0 || reduce) return reveal();
  const wasRest = teaBox.classList.contains('is-rest');
  gsap.to(teaInner, {
    clipPath: wasRest ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)',
    duration: 0.35, ease: 'power2.in', onComplete: reveal,
  });
}

function setColour(idx) {
  if (idx === colourIdx) return;
  colourIdx = idx;
  const tea = idx >= 1 && idx <= teas.length ? teas[idx - 1] : idx > teas.length ? teas[teas.length - 1] : null;
  field.style.background = tea ? tea.colour : 'var(--paper)';
  field.dataset.on = tea && tea.onColour !== '#111111' ? 'paper' : 'ink';
  $$('.slit__imgs img').forEach((im, j) => im.classList.toggle('is-on', tea && j === teas.indexOf(tea)));
}

function scaleFrame(p) {
  const H = stage.clientHeight;
  const n = STOPS.length - 1;
  const u = clamp(p) * n;
  const i = Math.min(Math.floor(u), n - 1);
  const k = u - i;
  const move = smooth(HOLD, 1, k);
  const ox = lerp(STOPS[i], STOPS[i + 1], move);
  const at = move < 0.5 ? i : i + 1;          // stop the screen belongs to
  const isTea = (s) => s >= 1 && s <= teas.length;

  // The slit opens while the line rests on a tea, and closes before it moves.
  const open = isTea(i) && k < HOLD ? smooth(0.04, 0.16, k) * (1 - smooth(0.42, 0.54, k)) : 0;
  const h = open * SLIT * H;
  const lineY = (1 - ox) * H;
  const up = 1 - ox;                          // share of the opening that goes upward
  const topY = lineY - h * up;
  const botY = lineY + h * (1 - up);

  gsap.set(edgeTop, { y: topY });
  gsap.set(edgeBot, { y: botY });
  slit.style.transform = `translateY(${topY}px)`;
  slit.style.height = `${h}px`;
  field.style.top = `${botY}px`;
  setColour(at);

  // Light teas rest on the line; dark teas hang from it.
  const ref = isTea(at) ? teas[at - 1] : null;
  const rest = ref ? ref.line <= 0.5 : ox <= 0.5;
  const onField = !rest;
  const onColour = field.dataset.on === 'paper' ? 'var(--paper)' : 'var(--ink)';

  // The numeral counts the oxidation and thickens with it.
  numV.textContent = Math.round(ox * 100);
  num.style.fontWeight = Math.round(200 + 600 * clamp(ox / 0.76));
  const nh = num.offsetHeight;
  if (innerWidth < 900) {
    // Narrow screens: the numeral waits under the header instead of riding the line.
    const y = 76;
    num.style.transform = `translateY(${y}px)`;
    num.style.color = botY < y + nh * 0.5 ? onColour : 'var(--ink)';
  } else {
    num.style.transform = `translateY(${rest ? topY - nh - 4 : botY + 14}px)`;
    num.style.color = onField ? onColour : 'var(--ink)';
  }
  num.style.opacity = at >= teas.length + 1 ? 1 - smooth(0, 0.3, k) : 1;

  // The tea itself is written only while the line rests on it.
  const holding = isTea(i) && k < 0.5;
  showTea(holding ? i - 1 : -1, rest);
  const th = teaBox.offsetHeight;
  teaBox.style.transform = `translateY(${rest ? topY - th - 20 : botY + 24}px)`;
  teaBox.style.color = onField ? onColour : 'var(--ink)';
  teaBox.style.setProperty('--btn-inv', onField ? field.style.background : 'var(--paper)');

  // Intro, cue and the closing line.
  const introOut = smooth(0.25, 0.6, u);
  intro.style.opacity = 1 - introOut;
  intro.style.transform = `translateY(${-introOut * 40}px)`;
  cue.style.opacity = 1 - smooth(0.05, 0.3, u);
  end.style.opacity = smooth(n - 1.6, n - 1.2, u);

  // The header sits on whatever is behind it.
  setFg(botY < 72 && field.dataset.on === 'paper' ? 'paper' : 'ink');
}

function scaleScene() {
  ScrollTrigger.create({
    trigger: '.scale',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => scaleFrame(self.progress),
    onRefresh: (self) => scaleFrame(self.progress),
    onLeave: () => setFg('ink'),
  });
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
  if (shown >= 0) { const s = shown; shown = -1; teaInner.innerHTML = teaMarkup(s); shown = s; }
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

function renderBag() {
  const list = $('.bag__items');
  const entries = teas.map((tea, i) => ({ tea, i, q: bag[tea.slug] || 0 })).filter((e) => e.q > 0);
  const count = entries.reduce((s, e) => s + e.q, 0);
  $('.bag-btn__count').textContent = count;
  list.innerHTML = entries.map(({ tea, i, q }) => `
    <li class="bag__item" data-tea="${tea.no}">
      <span class="bag__sw"></span>
      <div>
        <p class="bag__item-name">${esc(tf(tea).name)}</p>
        <div class="bag__qty">
          <button type="button" data-dec="${i}" aria-label="${esc(T('bag.remove'))}"><img src="icons/minus.svg" alt="" /></button>
          <span>${q}</span>
          <button type="button" data-inc="${i}" aria-label="+"><img src="icons/plus.svg" alt="" /></button>
        </div>
      </div>
      <span class="bag__line-price">${money(lang, tea.usd * q, tea.cny * q)}</span>
    </li>`).join('');
  $('.bag__sum').textContent = money(lang, entries.reduce((s, e) => s + e.tea.usd * e.q, 0), entries.reduce((s, e) => s + e.tea.cny * e.q, 0));
  $('.bag__empty').hidden = count > 0;
  $('.bag__foot').hidden = count === 0;
}

function addToBag(i, btn) {
  const tea = teas[i];
  bag[tea.slug] = (bag[tea.slug] || 0) + 1;
  saveBag();
  const target = $('.bag-btn__count');
  const label = $('span', btn);
  btn.classList.add('is-done');
  label.textContent = T('tea.added');
  setTimeout(() => { btn.classList.remove('is-done'); label.textContent = T('tea.add'); }, 1600);
  const done = () => { renderBag(); target.classList.remove('is-bump'); void target.offsetWidth; target.classList.add('is-bump'); };
  if (reduce) return done();
  // A small canister, with its line, travels to the bag.
  const src = btn.getBoundingClientRect();
  const dst = target.getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'flyer';
  fly.style.cssText = `left:${src.left}px;top:${src.top - 40}px;width:28px;height:44px;background:${tea.colour};box-shadow:inset 0 -${Math.round(44 * tea.line)}px 0 -${Math.round(44 * tea.line) - 1.5}px ${tea.onColour}`;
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
    if (inc) { bag[teas[inc.dataset.inc].slug]++; saveBag(); renderBag(); }
    if (dec) {
      const s = teas[dec.dataset.dec].slug;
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
    if (b) addToBag(+b.dataset.add, b);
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

renderSlit();
applyLang();

const lenis = new Lenis({ lerp: 0.09, smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const target = $(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  lenis.scrollTo(target, { duration: reduce ? 0 : 1.4 });
}));
$('.lang').addEventListener('click', switchLang);

scaleScene();
initSteep();
initShelf();
initBag(lenis);
initLetter();
selectSteep(steep.sel);
ScrollTrigger.create({ trigger: '.steep', start: 'top 72px', end: 'bottom 72px', onToggle: (s) => s.isActive && setFg('ink') });
ScrollTrigger.create({ trigger: '.footer', start: 'top 72px', end: 'bottom top', onToggle: (s) => setFg(s.isActive ? 'paper' : 'ink') });

// One orchestrated entrance: the line is drawn along the bottom of the canister.
if (!reduce) {
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from(edgeTop, { scaleX: 0, duration: 1.4, ease: 'power2.inOut' }, 0)
    .from(edgeBot, { scaleX: 0, duration: 1.4, ease: 'power2.inOut' }, 0)
    .from(num, { opacity: 0, duration: 1 }, 0.9)
    .from('.intro > *', { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 1)
    .from('.header, .cue', { opacity: 0, duration: 0.8 }, 1.2);
}

addEventListener('resize', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());
