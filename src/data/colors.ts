import type { SkinDepth, Swatch, Undertone } from '../lib/types';

/** Named colours used across the app (names people in India search with). */
export const C = {
  white: { name: 'White', hex: '#F7F7F4' },
  offwhite: { name: 'Off-white', hex: '#EFE9DC' },
  ivory: { name: 'Ivory', hex: '#F3EBD3' },
  cream: { name: 'Cream', hex: '#EADDBF' },
  beige: { name: 'Beige', hex: '#D9C3A0' },
  sand: { name: 'Sand', hex: '#CDB38B' },
  camel: { name: 'Camel', hex: '#B98A55' },
  tan: { name: 'Tan', hex: '#A8743F' },
  khaki: { name: 'Khaki', hex: '#A89B6E' },
  chocolate: { name: 'Chocolate brown', hex: '#5B3A26' },
  coffee: { name: 'Coffee brown', hex: '#6F4E37' },
  grey: { name: 'Grey', hex: '#8E9196' },
  lightgrey: { name: 'Light grey', hex: '#C9CBCE' },
  charcoal: { name: 'Charcoal', hex: '#36393F' },
  black: { name: 'Black', hex: '#16171A' },
  navy: { name: 'Navy blue', hex: '#1F2A4A' },
  royal: { name: 'Royal blue', hex: '#2747A8' },
  cobalt: { name: 'Cobalt blue', hex: '#1F5FD1' },
  skyblue: { name: 'Sky blue', hex: '#8EC3EA' },
  powder: { name: 'Powder blue', hex: '#B8D3EA' },
  denim: { name: 'Denim blue', hex: '#3E5C86' },
  teal: { name: 'Teal', hex: '#137C7A' },
  peacock: { name: 'Peacock blue', hex: '#0A6C8A' },
  turquoise: { name: 'Turquoise', hex: '#2EB6B0' },
  mint: { name: 'Mint green', hex: '#A9DCC3' },
  sage: { name: 'Sage green', hex: '#9CAF88' },
  olive: { name: 'Olive green', hex: '#6B6B32' },
  mehendi: { name: 'Mehendi green', hex: '#7A7A2A' },
  bottle: { name: 'Bottle green', hex: '#18452F' },
  emerald: { name: 'Emerald green', hex: '#11795A' },
  forest: { name: 'Forest green', hex: '#2D5A3A' },
  parrot: { name: 'Parrot green', hex: '#5DBB3F' },
  mustard: { name: 'Mustard yellow', hex: '#D5A021' },
  haldi: { name: 'Haldi yellow', hex: '#F2B705' },
  lemon: { name: 'Lemon yellow', hex: '#F3E27A' },
  marigold: { name: 'Marigold', hex: '#F08A1C' },
  orange: { name: 'Orange', hex: '#E86A1C' },
  peach: { name: 'Peach', hex: '#F4B696' },
  coral: { name: 'Coral', hex: '#EE6F57' },
  rust: { name: 'Rust', hex: '#A8481F' },
  terracotta: { name: 'Terracotta', hex: '#B85C3C' },
  brick: { name: 'Brick red', hex: '#8E2F22' },
  red: { name: 'Red', hex: '#C3202E' },
  sindoori: { name: 'Sindoori red', hex: '#D7263D' },
  maroon: { name: 'Maroon', hex: '#6A1B24' },
  wine: { name: 'Wine', hex: '#5E1730' },
  burgundy: { name: 'Burgundy', hex: '#6D1A36' },
  rani: { name: 'Rani pink', hex: '#D11F6A' },
  fuchsia: { name: 'Fuchsia', hex: '#C2187F' },
  magenta: { name: 'Magenta', hex: '#A3195B' },
  blush: { name: 'Blush pink', hex: '#EDB9B3' },
  babypink: { name: 'Baby pink', hex: '#F4C6D3' },
  dustypink: { name: 'Dusty rose', hex: '#C98B8E' },
  onion: { name: 'Onion pink', hex: '#D79C9C' },
  mauve: { name: 'Mauve', hex: '#A57C8E' },
  lavender: { name: 'Lavender', hex: '#B9A7D6' },
  lilac: { name: 'Lilac', hex: '#C6A6CF' },
  purple: { name: 'Purple', hex: '#5D2E8C' },
  plum: { name: 'Plum', hex: '#5A2A4A' },
  gold: { name: 'Gold', hex: '#C9A24A' },
  silver: { name: 'Silver', hex: '#B9BEC5' },
  rosegold: { name: 'Rose gold', hex: '#C98F7C' },
  copper: { name: 'Copper', hex: '#B26A3C' },
  oxidised: { name: 'Oxidised silver', hex: '#6E6E6E' },
} satisfies Record<string, Swatch>;

