// Copy for both languages. Chinese is adapted, not translated word for word:
// tea names lead in hanzi, pinyin takes the secondary role, prices move to yuan,
// and sentences follow Chinese rhythm rather than English syntax.

export const teas = [
  {
    no: '01', slug: 'longjing', photo: 'cupleaves', weight: 200, line: 0.10, colour: '#C9D86B', onColour: '#111111',
    img: 'terraces', temp: 80, first: 15, usd: 38, cny: 268,
    en: { name: 'Longjing', alt: '龙井', kind: 'Green', origin: 'West Lake, Hangzhou', notes: 'Chestnut, spring pea, wet stone', steeps: '4 to 5' },
    zh: { name: '龙井', alt: 'Lóngjǐng', kind: '绿茶', origin: '杭州 西湖', notes: '栗香，春豆，湿石', steeps: '四至五泡' },
  },
  {
    no: '02', slug: 'silver-needle', photo: 'whitepot', weight: 300, line: 0.18, colour: '#D5DCDC', onColour: '#111111',
    img: 'ridges', temp: 85, first: 20, usd: 42, cny: 298,
    en: { name: 'Silver Needle', alt: '白毫银针', kind: 'White', origin: 'Fuding, Fujian', notes: 'Hay, honeydew, white flowers', steeps: '4 to 6' },
    zh: { name: '白毫银针', alt: 'Báiháo Yínzhēn', kind: '白茶', origin: '福建 福鼎', notes: '干草，蜜瓜，白花', steeps: '四至六泡' },
  },
  {
    no: '03', slug: 'raw-puer', photo: 'spoons', weight: 400, line: 0.26, colour: '#93A66A', onColour: '#111111',
    img: 'forest', temp: 95, first: 10, usd: 58, cny: 418,
    en: { name: 'Raw Pu’er', alt: '生普', kind: 'Pu’er', origin: 'Lincang, Yunnan', notes: 'Camphor, bitter melon, long finish', steeps: '8 to 10' },
    zh: { name: '生普', alt: 'Shēng Pǔ', kind: '普洱', origin: '云南 临沧', notes: '樟香，苦瓜，回甘悠长', steeps: '八至十泡' },
  },
  {
    no: '04', slug: 'dancong', photo: 'glasspot', weight: 500, line: 0.42, colour: '#F0A43C', onColour: '#111111',
    img: 'clouds', temp: 95, first: 10, usd: 46, cny: 328,
    en: { name: 'Dancong', alt: '单丛', kind: 'Oolong', origin: 'Phoenix Mountain, Guangdong', notes: 'Lychee honey, orchid, apricot', steeps: '6 to 8' },
    zh: { name: '单丛', alt: 'Dāncōng', kind: '乌龙', origin: '广东 凤凰山', notes: '荔枝蜜，兰香，杏', steeps: '六至八泡' },
  },
  {
    no: '05', slug: 'da-hong-pao', photo: 'claypot', weight: 650, line: 0.58, colour: '#C93C22', onColour: '#FAFAF8',
    img: 'karst', temp: 95, first: 10, usd: 52, cny: 368,
    en: { name: 'Da Hong Pao', alt: '大红袍', kind: 'Oolong', origin: 'Wuyi Mountains, Fujian', notes: 'Charcoal, dried plum, wet rock', steeps: '6 to 8' },
    zh: { name: '大红袍', alt: 'Dà Hóng Páo', kind: '岩茶', origin: '福建 武夷山', notes: '炭焙，乌梅，岩韵', steeps: '六至八泡' },
  },
  {
    no: '06', slug: 'lapsang', photo: 'bowl', weight: 800, line: 0.76, colour: '#5B1E1A', onColour: '#FAFAF8',
    img: 'pines', temp: 90, first: 10, usd: 36, cny: 258,
    en: { name: 'Lapsang', alt: '正山小种', kind: 'Black', origin: 'Tongmu, Fujian', notes: 'Pinewood smoke, longan, cacao', steeps: '5 to 6' },
    zh: { name: '正山小种', alt: 'Zhèngshān Xiǎozhǒng', kind: '红茶', origin: '福建 桐木关', notes: '松烟，桂圆，可可', steeps: '五至六泡' },
  },
];

