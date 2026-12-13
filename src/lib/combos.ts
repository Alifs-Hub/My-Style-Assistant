/**
 * "I have this piece — what goes with it?"  Colour combinations, what to pair it with,
 * and what to buy (colour + pattern), from one uploaded garment.
 */
import { C, harmony, hexToHsl, isLight, isNeutral, nearestName, paletteFor, rgbToHex } from '../data/colors';
import { slotOf } from './engine';
import type { FullProfile, GarmentKind, LookPiece, Occasion, Swatch } from './types';

export type Pattern = 'solid' | 'stripes' | 'checks' | 'print' | 'embroidered' | 'denim';

function hslHex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}
const named = (hex: string): Swatch => { const n = nearestName(hex); return { name: n.name, hex }; };
const uniq = (a: Swatch[]) => a.filter((s, i) => a.findIndex((x) => x.name === s.name) === i);

export interface ComboGroup { title: string; why: string; colors: Swatch[] }
export interface ComboResult {
  base: Swatch;
  suitsYou: { ok: boolean; text: string };
  groups: ComboGroup[];
  pair: LookPiece[];
  buy: { piece: LookPiece; why: string }[];
  tips: string[];
}

const BOTTOM_FOR_TOP: Record<'man' | 'woman', GarmentKind[]> = { man: ['chinos', 'jeans', 'trousers'], woman: ['jeans', 'wide-pants', 'skirt', 'palazzo'] };
const TOP_FOR_BOTTOM: Record<'man' | 'woman', GarmentKind[]> = { man: ['shirt', 'tshirt', 'polo'], woman: ['top', 'shirt', 'kurti'] };