export type ColorKey = keyof typeof C;
export const NEUTRALS: ColorKey[] = ['white', 'offwhite', 'ivory', 'cream', 'beige', 'sand', 'camel', 'tan', 'khaki', 'grey', 'lightgrey', 'charcoal', 'black', 'navy', 'denim', 'chocolate', 'coffee'];

/** Best colours by undertone (the base list). */
const BY_UNDERTONE: Record<Undertone, ColorKey[]> = {
  warm: ['mustard', 'olive', 'rust', 'terracotta', 'camel', 'coral', 'peach', 'marigold', 'mehendi', 'bottle', 'teal', 'maroon', 'cream', 'chocolate', 'brick', 'haldi', 'forest', 'turquoise', 'khaki', 'ivory'],
  cool: ['navy', 'royal', 'emerald', 'fuchsia', 'rani', 'magenta', 'lavender', 'burgundy', 'wine', 'plum', 'charcoal', 'white', 'powder', 'cobalt', 'peacock', 'babypink', 'lilac', 'purple', 'red', 'grey'],
  neutral: ['teal', 'emerald', 'dustypink', 'blush', 'offwhite', 'navy', 'mauve', 'sage', 'peacock', 'maroon', 'wine', 'denim', 'turquoise', 'onion', 'lavender', 'coral', 'camel', 'charcoal', 'mint', 'red'],
};

/** Depth adjustments: what pops more, and what washes people out. */
const DEPTH_BOOST: Record<SkinDepth, ColorKey[]> = {
  fair: ['navy', 'emerald', 'burgundy', 'royal', 'babypink', 'powder', 'lavender'],
  light: ['teal', 'coral', 'dustypink', 'navy', 'sage', 'wine'],
  wheatish: ['mustard', 'teal', 'maroon', 'bottle', 'peacock', 'coral', 'offwhite'],
  dusky: ['white', 'mustard', 'emerald', 'rani', 'cobalt', 'haldi', 'marigold', 'turquoise'],
  brown: ['white', 'cobalt', 'fuchsia', 'haldi', 'emerald', 'orange', 'turquoise', 'lemon'],
  deep: ['white', 'cobalt', 'fuchsia', 'haldi', 'parrot', 'orange', 'lemon', 'red', 'gold'],
};
const DEPTH_AVOID: Record<SkinDepth, ColorKey[]> = {
  fair: ['beige', 'sand', 'lemon'],
  light: ['beige', 'lemon'],
  wheatish: ['sand', 'khaki', 'beige'],
  dusky: ['chocolate', 'coffee', 'khaki', 'tan'],
  brown: ['chocolate', 'coffee', 'tan'],
  deep: ['chocolate', 'coffee', 'black'],
};

export interface Palette { best: Swatch[]; neutrals: Swatch[]; avoid: Swatch[]; metal: string; metalKey: 'gold' | 'silver' | 'both'; lip: Swatch[]; summary: string }

