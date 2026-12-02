import '@fontsource-variable/noto-sans-sc';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { teas, t, initialLang, saveLang, price, money } from './i18n.js';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let lang = initialLang();
const T = (k, v) => t(lang, k, v);
const tf = (tea) => tea[lang];

/* ------------------------------------------------------------------ */
/* Render the parts built from tea data                                */
/* ------------------------------------------------------------------ */

function renderPanels() {
  const track = $('.scale__track');
  track.innerHTML = teas.map((tea, i) => {
    const below = tea.line > 0.5;
    const info = `
      <dl class="panel__info">
        <div><dt data-i18n="meta.origin"></dt><dd data-tf="${i}:origin"></dd></div>
        <div><dt data-i18n="meta.notes"></dt><dd data-tf="${i}:notes"></dd></div>
        <div><dt data-i18n="meta.water"></dt><dd>${tea.temp} °C</dd></div>
        <div><dt data-i18n="meta.first"></dt><dd>${tea.first} <span data-i18n="seconds"></span></dd></div>
        <div><dt data-i18n="meta.steeps"></dt><dd data-tf="${i}:steeps"></dd></div>
      </dl>
      <div class="panel__buy">
        <span class="panel__price" data-price="${i}"></span>
        <button class="btn-line" type="button" data-add="${i}" data-cursor="add"><span data-i18n="tea.add"></span></button>
      </div>`;
    const name = `<h3 class="panel__name" data-tf="${i}:name"></h3>`;
    return `
    <article class="panel ${below ? 'panel--below' : ''}" data-tea="${tea.no}" style="--lf:${tea.line}" aria-labelledby="pn-${i}">
      <span class="panel__han" aria-hidden="true" data-tf="${i}:alt"></span>
      <figure class="panel__photo" data-cursor="view">
        <img class="tint" src="img/${tea.img}.webp" alt="" loading="lazy" />
        <img class="true" src="img/${tea.img}.webp" alt="" loading="lazy" />
      </figure>
      <div class="panel__above">${below ? '' : name}</div>
      <div class="panel__below">${below ? name : ''}${info}</div>
    </article>`;
  }).join('');
  $$('.panel__name', track).forEach((h, i) => (h.id = `pn-${i}`));
  $('.scale__pips').innerHTML = teas.map(() => '<i></i>').join('');
}

function renderPicker() {
  $('.ritual__picker').innerHTML = teas.map((tea, i) => `
    <button class="pick" type="button" role="radio" aria-checked="${i === 4}" data-pick="${i}" data-tea="${tea.no}">
      <span class="pick__name" data-tf="${i}:name"></span><span class="pick__sw"></span>
    </button>`).join('');
}

function renderOrigins() {
  $('.origins__list').innerHTML = teas.map((tea, i) => `
    <li class="origin" data-tea="${tea.no}" data-idx="${i}">
      <span class="origin__place" data-tf="${i}:origin"></span>
      <span class="origin__han" data-tf-other="${i}:origin"></span>
      <span class="origin__tea" data-tf="${i}:name"></span>
      <img class="origin__img" src="img/${tea.img}.webp" alt="" loading="lazy" />
    </li>`).join('');
  $('.origins__float-inner').innerHTML = teas.map((tea) => `<img src="img/${tea.img}.webp" alt="" />`).join('');
}

function renderShop() {
  const mark = '<svg class="can__mark" viewBox="11 258 845 1000" aria-hidden="true"><path fill="currentColor" d="M140 1258Q116 1258 93.5 1254.0Q71 1250 54 1241V1118Q68 1122 87.0 1125.0Q106 1128 122 1128Q166 1128 185.0 1107.5Q204 1087 216 1061L253 976L251 1101L11 492H172L331 925H271L430 492H591L357 1089Q335 1145 303.0 1183.0Q271 1221 230.5 1239.5Q190 1258 140 1258ZM611.0 1038V492H761.0V1038ZM516.0 378V258H856.0V378Z"/></svg>';
  $('.shop__grid').innerHTML = teas.map((tea, i) => `
    <li class="item" data-tea="${tea.no}">
      <div class="can ${tea.line > 0.5 ? 'can--below' : ''}" aria-hidden="true">
        <span class="can__name" data-tf="${i}:name"></span>${mark}<span class="can__no">${tea.no}</span>
      </div>
      <div class="item__row"><span class="item__name" data-tf="${i}:name"></span><span class="item__price"><span data-price="${i}"></span> / <span data-i18n="shop.size"></span></span></div>
      <button class="btn-line" type="button" data-add="${i}" data-cursor="add"><span data-i18n="tea.add"></span></button>
    </li>`).join('');
}