export function combosFor(p: FullProfile, kind: GarmentKind, base: Swatch, pattern: Pattern, occ: Occasion = 'everyday'): ComboResult {
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const [h, s, l] = hexToHsl(base.hex);
  const neutralBase = isNeutral(base.hex);
  const slot = slotOf(kind);

  // 1. colour families
  const neutrals = uniq([...pal.neutrals, C.white, C.navy, C.beige, C.charcoal].filter((c) => c.hex !== base.hex && harmony(c.hex, base.hex) >= 0.8)).slice(0, 5);
  const tonal = neutralBase ? [] : uniq([named(hslHex(h, Math.max(15, s - 25), Math.min(90, l + 28))), named(hslHex(h, s, Math.max(12, l - 25))), named(hslHex((h + 25) % 360, s, l)), named(hslHex((h + 335) % 360, s, l))]);
  const contrast = neutralBase
    ? pal.best.slice(0, 5)
    : uniq([named(hslHex((h + 180) % 360, Math.min(70, s), l > 60 ? 35 : 62)), named(hslHex((h + 150) % 360, Math.min(60, s), 45)), named(hslHex((h + 210) % 360, Math.min(60, s), 45))]);
  const fromPalette = pal.best.filter((c) => c.hex !== base.hex && harmony(c.hex, base.hex) >= 0.8).slice(0, 5);
  const festive = [C.gold, C.maroon, C.ivory, C.bottle, C.rani].filter((c) => harmony(c.hex, base.hex) >= 0.7).slice(0, 4);
  const groups: ComboGroup[] = [
    { title: 'Safe & classic', why: 'Neutrals that always work with it — office, college, everyday.', colors: neutrals },
    ...(tonal.length ? [{ title: 'Tonal / monochrome', why: 'Lighter and deeper shades of the same colour — looks expensive and makes you look taller.', colors: tonal }] : []),
    { title: neutralBase ? 'Add a pop of colour' : 'Bold contrast', why: neutralBase ? 'A neutral base lets one of your best colours stand out.' : 'Opposite colours on the wheel — confident, great for parties and festivals.', colors: contrast },
    { title: 'From your personal palette', why: 'Colours that suit your skin tone and go with this piece.', colors: fromPalette },
    ...(festive.length ? [{ title: 'Festive pairing', why: 'For ethnic wear — zari, gold and jewel tones.', colors: festive }] : []),
  ].filter((g) => g.colors.length);

  // 2. does the colour suit the person (near the face)?
  const inBest = pal.best.some((c) => c.name === base.name || harmony(c.hex, base.hex) > 0.84 && Math.abs(hexToHsl(c.hex)[0] - h) < 12);
  const inAvoid = pal.avoid.some((c) => c.name === base.name);
  const suitsYou = inAvoid
    ? { ok: false, text: `${base.name} can wash out ${p.skin} skin near the face. Wear it as a bottom, or add a collar/dupatta/scarf in one of your best colours near the face.` }
    : inBest || neutralBase
      ? { ok: true, text: `${base.name} suits your ${p.skin} skin with a ${p.undertone} undertone.` }
      : { ok: true, text: `${base.name} works — keep your best colours (${pal.best.slice(0, 3).map((c) => c.name).join(', ')}) close to the face for an extra glow.` };

  // 3. what to pair it with (kinds by slot)
  const pick = (arr: Swatch[], i: number) => arr[i % Math.max(1, arr.length)] ?? C.white;
  const pair: LookPiece[] = [];
  const g = p.gender;
  if (slot === 'top' || slot === 'layer') {
    BOTTOM_FOR_TOP[g].forEach((k, i) => pair.push({ slot: 'bottom', kind: k, label: `${(k === 'jeans' ? C.denim : pick(neutrals, i)).name} ${k.replace('-', ' ')}`, color: k === 'jeans' ? C.denim : pick(neutrals, i) }));
  } else if (slot === 'bottom') {
    TOP_FOR_BOTTOM[g].forEach((k, i) => { const c = pick([...fromPalette, ...contrast], i); pair.push({ slot: 'top', kind: k, label: `${c.name} ${k}`, color: c }); });
  } else if (slot === 'one') {
    if (kind === 'saree' || kind === 'lehenga') pair.push({ slot: 'top', kind: 'blouse', label: `${pick(contrast, 0).name} contrast blouse`, color: pick(contrast, 0) }, { slot: 'top', kind: 'blouse', label: `${pick(festive.length ? festive : neutrals, 0).name} blouse`, color: pick(festive.length ? festive : neutrals, 0) });
    if (kind === 'kurta' || kind === 'kurti' || kind === 'anarkali' || kind === 'suit-set') pair.push({ slot: 'bottom', kind: 'churidar', label: `${pick(neutrals, 0).name} churidar`, color: pick(neutrals, 0) });
  }
  if (slot === 'top' && (kind === 'kurta' || kind === 'kurti' || kind === 'short-kurta')) pair.unshift({ slot: 'bottom', kind: g === 'man' ? 'churidar' : 'palazzo', label: `${pick(neutrals, 1).name} ${g === 'man' ? 'churidar' : 'palazzo'}`, color: pick(neutrals, 1) });
  // shoes
  const shoe: GarmentKind = g === 'man' ? (['kurta', 'short-kurta', 'sherwani', 'nehru-jacket'].includes(kind) ? 'mojari' : occ === 'office' ? 'derby' : 'loafers') : (['saree', 'lehenga', 'anarkali', 'kurti', 'suit-set'].includes(kind) ? 'juttis' : 'block-heels');
  const shoeCol = isLight(base.hex) ? C.tan : C.chocolate;
  pair.push({ slot: 'shoes', kind: shoe, label: `${shoeCol.name} ${shoe.replace('-', ' ')}`, color: shoeCol });
  pair.push({ slot: 'shoes', kind: 'sneakers', label: 'White sneakers', color: C.white });

  // 4. what to buy — pattern-aware
  const buy: { piece: LookPiece; why: string }[] = [];
  const accentCol = pick(contrast, 0), softCol = pick(fromPalette.length ? fromPalette : neutrals, 0);
  if (pattern === 'solid') {
    if (slot === 'bottom') {
      buy.push({ piece: { slot: 'top', kind: 'shirt', label: `${softCol.name} & white pin-stripe shirt`, color: softCol }, why: 'Thin stripes add interest over a solid bottom.' });
      buy.push({ piece: { slot: 'top', kind: g === 'man' ? 'shirt' : 'top', label: `${accentCol.name} small-check shirt`, color: accentCol }, why: 'A small check in a contrast colour makes the outfit pop.' });
    } else {
      buy.push({ piece: { slot: 'bottom', kind: g === 'man' ? 'chinos' : 'wide-pants', label: `${pick(neutrals, 0).name} ${g === 'man' ? 'chinos' : 'wide-leg trousers'}`, color: pick(neutrals, 0) }, why: 'The most versatile partner for a solid top.' });
      buy.push({ piece: { slot: 'layer', kind: g === 'man' ? 'overshirt' : 'shrug', label: `${accentCol.name} ${g === 'man' ? 'checked overshirt' : 'printed shrug'}`, color: accentCol }, why: 'A patterned layer over a solid piece = instant outfit.' });
    }
  } else {
    buy.push({ piece: { slot: slot === 'bottom' ? 'top' : 'bottom', kind: slot === 'bottom' ? (g === 'man' ? 'tshirt' : 'top') : (g === 'man' ? 'chinos' : 'trousers'), label: `Solid ${softCol.name.toLowerCase()} ${slot === 'bottom' ? (g === 'man' ? 't-shirt' : 'top') : (g === 'man' ? 'chinos' : 'trousers')}`, color: softCol }, why: `Your piece is ${pattern === 'denim' ? 'denim' : `${pattern}`} — pair it with a solid in one of the pattern's colours.` });
    buy.push({ piece: { slot: 'bottom', kind: g === 'man' ? 'trousers' : 'skirt', label: `${C.navy.name} ${g === 'man' ? 'trousers' : 'midi skirt'}`, color: C.navy }, why: 'Navy calms busy patterns and works for office and evenings.' });
  }
  if (slot === 'one' && (kind === 'saree' || kind === 'lehenga')) buy.splice(0, buy.length, { piece: { slot: 'top', kind: 'blouse', label: `${accentCol.name} brocade blouse`, color: accentCol }, why: 'A contrast brocade blouse refreshes a saree you already own.' }, { piece: { slot: 'acc', kind: 'dupatta', label: `${pick(festive.length ? festive : neutrals, 0).name} zari dupatta`, color: pick(festive.length ? festive : neutrals, 0) }, why: 'Re-styles the same piece for a new function.' });
  buy.push({ piece: { slot: 'acc', kind: p.gender === 'man' ? 'watch' : 'jhumkas', label: p.gender === 'man' ? 'Brown leather-strap watch' : (pal.metalKey === 'silver' ? 'Oxidised jhumkas' : 'Gold-tone jhumkas'), color: p.gender === 'man' ? C.chocolate : (pal.metalKey === 'silver' ? C.oxidised : C.gold) }, why: 'Finishes the look with your best metal.' });

  const tips = [
    pattern === 'solid' ? 'Solid piece: you can add one pattern elsewhere (stripes, checks or a print), not two.' : 'Patterned piece: keep everything else solid and pick a colour from the pattern.',
    neutralBase ? 'Neutral base: let your shoes or bag be the accent.' : `Rule of 3: ${base.name} + one neutral + one accent at most.`,
    slot === 'bottom' ? 'Tuck tops loosely to show the waist; untucked for kurtas and long tops.' : 'Match your belt to your shoes.',
  ];
  return { base, suitsYou, groups, pair, buy, tips };
}
