# yī 一

Website for yī, a (fictional) house of six Chinese teas ordered by oxidation. Built as an art piece first and a shop second.

## Concept

The brand has three rules: the weight of a tea's name is its oxidation, one horizontal line marks oxidation height, and colour follows the same scale. The site turns those rules into the interface.

- **The line.** A single 1.5 px rule runs through the whole site. The intro draws it, the hero is split by it, the landscape opens out of it, and in the tea scale it rises from 10% to 76% as you scroll through the six teas.
- **Weight as material.** The hero headline ramps from weight 200 to 800; the cursor mirrors the ramp locally. The manifesto gains weight word by word as it is read. Tea names never leave their assigned weight, anywhere.
- **Light teas rest on the line, dark teas hang from it.** Panels, canisters and photos follow that logic.
- **Photography is tinted by the tea** (luminosity blend over the flat tea colour) and reveals its true colour on hover.
- **Steep by feel.** Press and hold to steep; release when you think the cup is ready.

## Languages

English by default, Simplified Chinese via the toggle or `?lang=zh`. Chinese is adapted rather than translated: hanzi lead and pinyin takes the secondary role, copy follows Chinese rhythm, prices move to yuan, CJK gets zero tracking and more leading, and Noto Sans SC Variable keeps the weight-is-oxidation rule intact.

## Stack

Vite, vanilla JS, GSAP + ScrollTrigger, Lenis. No framework. Respects `prefers-reduced-motion` (all scenes become static and readable).

```bash
npm install
npm run dev
npm run build   # outputs dist/, relative paths, deployable to any static host
```

## Credits

Plus Jakarta Sans (SIL OFL), Noto Sans SC (SIL OFL). Photography from Unsplash under the Unsplash License. Prices, brewing values and contact details are placeholders.