/* ------------------------------------------------------------------ */
/* Splitting: characters for the hero, words (or hanzi) for reading    */
/* ------------------------------------------------------------------ */

const fixedWeights = () => {
  const map = new Map();
  teas.forEach((tea) => { map.set(tea.en.name, tea.weight); map.set(tea.zh.name, tea.weight); });
  map.set('200', 200); map.set('二百', 200); map.set('800', 800); map.set('八百', 800);
  return map;
};

function splitChars(el) {
  const text = el.textContent;
  el.innerHTML = Array.from(text).map((c) => `<span class="char">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
}

function splitWords(el) {
  const text = el.textContent.trim();
  const fixed = fixedWeights();
  let tokens;
  if (lang === 'zh') {
    const names = [...fixed.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${names.join('|')})`);
    tokens = text.split(re).filter(Boolean).flatMap((part) => (fixed.has(part) ? [part] : Array.from(part)));
  } else {
    tokens = text.split(/\s+/);
  }
  el.innerHTML = tokens.map((w) => {
    const bare = w.replace(/[.,:;。，：；]/g, '');
    const fw = fixed.get(bare);
    return `<span class="word"${fw ? ` data-fixed="${fw}" style="font-weight:${fw}"` : ''}>${esc(w)}</span>`;
  }).join(lang === 'zh' ? '' : ' ');
}

/* ------------------------------------------------------------------ */
/* Language                                                            */
/* ------------------------------------------------------------------ */

function applyLang() {
  root.lang = lang === 'zh' ? 'zh-Hans' : 'en';
  document.title = T('title');
  $$('[data-i18n]').forEach((el) => (el.textContent = T(el.dataset.i18n)));
  $$('[data-i18n-ph]').forEach((el) => (el.placeholder = T(el.dataset.i18nPh)));
  $$('[data-tf]').forEach((el) => {
    const [i, f] = el.dataset.tf.split(':');
    el.textContent = tf(teas[i])[f];
  });
  $$('[data-tf-other]').forEach((el) => {
    const [i, f] = el.dataset.tfOther.split(':');
    el.textContent = teas[i][lang === 'zh' ? 'en' : 'zh'][f];
  });
  $$('[data-price]').forEach((el) => (el.textContent = price(lang, teas[el.dataset.price])));
  $$('.lang__opt').forEach((o) => o.classList.toggle('is-on', o.dataset.lang === lang));
  $('.lang').setAttribute('aria-label', T('lang.switch'));
  $('.hero__title').setAttribute('aria-label', T('hero.aria'));
  $$('[data-split]').forEach(splitChars);
  $$('[data-words]').forEach(splitWords);
  heroBase();
  updateRitualLabels();
  renderBag();
}

function switchLang() {
  const next = lang === 'en' ? 'zh' : 'en';
  const wipe = $('.wipe');
  const tea = teas[Math.floor(Math.random() * teas.length)];
  wipe.style.setProperty('--tea', tea.colour);
  const go = () => {
    lang = next;
    saveLang(lang);
    applyLang();
    ScrollTrigger.refresh();
  };
  if (reduce) return go();
  gsap.timeline()
    .set(wipe, { transformOrigin: '50% 100%' })
    .to(wipe, { scaleY: 1, duration: 0.5, ease: 'power3.inOut' })
    .add(go)
    .set(wipe, { transformOrigin: '50% 0%' })
    .to(wipe, { scaleY: 0, duration: 0.6, ease: 'power3.inOut', delay: 0.05 });
}

/* ------------------------------------------------------------------ */
/* Theme + the line                                                    */
/* ------------------------------------------------------------------ */

const line = $('.line');
const lineLabel = $('.line__label');
const lineY = gsap.quickTo(line, 'y', { duration: reduce ? 0 : 1, ease: 'power3.out' });
let lineFrac = 0.5;

function setFg(name) {
  if (root.dataset.fg === name) return;
  root.dataset.fg = name;
  root.style.setProperty('--fg', name === 'paper' ? 'var(--paper)' : 'var(--ink)');
  root.style.setProperty('--fg-inv', name === 'paper' ? 'var(--ink)' : 'var(--paper)');
}

