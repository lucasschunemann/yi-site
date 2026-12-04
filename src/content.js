// Long-form copy for the editorial sections, in both languages.
// Chinese is written for Chinese readers, not translated line by line.

export const process = {
  en: {
    title: 'From leaf to six.',
    sub: 'Every tea on this shelf begins as the same leaf, Camellia sinensis. What changes is how long it meets the air, and what happens after.',
    steps: [
      { name: 'Pick', han: '采', img: 'terraces', text: 'Two leaves and a bud, picked by hand at first light, before the sun warms them. A good picker fills a basket in a morning; a careless one bruises it in a minute.' },
      { name: 'Wither', han: '萎', img: 'leaves', text: 'The leaves rest on bamboo trays for hours. They soften, lose a third of their water, and start to smell of fruit instead of grass.' },
      { name: 'Roll', han: '揉', img: 'spoons', text: 'Rolling breaks the cell walls so the leaf can meet the air. It is the moment green tea and black tea part ways.' },
      { name: 'Oxidise', han: '氧', img: 'glasspot', text: 'Left in the air, the leaf darkens. Ten per cent for Longjing, seventy-six for Lapsang. That number is the line on every canister.' },
      { name: 'Fire', han: '焙', img: 'claypot', text: 'Heat stops the change for good. A hot wok for Longjing, slow charcoal for Da Hong Pao, pinewood smoke for Lapsang.' },
    ],
  },
  zh: {
    title: '一叶，成六茶。',
    sub: '茶架上的每一款茶，都始于同一片叶子：茶树。不同的，是它与空气相遇多久，以及之后的工序。',
    steps: [
      { name: '采摘', han: '采', img: 'terraces', text: '一芽两叶，趁晨光手采，赶在日头晒暖之前。好的采茶人，一个早晨采满一篓；手重的人，一分钟便伤了叶。' },
      { name: '萎凋', han: '萎', img: 'leaves', text: '鲜叶摊在竹匾上，静置数个时辰。叶质变软，失去三成水分，青草气渐渐转为果香。' },
      { name: '揉捻', han: '揉', img: 'spoons', text: '揉捻破开叶细胞，让茶叶与空气相遇。绿茶与红茶，就在这一步分道。' },
      { name: '氧化', han: '氧', img: 'glasspot', text: '茶叶在空气中慢慢变深。龙井一成，正山小种七成六。这个数字，就是每一罐茶上的那道线。' },
      { name: '焙火', han: '焙', img: 'claypot', text: '以火定格。龙井用热锅炒，大红袍用炭火慢焙，正山小种用松烟熏。' },
    ],
  },
};

export const box = {
  en: {
    name: 'The Six',
    title: 'The whole scale. One box.',
    sub: 'All six teas in 10 g tins, from the palest green at 10% to pine smoke at 76%. Enough for a slow afternoon of tasting, in order.',
    note: 'Six tins, 10 g each. Brewing card in English and Chinese.',
    add: 'Add The Six to bag',
    usd: 48, cny: 338,
  },
  zh: {
    name: '六茶礼盒',
    title: '六道氧化，一盒装下。',
    sub: '六款茶，各十克小罐。从一成氧化的嫩绿，到七成六的松烟。足够一个慢下来的午后，依序品完。',
    note: '六罐，每罐十克。附中英文冲泡卡。',
    add: '将礼盒加入购物袋',
    usd: 48, cny: 338,
  },
};

export const compare = {
  en: {
    title: 'Which tea is yours?',
    sub: 'Six teas, side by side. Read across a row to see the scale at work.',
    rows: { kind: 'Kind', line: 'Oxidation', origin: 'Origin', water: 'Water', first: 'First steep', steeps: 'Steeps', notes: 'Tastes of', price: '50 g' },
  },
  zh: {
    title: '哪一款，是你的茶？',
    sub: '六款并列。横向读一行，便能看见氧化如何起作用。',
    rows: { kind: '茶类', line: '氧化度', origin: '产地', water: '水温', first: '首泡', steeps: '耐泡', notes: '风味', price: '50 克' },
  },
};

