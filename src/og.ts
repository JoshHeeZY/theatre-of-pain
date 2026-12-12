// Open Graph share cards (1200×630 PNG), rendered at build time with satori + resvg.
// Satori lays out a small tree of flexbox "elements" into SVG; resvg rasterises it to PNG.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SITE_TITLE, SITE_TAGLINE } from './consts';
import { moodLabel } from './lib';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const RED = '#c8102e';
const RED_DARK = '#8f0b20';
const GOLD = '#f5c400';
const INK = '#141414';
const CARD = '#1b1817';
const MUTED = '#a39b93';
const LINE = '#3a3431';

// Fonts are bundled in the repo (src/assets/fonts) so builds never fetch them.
// Satori needs TTF/OTF/WOFF, not WOFF2. Endpoints are bundled at build time,
// so resolve from the project root rather than import.meta.url.
const FONT_DIR = join(process.cwd(), 'src/assets/fonts');
let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700; style: 'normal' }[]> | undefined;
function loadFonts() {
  fonts ??= Promise.all(
    ([500, 700] as const).map(async (weight) => ({
      name: 'Oswald',
      data: await readFile(join(FONT_DIR, `oswald-latin-${weight}-normal.woff`)),
      weight,
      style: 'normal' as const,
    })),
  );
  return fonts;
}

type Node = { type: string; props: Record<string, unknown> } | string;
function h(type: string, style: Record<string, unknown>, ...children: (Node | false | undefined | null)[]): Node {
  const kids = children.filter((c): c is Node => Boolean(c));
  // Satori defaults to content-box; border-box keeps padded boxes at their stated size.
  return { type, props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children: kids.length === 1 ? kids[0] : kids } };
}

// The site's shield mark (same shape as favicon.svg), with "TP" set in Oswald on top.
const SHIELD = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M4 4h56v42L32 62 4 46z" fill="${RED}" stroke="${GOLD}" stroke-width="4"/></svg>`,
).toString('base64')}`;

function logo(size: number): Node {
  return h(
    'div',
    { position: 'relative', width: size, height: size },
    { type: 'img', props: { src: SHIELD, width: size, height: size } },
    // Positioned elements paint above in-flow ones, so the lettering is the absolute layer.
    h(
      'div',
      { position: 'absolute', top: 0, left: 0, width: size, height: size * 0.8, alignItems: 'center', justifyContent: 'center', color: GOLD, fontWeight: 700, fontSize: size * 0.4 },
      'TP',
    ),
  );
}

function brand(size: number, fontSize: number): Node {
  return h(
    'div',
    { alignItems: 'center', gap: 18 },
    logo(size),
    h('div', { color: GOLD, fontWeight: 700, fontSize, letterSpacing: 2, textTransform: 'uppercase' }, SITE_TITLE),
  );
}

function meter(mood: number): Node {
  const pips = Array.from({ length: 10 }, (_, i) =>
    h('div', {
      width: 30,
      height: 30,
      transform: 'skewX(-15deg)',
      background: i < mood ? (i >= 7 ? GOLD : RED) : LINE,
    }),
  );
  return h(
    'div',
    { alignItems: 'center', gap: 20, fontSize: 28, fontWeight: 500, letterSpacing: 2, textTransform: 'uppercase' },
    h('div', { color: MUTED }, 'Pain-o-Meter'),
    h('div', { gap: 7 }, ...pips),
    h('div', { color: '#f1ece6' }, `${mood}/10 · ${moodLabel(mood)}`),
  );
}

// Thick red base with a thin gold rule, echoing the site's masthead.
function footerBar(): Node {
  return h(
    'div',
    { position: 'absolute', left: 0, bottom: 0, width: OG_WIDTH, flexDirection: 'column' },
    h('div', { height: 6, background: GOLD }),
    h('div', { height: 22, background: RED }),
  );
}

function titleSize(title: string): number {
  if (title.length <= 32) return 92;
  if (title.length <= 48) return 80;
  if (title.length <= 64) return 70;
  return 60;
}

export interface PostCard {
  title: string;
  kicker: string;
  mood: number;
  score?: string;
}

export function postCard({ title, kicker, mood, score }: PostCard): Node {
  return h(
    'div',
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      position: 'relative',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '52px 72px 76px 84px',
      background: `linear-gradient(135deg, ${INK} 0%, ${CARD} 60%, #2a0d12 100%)`,
      color: '#ffffff',
      fontFamily: 'Oswald',
    },
    h('div', { position: 'absolute', left: 0, top: 0, width: 22, height: OG_HEIGHT, background: RED }),
    h(
      'div',
      { justifyContent: 'space-between', alignItems: 'center' },
      brand(64, 34),
      h(
        'div',
        { background: RED, color: '#ffffff', fontWeight: 700, fontSize: 26, letterSpacing: 3, textTransform: 'uppercase', padding: '6px 18px' },
        kicker,
      ),
    ),
    h(
      'div',
      { flexDirection: 'column', gap: 24 },
      h('div', { fontSize: titleSize(title), fontWeight: 700, lineHeight: 1.08, textTransform: 'uppercase', letterSpacing: 0.5 }, title),
      score &&
        h(
          'div',
          { alignSelf: 'flex-start', background: '#000000', color: GOLD, borderLeft: `10px solid ${RED}`, padding: '8px 24px', fontSize: 44, fontWeight: 700, textTransform: 'uppercase' },
          score,
        ),
    ),
    meter(mood),
    footerBar(),
  );
}

export function defaultCard(): Node {
  return h(
    'div',
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      position: 'relative',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 26,
      background: `radial-gradient(circle at 50% 40%, ${RED} 0%, ${RED_DARK} 55%, #3d050e 100%)`,
      color: '#ffffff',
      fontFamily: 'Oswald',
    },
    logo(170),
    h('div', { color: GOLD, fontSize: 112, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', lineHeight: 1 }, SITE_TITLE),
    h('div', { fontSize: 34, fontWeight: 500, maxWidth: 960, textAlign: 'center', lineHeight: 1.3 }, SITE_TAGLINE),
    h(
      'div',
      { color: GOLD, fontSize: 24, fontWeight: 500, letterSpacing: 4, textTransform: 'uppercase', marginTop: 10 },
      'Unofficial · Unaffiliated · Unbearably hopeful',
    ),
    footerBar(),
  );
}

export async function renderPng(node: Node): Promise<Buffer> {
  // satori's types expect a ReactNode; our plain object tree is the same shape.
  const svg = await satori(node as never, { width: OG_WIDTH, height: OG_HEIGHT, fonts: await loadFonts() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH }, font: { loadSystemFonts: false } }).render().asPng();
}