function setLine(frac, label = '') {
  if (frac == null) { line.classList.add('is-hidden'); return; }
  line.classList.remove('is-hidden');
  lineFrac = frac;
  lineY(window.innerHeight * (1 - frac));
  lineLabel.textContent = label;
}

/* ------------------------------------------------------------------ */
/* Hero: weight ramps across the headline, the cursor mirrors it       */
/* ------------------------------------------------------------------ */

let heroChars = [];
const pointer = { x: -9999, y: -9999 };

function heroBase() {
  heroChars = $$('.hero .char');
  const n = heroChars.length;
  heroChars.forEach((c, i) => {
    c._base = Math.round(lerp(200, 800, n > 1 ? i / (n - 1) : 0));
    c._w = c._base;
    c.style.fontWeight = c._base;
  });
}

let heroVisible = true;
function heroTick() {
  if (!heroVisible || !fine || reduce || !root.classList.contains('is-loaded')) return;
  for (const c of heroChars) {
    const r = c.getBoundingClientRect();
    const dx = pointer.x - (r.left + r.width / 2);
    const dy = pointer.y - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    const infl = clamp(1 - d / 380);
    const target = lerp(c._base, 1000 - c._base, infl * infl);
    c._w = lerp(c._w, target, 0.14);
    c.style.fontWeight = Math.round(c._w);
  }
}

/* ------------------------------------------------------------------ */
/* Intro                                                               */
/* ------------------------------------------------------------------ */

function intro(lenis) {
  if (reduce) { root.classList.add('is-loaded'); setFg('ink'); setLine(0.5); return; }
  lenis.stop();
  window.scrollTo(0, 0);
  setFg('paper');
  gsap.set(line, { y: innerHeight / 2, scaleX: 0 });
  const num = $('.intro__num');
  const counter = { v: 0 };
  heroChars.forEach((c) => (c.style.fontWeight = 200));
  gsap.timeline({ defaults: { ease: 'power3.inOut' } })
    .to(counter, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(counter.v)) }, 0)
    .to(line, { scaleX: 1, duration: 1.7, ease: 'power2.inOut' }, 0)
    .to('.intro__count', { opacity: 0, duration: 0.3 }, 1.75)
    .add(() => setFg('ink'), 1.9)
    .to('.intro__half--top', { yPercent: -100, duration: 1.1 }, 1.9)
    .to('.intro__half--bottom', { yPercent: 100, duration: 1.1 }, 1.9)
    .from('.hero__row', { yPercent: (i) => (i ? -40 : 40), opacity: 0, duration: 1.2, ease: 'power4.out', stagger: 0.08 }, 2.05)
    .to(heroChars, { fontWeight: (i) => heroChars[i]._base, duration: 1.4, ease: 'power2.out', stagger: 0.035 }, 2.1)
    .from('.header, .hero__foot, .hero__ramp span', { opacity: 0, y: 12, duration: 0.8, stagger: 0.04, ease: 'power2.out' }, 2.5)
    .add(() => { root.classList.add('is-loaded'); lenis.start(); ScrollTrigger.refresh(); }, 2.9);
}

/* ------------------------------------------------------------------ */
/* Scroll scenes                                                       */
/* ------------------------------------------------------------------ */

function sectionThemes() {
  $$('[data-line]').forEach((sec) => {
    if (sec.dataset.line === 'scale') return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (!self.isActive) return;
        if (!sec.classList.contains('slit')) setFg(sec.dataset.fg || 'ink');
        const v = sec.dataset.line;
        setLine(v === 'none' ? null : parseFloat(v));
      },
    });
  });
}

function slitScene() {
  const win = $('.slit__window');
  const img = $('.slit__window img');
  ScrollTrigger.create({
    trigger: '.slit',
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      const open = gsap.parseEase('power3.inOut')(clamp(p / 0.5));
      const inset = `${(1 - open) * 50}%`;
      win.style.clipPath = `inset(${inset} 0 ${inset} 0)`;
      img.style.transform = `scale(${lerp(1.25, 1, clamp(p / 0.9))})`;
      setFg(open > 0.4 ? 'paper' : 'ink');
      const words = $$('.slit__text .word');
      const k = clamp((p - 0.42) / 0.4) * (words.length + 2);
      words.forEach((w, i) => {
        const a = clamp(k - i);
        w.style.opacity = a;
        w.style.transform = `translateY(${(1 - a) * 0.3}em)`;
      });
    },
  });
}