export function paletteFor(depth: SkinDepth, tone: Undertone, avoidNames: string[] = []): Palette {
  const avoidKeys = new Set<ColorKey>([...DEPTH_AVOID[depth]]);
  const userAvoid = new Set(avoidNames.map((n) => n.toLowerCase()));
  const ordered: ColorKey[] = [];
  for (const k of [...DEPTH_BOOST[depth], ...BY_UNDERTONE[tone]]) {
    if (avoidKeys.has(k) || ordered.includes(k)) continue;
    if (tone === 'warm' && ['babypink', 'powder', 'lavender', 'lilac', 'magenta'].includes(k)) continue;
    if (tone === 'cool' && ['mustard', 'rust', 'terracotta', 'mehendi', 'marigold', 'camel'].includes(k)) continue;
    ordered.push(k);
  }
  const best = ordered.map((k) => C[k]).filter((s) => !userAvoid.has(s.name.toLowerCase()));
  const neutralKeys: ColorKey[] =
    tone === 'warm' ? ['cream', 'ivory', 'camel', 'chocolate', 'khaki', 'navy', 'denim', 'offwhite']
      : tone === 'cool' ? ['white', 'charcoal', 'grey', 'navy', 'black', 'lightgrey', 'denim']
        : ['offwhite', 'navy', 'charcoal', 'beige', 'denim', 'white', 'camel'];
  const neutrals = neutralKeys.filter((k) => !avoidKeys.has(k)).map((k) => C[k]);
  const avoid = [...avoidKeys].map((k) => C[k]);
  if (tone === 'warm') avoid.push(C.babypink, C.lavender);
  if (tone === 'cool') avoid.push(C.mustard, C.rust);
  const metalKey = tone === 'warm' ? 'gold' : tone === 'cool' ? 'silver' : 'both';
  const metal = tone === 'warm' ? 'Gold, antique gold, copper, kundan' : tone === 'cool' ? 'Silver, white gold, oxidised silver, platinum' : 'Both gold and silver suit you — rose gold looks great';
  const lip = tone === 'warm' ? [C.coral, C.brick, C.terracotta, C.rust] : tone === 'cool' ? [C.rani, C.wine, C.plum, C.red] : [C.dustypink, C.mauve, C.red, C.maroon];
  const summary = `${cap(depth)} skin with a ${tone} undertone. ${depth === 'dusky' || depth === 'brown' || depth === 'deep' ? 'Rich jewel tones and bright, clean colours make your skin glow.' : depth === 'fair' || depth === 'light' ? 'Deeper shades and soft pastels give you contrast without washing you out.' : 'Earthy jewel tones and warm brights bring out your natural glow.'}`;
  return { best, neutrals, avoid, metal, metalKey, lip, summary };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------------------------------------------ colour maths */

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return [h, s * 100, l * 100];
}
export function shade(hex: string, amt: number) {
  const [r, g, b] = hexToRgb(hex);
  const f = (v: number) => (amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return rgbToHex(f(r), f(g), f(b));
}
export const isLight = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
};
export function isNeutral(hex: string) {
  const [, s, l] = hexToHsl(hex);
  if (s < 18 || l < 14 || l > 90) return true;
  const named = Object.values(C).find((c) => c.hex.toLowerCase() === hex.toLowerCase());
  return !!named && NEUTRALS.some((k) => C[k].hex === named.hex);
}

/** 0..1 — how well two colours sit together (neutrals go with anything). */
export function harmony(a: string, b: string): number {
  if (isNeutral(a) || isNeutral(b)) return 0.9;
  const [h1, s1, l1] = hexToHsl(a), [h2, s2, l2] = hexToHsl(b);
  const dh = Math.min(Math.abs(h1 - h2), 360 - Math.abs(h1 - h2));
  let score = 0.4;
  if (dh < 25) score = 0.85; // analogous / tonal
  else if (dh > 150) score = 0.8; // complementary
  else if (dh > 100 && dh < 140) score = 0.7; // triadic
  else if (dh < 60) score = 0.65;
  if (Math.abs(l1 - l2) > 25) score += 0.08; // light/dark contrast reads well
  if (s1 > 75 && s2 > 75 && dh > 40 && dh < 150) score -= 0.25; // two loud clashing brights
  return Math.max(0, Math.min(1, score));
}

/** Nearest named colour to any hex (for wardrobe photos). */
export function nearestName(hex: string): Swatch {
  const [r, g, b] = hexToRgb(hex);
  let best: Swatch = C.grey, d = Infinity;
  for (const c of Object.values(C)) {
    if (['gold', 'silver', 'rosegold', 'copper', 'oxidised'].includes(c.name.toLowerCase().replace(/ /g, ''))) continue;
    const [r2, g2, b2] = hexToRgb(c.hex);
    const rm = (r + r2) / 2;
    const dist = Math.sqrt((2 + rm / 256) * (r - r2) ** 2 + 4 * (g - g2) ** 2 + (2 + (255 - rm) / 256) * (b - b2) ** 2);
    if (dist < d) { d = dist; best = c; }
  }
  return { name: best.name, hex: hex.toUpperCase() };
}

export const ALL_SWATCHES: Swatch[] = Object.values(C).filter((c) => !['Gold', 'Silver', 'Rose gold', 'Copper', 'Oxidised silver'].includes(c.name));