export const dict = {
  en: {
    'hero.kicker': 'yī tea',
    'hero.headline': 'Six teas. One line.',
    'hero.lede': 'Chinese tea, ordered by oxidation. From the palest spring green to the deepest pine smoke.',
    'hero.shop': 'Shop the shelf',
    'hero.steep': 'Steep one',
    'hero.from': 'From {p}',
    'six.title': 'Get to know the six.',
    'six.sub': 'Each canister carries one line, set at the height of its oxidation.',
    'six.prev': 'Previous tea', 'six.next': 'Next tea', 'six.go': 'Show {n}',
    'nav.scale': 'Teas', 'nav.process': 'Process', 'nav.journal': 'Journal', 'nav.steep': 'Steep', 'nav.shelf': 'Shelf',
    'scale.title': 'One leaf, six teas.',
    'scale.sub': 'Six Chinese teas, ordered by how long the leaf has met the air. Scroll, and the screen oxidises with them.',
    'scale.end': 'Fully oxidised. Now steep one.',
    'meta.weight': 'Weight', 'meta.line': 'Line', 'meta.brew': 'Brew',
    'brew': '{c} °C, {t} s, {n} steeps',
    'steep.title': 'Steep by feel.',
    'steep.sub': 'Pick a tea. Press and hold anywhere on this screen, and let go when you think the cup is ready.',
    'steep.subTouch': 'Pick a tea. Press and hold the button, and let go when you think the cup is ready.',
    'shelf.title': 'The shelf',
    'shelf.sub': '50 g canisters. Open one to read it.',
    'shelf.open': 'Open {n}',
    skip: 'Skip to content',
    loader: 'Oxidising',
    'nav.teas': 'Teas', 'nav.ritual': 'Ritual', 'nav.origins': 'Origins', 'nav.shop': 'Shop',
    'bag.label': 'Bag',
    'hero.l1': 'One leaf,',
    'hero.l2': 'six teas.',
    'hero.aria': 'One leaf, six teas.',
    'hero.sub': 'yī sells six Chinese teas, ordered by how long the leaf has met the air. The lighter the word, the greener the cup.',
    'hero.cue': 'Scroll to oxidise',
    'slit.text': 'Picked by hand in six regions of China, from the shores of West Lake to the cliffs of Wuyi.',
    'scale.label': 'Oxidation',
    'meta.origin': 'Origin', 'meta.notes': 'Tastes of', 'meta.water': 'Water', 'meta.first': 'First steep', 'meta.steeps': 'Steeps',
    seconds: 's',
    'tea.add': 'Add to bag', 'tea.added': 'Added to bag',
    manifesto: 'Weight is oxidation. Every tea name here is set in the weight of its leaf. Longjing barely presses the page at 200. Lapsang sits at 800, dense as its smoke. Read the shelf the way you would read a cup: by how much light gets through.',
    strip: 'Six teas, one ritual',
    'ritual.title': 'Steep by feel.',
    'ritual.sub': 'Pick a tea, then press and hold. Let go when you think the cup is ready.',
    'ritual.hold': 'Hold to steep',
    'ritual.holding': 'Steeping',
    'ritual.target': 'First steep {t} s at {c} °C',
    'ritual.under': '{s} s. Too light. Hold a little longer on the next steep.',
    'ritual.ok': '{s} s. That is the cup. Pour now.',
    'ritual.over': '{s} s. Strong and bitter. Shorten the next steep.',
    'origins.title': 'Where the leaves grow',
    'shop.title': 'The shelf',
    'shop.sub': '50 g canisters. The line on each one marks its oxidation.',
    'shop.size': '50 g',
    'bag.title': 'Your bag', 'bag.close': 'Close', 'bag.empty': 'Your bag is empty. Pick a tea from the shelf.',
    'bag.total': 'Total', 'bag.checkout': 'Check out', 'bag.remove': 'Remove',
    'bag.checkoutDone': 'Checkout is not open yet. yī is a study, not a shop.',
    'footer.title': 'Letters from the leaf',
    'footer.sub': 'One email per harvest. No more.',
    'footer.placeholder': 'Email address',
    'footer.subscribe': 'Subscribe',
    'footer.ok': 'Subscribed. The next letter arrives with the spring harvest.',
    'footer.err': 'Enter an email address like name@example.com.',
    'footer.note': 'yī is a fictional brand created for a portfolio study. Photography from Unsplash.',
    'cursor.hold': 'Hold', 'cursor.view': 'Look', 'cursor.lang': '中文', 'cursor.add': 'Add', 'cursor.drag': 'Scroll',
    'lang.switch': 'Switch to Chinese',
    title: 'yī 一, six Chinese teas ordered by oxidation',
  },
  zh: {
    'hero.kicker': '一 茶',
    'hero.headline': '六款茶，一道线。',
    'hero.lede': '依氧化程度排列的中国茶。从最青的春绿，到最深的松烟。',
    'hero.shop': '选购茶叶',
    'hero.steep': '泡一杯',
    'hero.from': '{p} 起',
    'six.title': '认识这六款。',
    'six.sub': '每一罐，都有一道线，标在它氧化的高度。',
    'six.prev': '上一款', 'six.next': '下一款', 'six.go': '查看{n}',
    'nav.scale': '茶品', 'nav.process': '工序', 'nav.journal': '茶志', 'nav.steep': '冲泡', 'nav.shelf': '茶架',
    'scale.title': '一叶，六茶。',
    'scale.sub': '六款中国茶，依茶叶与空气相遇的时长排列。向下滑动，屏幕随之氧化。',
    'scale.end': '氧化已尽。来泡一壶。',
    'meta.weight': '字重', 'meta.line': '线高', 'meta.brew': '冲泡',
    'brew': '{c}°C，{t} 秒，{n}',
    'steep.title': '凭感觉出汤。',
    'steep.sub': '选一款茶，在此屏任意处按住。觉得茶汤刚好时，松手。',
    'steep.subTouch': '选一款茶，按住按钮。觉得茶汤刚好时，松手。',
    'shelf.title': '茶架',
    'shelf.sub': '每罐五十克。打开一罐，细读。',
    'shelf.open': '打开{n}',
    skip: '跳至正文',
    loader: '氧化中',
    'nav.teas': '茶品', 'nav.ritual': '冲泡', 'nav.origins': '产地', 'nav.shop': '选购',
    'bag.label': '购物袋',
    'hero.l1': '一叶，',
    'hero.l2': '六茶。',
    'hero.aria': '一叶，六茶。',
    'hero.sub': '一，只做六款中国茶，依氧化程度排列。字越轻，茶越青。',
    'hero.cue': '向下滑动，静待氧化',
    'slit.text': '从西湖之畔到武夷岩壁，六处茶山，皆以手采。',
    'scale.label': '氧化度',
    'meta.origin': '产地', 'meta.notes': '风味', 'meta.water': '水温', 'meta.first': '首泡', 'meta.steeps': '耐泡',
    seconds: '秒',
    'tea.add': '加入购物袋', 'tea.added': '已加入',
    manifesto: '字重即氧化。本站每一款茶名，皆以其叶的氧化程度定字重：龙井轻至二百，几不着纸；正山小种重至八百，浓如松烟。看茶架，如观茶汤，看光能透过几分。',
    strip: '六款茶，一种仪式',
    'ritual.title': '凭感觉出汤。',
    'ritual.sub': '选一款茶，按住不放。觉得茶汤刚好时，松手。',
    'ritual.hold': '按住浸泡',
    'ritual.holding': '浸泡中',
    'ritual.target': '首泡 {t} 秒，水温 {c}°C',
    'ritual.under': '{s} 秒。偏淡，下一泡可稍久。',
    'ritual.ok': '{s} 秒。正是此味，出汤。',
    'ritual.over': '{s} 秒。偏浓微苦，下一泡宜短。',
    'origins.title': '茶生何处',
    'shop.title': '茶架',
    'shop.sub': '每罐五十克。罐身那道线，标示其氧化程度。',
    'shop.size': '50 克',
    'bag.title': '购物袋', 'bag.close': '关闭', 'bag.empty': '购物袋是空的。去茶架挑一款吧。',
    'bag.total': '合计', 'bag.checkout': '去结算', 'bag.remove': '移除',
    'bag.checkoutDone': '结算尚未开放。一，是一项设计研究，而非商店。',
    'footer.title': '茶叶来信',
    'footer.sub': '每季新茶一封，不多打扰。',
    'footer.placeholder': '电子邮箱',
    'footer.subscribe': '订阅',
    'footer.ok': '已订阅。下一封信，随春茶而至。',
    'footer.err': '请输入有效的邮箱地址，例如 name@example.com。',
    'footer.note': '一（yī）是为作品集研究而创作的虚构品牌。摄影作品来自 Unsplash。',
    'cursor.hold': '按住', 'cursor.view': '细看', 'cursor.lang': 'EN', 'cursor.add': '加入', 'cursor.drag': '滑动',
    'lang.switch': 'Switch to English',
    title: '一 yī，依氧化程度排列的六款中国茶',
  },
};

const KEY = 'yi-lang';

export function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'zh' || q === 'en') return q;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch { /* storage unavailable */ }
  return 'en';
}

export function saveLang(lang) {
  try {
    localStorage.setItem(KEY, lang);
    const url = new URL(location.href);
    if (lang === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
  } catch { /* sandboxed frame */ }
}

export const t = (lang, key, vars = {}) =>
  (dict[lang][key] ?? dict.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

export const price = (lang, tea) => (lang === 'zh' ? `¥${tea.cny}` : `$${tea.usd}`);
export const money = (lang, usd, cny) => (lang === 'zh' ? `¥${cny}` : `$${usd}`);