let scaleTween;
function scaleScene() {
  const track = $('.scale__track');
  const hudNum = $('.scale__hud-num');
  const hud = $('.scale__hud');
  const pips = $$('.scale__pips i');
  const dist = () => track.scrollWidth - innerWidth;
  scaleTween = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: '.scale',
      pin: true,
      scrub: 0.8,
      start: 'top top',
      end: () => `+=${dist() * 1.15}`,
      invalidateOnRefresh: true,
      onToggle: (self) => self.isActive && update(self.progress),
      onUpdate: (self) => update(self.progress),
    },
  });
  function update(p) {
    const f = p * (teas.length - 1);
    const a = Math.floor(f);
    const b = Math.min(a + 1, teas.length - 1);
    const k = gsap.parseEase('power2.inOut')(f - a);
    const ox = lerp(teas[a].line, teas[b].line, k);
    const i = Math.round(f);
    const dark = teas[i].onColour !== '#111111';
    setFg(dark ? 'paper' : 'ink');
    hud.style.setProperty('--hud', dark ? 'var(--paper)' : 'var(--ink)');
    hudNum.textContent = Math.round(ox * 100);
    pips.forEach((pip, j) => pip.classList.toggle('is-on', j === i));
    setLine(ox);
  }
  $$('.panel').forEach((panel) => {
    const photo = $$('.panel__photo img', panel);
    const name = $('.panel__name', panel);
    const han = $('.panel__han', panel);
    const st = { containerAnimation: scaleTween, trigger: panel, start: 'left right', end: 'right left', scrub: true };
    gsap.fromTo(photo, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: st });
    gsap.fromTo(name, { x: () => innerWidth * 0.12 }, { x: () => -innerWidth * 0.12, ease: 'none', scrollTrigger: { ...st } });
    gsap.fromTo(han, { yPercent: 12 }, { yPercent: -12, ease: 'none', scrollTrigger: { ...st } });
  });
}

function manifestoScene() {
  ScrollTrigger.create({
    trigger: '.manifesto',
    start: 'top 75%',
    end: 'bottom 70%',
    scrub: true,
    onUpdate: (self) => {
      const words = $$('.manifesto__text .word');
      const k = self.progress * (words.length + 6);
      words.forEach((w, i) => {
        const d = k - i;
        const on = clamp(d / 2);
        w.style.color = on > 0.5 ? 'var(--ink)' : 'var(--rule)';
        if (w.dataset.fixed) return;
        const peak = clamp(d / 2) * (1 - clamp((d - 2) / 6) * 0.5);
        w.style.fontWeight = Math.round(200 + 600 * peak);
      });
    },
  });
}

function stripScene(lenis) {
  const row = $('.strip__row');
  gsap.fromTo(row, { x: 0 }, {
    x: () => -(row.scrollWidth - innerWidth * 0.9),
    ease: 'none',
    scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
  });
  const skew = gsap.quickTo($$('.strip figure'), 'skewX', { duration: 0.5, ease: 'power3.out' });
  lenis.on('scroll', ({ velocity }) => skew(clamp(velocity * -0.25, -7, 7)));
}

function footerScene() {
  gsap.to('.footer__stroke', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'top 20%', scrub: 0.6 },
  });
}