export const journal = {
  en: {
    title: 'Journal',
    sub: 'Field notes from the six places our tea comes from.',
    read: 'Read', close: 'Close', mins: '{n} min read',
    quote: { text: 'Rock bones, flower fragrance.', source: 'Yán gǔ huā xiāng, the phrase growers in Wuyi use for their tea' },
    stories: [
      {
        img: 'karst', tea: '05', mins: 4, place: 'Wuyi Mountains, Fujian',
        title: 'The taste of rock',
        dek: 'Why growers in the Wuyi Mountains speak of yán yùn, the rock rhyme, and what it means in the cup.',
        body: [
          'Da Hong Pao grows in narrow gorges between cliffs of red sandstone. The bushes get a few hours of direct sun a day; the rest is mist and reflected light. The soil is thin, broken rock.',
          'Growers call the result yán yùn, the rock rhyme: a mineral, drying finish that stays at the back of the mouth after the tea is gone. It is hard to describe and easy to recognise once you have tasted it next to a tea grown on open slopes.',
          'Slow charcoal roasting does the rest. Done well, it leaves the leaf tasting of dried plum and warm stone rather than of fire.',
        ],
      },
      {
        img: 'terraces', tea: '01', mins: 3, place: 'West Lake, Hangzhou',
        title: 'A minute in the wok',
        dek: 'Longjing is fired by hand in a hot wok and pressed flat against its sides. The whole art fits inside a minute.',
        body: [
          'Longjing is picked in early spring, ideally before the Qingming festival in April. The leaves are tiny, and they spoil quickly.',
          'Firing happens in a wok heated well past the point where a hand could stay on it. The maker presses, shakes and flattens the leaves against the metal with a bare palm, again and again, until the leaf is dry, flat and the colour of new jade.',
          'That brief heat is why Longjing tastes of chestnut and spring peas rather than grass.',
        ],
      },
      {
        img: 'pines', tea: '06', mins: 3, place: 'Tongmu, Fujian',
        title: 'Smoke, by accident',
        dek: 'Lapsang’s pine smoke began, by most accounts, as a way to dry leaves in a hurry.',
        body: [
          'The story told in Tongmu village goes like this: in the Qing dynasty, soldiers passing through held up the tea makers for days. To save the leaves, they dried them quickly over fires of local pine.',
          'Whether or not it happened that way, the smoke stayed. Lapsang is still dried over pinewood in wooden lofts, and the best of it tastes of longan and cacao under the smoke, not of smoke alone.',
        ],
      },
    ],
  },
  zh: {
    title: '茶志',
    sub: '来自六处茶山的田野笔记。',
    read: '阅读', close: '关闭', mins: '约 {n} 分钟',
    quote: { text: '岩骨花香。', source: '武夷茶农形容岩茶的说法' },
    stories: [
      {
        img: 'karst', tea: '05', mins: 4, place: '福建 武夷山',
        title: '岩石的味道',
        dek: '武夷山的茶农为何总说“岩韵”，它又如何落在一杯茶里。',
        body: [
          '大红袍生长在丹霞岩壁之间的狭窄坑涧里。每日直射的阳光不过几个时辰，其余时候是雾，是岩壁反射的光。土薄，多碎石。',
          '茶农称之为“岩韵”：茶汤咽下之后，舌根留着一种矿石般、微微收敛的回味。难以言说，但只要与山坡上的茶并排喝过一次，便能认出。',
          '其余的，交给炭火慢焙。焙得好，茶叶留下的是乌梅与温热石头的气息，而不是火气。',
        ],
      },
      {
        img: 'terraces', tea: '01', mins: 3, place: '杭州 西湖',
        title: '锅中一分钟',
        dek: '龙井以手在热锅中炒制，贴着锅壁压扁。全部的功夫，都在一分钟之内。',
        body: [
          '龙井采于早春，以明前为贵。芽叶细小，离枝便易损。',
          '炒茶的铁锅烧得极热，手掌贴上去便难以停留。炒茶人徒手抓、抖、压、磨，一遍又一遍，直到茶叶干透、扁平，色如新玉。',
          '正是这短暂的高温，让龙井有了栗香与春豆的味道，而非青草气。',
        ],
      },
      {
        img: 'pines', tea: '06', mins: 3, place: '福建 桐木关',
        title: '一缕偶然的烟',
        dek: '正山小种的松烟香，据多数说法，起于一次匆忙的烘干。',
        body: [
          '桐木村流传的故事是这样的：清代时，有军队过境，耽搁了制茶数日。为保住鲜叶，茶农只得用本地松木生火，急急烘干。',
          '无论故事真假，烟香留了下来。如今的正山小种仍在木楼青楼中以松柴烘焙；上品在烟香之下，还有桂圆与可可，而不只是烟。',
        ],
      },
    ],
  },
};