function heroScene() {
  gsap.to('.hero__row:not(.hero__row--2)', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__row--2', { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: (s) => (heroVisible = s.isActive) });
}

/* ------------------------------------------------------------------ */
/* Ritual: press and hold                                              */
/* ------------------------------------------------------------------ */

const ritual = { sel: 4, start: 0, raf: 0, down: false };

function updateRitualLabels() {
  const tea = teas[ritual.sel];
  const mark = $('.vessel__mark-label');
  if (mark) mark.textContent = T('ritual.target', { t: tea.first, c: tea.temp });
  const holdText = $('.hold__text');
  if (holdText) holdText.textContent = T(ritual.down ? 'ritual.holding' : 'ritual.hold');
}

function selectTea(i) {
  ritual.sel = i;
  const tea = teas[i];
  $$('.pick').forEach((p, j) => p.setAttribute('aria-checked', String(j === i)));
  $('.vessel').dataset.tea = tea.no;
  $('.ritual__photo').dataset.tea = tea.no;
  const img = $('.ritual__photo img');
  gsap.to(img, { opacity: 0, duration: 0.25, onComplete: () => { img.src = `img/${tea.img}.webp`; gsap.to(img, { opacity: 1, duration: 0.5 }); } });
  resetVessel();
  $('.ritual__verdict').textContent = '';
  updateRitualLabels();
}

function resetVessel() {
  gsap.to('.vessel__liquid', { scaleY: 0, duration: 0.6, ease: 'power3.inOut' });
  gsap.to('.hold__fill', { scaleX: 0, duration: 0.4 });
  $('.vessel__liquid').classList.remove('is-over');
  $('.vessel__secs').textContent = '0.0';
}

function initRitual() {
  const hold = $('.hold');
  const liquid = $('.vessel__liquid');
  const fill = $('.hold__fill');
  const secs = $('.vessel__secs');

  $('.ritual__picker').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (b) selectTea(+b.dataset.pick);
  });
  $('.ritual__picker').addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const n = (ritual.sel + dir + teas.length) % teas.length;
    selectTea(n);
    $$('.pick')[n].focus();
  });

  const tick = () => {
    const tea = teas[ritual.sel];
    const el = (performance.now() - ritual.start) / 1000;
    const max = tea.first * 2;
    const f = clamp(el / max);
    liquid.style.transform = `scaleY(${f})`;
    fill.style.transform = `scaleX(${f})`;
    liquid.classList.toggle('is-over', el > tea.first * 1.3);
    secs.textContent = el.toFixed(1);
    ritual.raf = requestAnimationFrame(tick);
  };
  const down = (e) => {
    if (ritual.down) return;
    if (e) e.preventDefault();
    ritual.down = true;
    hold.classList.add('is-down');
    liquid.classList.remove('is-over');
    gsap.killTweensOf([liquid, fill]);
    ritual.start = performance.now();
    updateRitualLabels();
    $('.ritual__verdict').textContent = '';
    tick();
  };
  const up = () => {
    if (!ritual.down) return;
    ritual.down = false;
    cancelAnimationFrame(ritual.raf);
    hold.classList.remove('is-down');
    const tea = teas[ritual.sel];
    const el = (performance.now() - ritual.start) / 1000;
    const r = el / tea.first;
    const key = r < 0.75 ? 'ritual.under' : r <= 1.3 ? 'ritual.ok' : 'ritual.over';
    $('.ritual__verdict').textContent = T(key, { s: el.toFixed(1) });
    updateRitualLabels();
    gsap.to(fill, { scaleX: 0, duration: 0.6, ease: 'power3.out' });
  };
  hold.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
  hold.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
  hold.addEventListener('blur', up);
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ------------------------------------------------------------------ */
/* Origins: the photo follows the cursor and opens along a line        */
/* ------------------------------------------------------------------ */

function initOrigins() {
  if (!fine) return;
  const list = $('.origins__list');
  const float = $('.origins__float');
  const inner = $('.origins__float-inner');
  const imgs = $$('img', inner);
  const fx = gsap.quickTo(float, 'x', { duration: 0.7, ease: 'power3.out' });
  const fy = gsap.quickTo(float, 'y', { duration: 0.7, ease: 'power3.out' });
  const rot = gsap.quickTo(float, 'rotation', { duration: 0.9, ease: 'power3.out' });
  let lastX = 0;
  list.addEventListener('pointerenter', () => gsap.to(float, { clipPath: 'inset(0% 0 0% 0)', duration: 0.7, ease: 'power3.out' }));
  list.addEventListener('pointerleave', () => gsap.to(float, { clipPath: 'inset(50% 0 50% 0)', duration: 0.5, ease: 'power3.in' }));
  list.addEventListener('pointermove', (e) => {
    fx(e.clientX + 32);
    fy(e.clientY - 190);
    rot(clamp((e.clientX - lastX) * 0.4, -8, 8));
    lastX = e.clientX;
    const row = e.target.closest('.origin');
    if (!row) return;
    const i = +row.dataset.idx;
    imgs.forEach((im, j) => im.classList.toggle('is-on', j === i));
    inner.style.background = teas[i].colour;
  });
}

/* ------------------------------------------------------------------ */
/* Bag                                                                 */
/* ------------------------------------------------------------------ */

const BAG_KEY = 'yi-bag';
let bag = {};
try { bag = JSON.parse(localStorage.getItem(BAG_KEY)) || {}; } catch { bag = {}; }
const saveBag = () => { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch { /* storage unavailable */ } };

function renderBag() {
  const list = $('.bag__items');
  if (!list) return;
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
  const usd = entries.reduce((s, e) => s + e.tea.usd * e.q, 0);
  const cny = entries.reduce((s, e) => s + e.tea.cny * e.q, 0);
  $('.bag__sum').textContent = money(lang, usd, cny);
  $('.bag__empty').hidden = count > 0;
  $('.bag__foot').hidden = count === 0;
}

function addToBag(i, fromEl) {
  const tea = teas[i];
  bag[tea.slug] = (bag[tea.slug] || 0) + 1;
  saveBag();
  const target = $('.bag-btn__count');
  const done = () => {
    renderBag();
    target.classList.remove('is-bump');
    void target.offsetWidth;
    target.classList.add('is-bump');
  };
  const btn = fromEl.closest('[data-add]');
  if (btn) {
    const label = $('span', btn);
    btn.classList.add('is-done');
    label.textContent = T('tea.added');
    setTimeout(() => { btn.classList.remove('is-done'); label.textContent = T('tea.add'); }, 1600);
  }
  if (reduce) return done();
  const src = (fromEl.closest('.item')?.querySelector('.can') || fromEl).getBoundingClientRect();
  const dst = target.getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'flyer';
  fly.style.cssText = `left:${src.left}px;top:${src.top}px;width:${src.width}px;height:${src.height}px;background:${tea.colour}`;
  document.body.appendChild(fly);
  gsap.timeline({ onComplete: () => { fly.remove(); done(); } })
    .to(fly, { x: dst.left - src.left, width: dst.width, duration: 0.8, ease: 'power3.inOut' }, 0)
    .to(fly, { y: dst.top - src.top, height: dst.height, duration: 0.8, ease: 'power4.in' }, 0);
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

/* ------------------------------------------------------------------ */
/* Cursor                                                              */
/* ------------------------------------------------------------------ */

function initCursor() {
  if (!fine || reduce) return;
  root.classList.add('has-cursor');
  const cur = $('.cursor');
  const bar = $('.cursor__bar');
  const label = $('.cursor__label');
  const cx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3.out' });
  const cy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3.out' });
  const sx = gsap.quickTo(bar, 'scaleX', { duration: 0.4, ease: 'power3.out' });
  let lx = 0;
  let ly = 0;
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    cx(e.clientX);
    cy(e.clientY);
    const v = Math.hypot(e.clientX - lx, e.clientY - ly);
    sx(1 + Math.min(v / 18, 3));
    lx = e.clientX;
    ly = e.clientY;
  });
  document.addEventListener('pointerover', (e) => {
    const el = e.target.closest('[data-cursor], a, button');
    if (!el) { cur.classList.remove('is-active'); label.textContent = ''; return; }
    cur.classList.add('is-active');
    const k = el.dataset.cursor;
    label.textContent = k ? T(`cursor.${k}`) : '';
  });
  document.addEventListener('pointerleave', () => cx(-100));
}

/* ------------------------------------------------------------------ */
/* Newsletter                                                          */
/* ------------------------------------------------------------------ */

function initLetter() {
  const form = $('.letter');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#email');
    const msg = $('.letter__msg');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    msg.textContent = T(ok ? 'footer.ok' : 'footer.err');
    input.setAttribute('aria-invalid', String(!ok));
    if (ok) input.value = '';
  });
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

renderPanels();
renderPicker();
renderOrigins();
renderShop();
applyLang();

const lenis = new Lenis({ lerp: 0.085, smoothWheel: !reduce });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => { lenis.raf(time * 1000); heroTick(); });
gsap.ticker.lagSmoothing(0);

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? 0 : $(id);
  if (target === null) return;
  e.preventDefault();
  lenis.scrollTo(target, { duration: reduce ? 0 : 1.6 });
}));
$('.lang').addEventListener('click', switchLang);

initCursor();
initRitual();
initOrigins();
initBag(lenis);
initLetter();
updateRitualLabels();

if (!reduce) {
  heroScene();
  slitScene();
  scaleScene();
  manifestoScene();
  stripScene(lenis);
  footerScene();
}
sectionThemes();
intro(lenis);

window.addEventListener('resize', () => setLine(line.classList.contains('is-hidden') ? null : lineFrac));
document.fonts.ready.then(() => ScrollTrigger.refresh());