export const faq = {
  en: {
    title: 'Questions',
    items: [
      { q: 'What does the line on each canister mean?', a: 'It marks how far the leaf oxidised before it was fired. Longjing stops at 10%, so its line sits low; Lapsang reaches 76%, so its line sits high. The name on the canister is set in a matching weight: the more oxidised the tea, the heavier the letters.' },
      { q: 'Which tea has the most caffeine?', a: 'All six contain caffeine. Oxidation is not a reliable guide to how much: picking season, leaf size and how you brew matter more. Shorter steeps and cooler water give a gentler cup.' },
      { q: 'Should I brew gongfu or Western style?', a: 'Both work. Gongfu: about 5 g in a small 100 ml pot, many short steeps of 10 to 20 seconds. Western: about 2 g per 200 ml, one steep of two to three minutes. Each canister lists the gongfu numbers.' },
      { q: 'How should I store it?', a: 'Somewhere cool, dark and dry, away from strong smells. Keep the lid closed. Drink green and white teas within a year; oolong, black tea and pu’er keep longer.' },
      { q: 'Is yī a real shop?', a: 'No. yī is a fictional brand made for a design study. The teas, places and brewing notes are real; the prices and the shop are not.' },
    ],
  },
  zh: {
    title: '常见问题',
    items: [
      { q: '罐身上的那道线是什么意思？', a: '它标示茶叶在焙火之前氧化到什么程度。龙井止于一成，所以线很低；正山小种达到七成六，线便很高。罐上茶名的字重也与之对应：氧化越深，字越重。' },
      { q: '哪一款咖啡因最多？', a: '六款都含咖啡因。氧化程度并不能准确说明含量多少，采摘时节、叶片大小与冲泡方式影响更大。泡得短一些、水温低一些，茶汤便更温和。' },
      { q: '功夫泡还是西式泡？', a: '都可以。功夫泡：约五克茶，百毫升小壶，每泡十至二十秒，可多次续水。西式泡：每两百毫升约两克，一次浸泡两三分钟。每一罐都印有功夫泡的参数。' },
      { q: '茶叶该如何保存？', a: '阴凉、避光、干燥，远离异味，盖紧罐盖。绿茶与白茶宜一年内喝完；乌龙、红茶与普洱可存放更久。' },
      { q: '一，是真实的茶店吗？', a: '不是。一是为设计研究而创作的虚构品牌。茶、产地与冲泡说明是真实的；价格与商店不是。' },
    ],
  },
};

export const sitemap = {
  en: [
    { h: 'Shop', links: [['The six', '#teas'], ['The Six box', '#box'], ['Shelf', '#shelf'], ['Compare', '#compare']] },
    { h: 'Learn', links: [['From leaf to six', '#process'], ['Steep by feel', '#steep'], ['Journal', '#journal'], ['Questions', '#faq']] },
    { h: 'yī', links: [['About this study', '#faq'], ['Letters from the leaf', '#letter']] },
  ],
  zh: [
    { h: '选购', links: [['六款茶', '#teas'], ['六茶礼盒', '#box'], ['茶架', '#shelf'], ['对比', '#compare']] },
    { h: '了解', links: [['一叶成六茶', '#process'], ['凭感觉出汤', '#steep'], ['茶志', '#journal'], ['常见问题', '#faq']] },
    { h: '一', links: [['关于本研究', '#faq'], ['茶叶来信', '#letter']] },
  ],
};
