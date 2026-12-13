import { C, harmony, isLight, isNeutral, paletteFor, type Palette } from '../data/colors';
import { BEARDS, HAIRSTYLES, type Hairstyle } from '../data/hair';
import { OCCASIONS, TEMPLATES, type OutfitTemplate, type Role } from '../data/outfits';
import { BODY_TIPS, ETHNIC_OCCASIONS, earringsFor, heightTip, sunglassesFor } from '../data/rules';
import type { FullProfile as Profile, GarmentKind, Look, LookPiece, Occasion, Swatch, WardrobeItem } from './types';

/* ------------------------------------------------------------ seeded random (stable per day) */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const dayKey = () => Math.floor(Date.now() / 86400000);
const pick = <T,>(arr: T[], r: () => number) => arr[Math.floor(r() * arr.length) % arr.length];

/* ------------------------------------------------------------ hair */

const LEN_ORDER = ['buzz', 'short', 'medium', 'long', 'very-long'] as const;

export interface HairPick { style: Hairstyle; score: number; reasons: string[]; growNeeded: boolean }

export function rankHair(p: Profile, kind: 'cut' | 'styling' | 'all' = 'all'): HairPick[] {
  const out: HairPick[] = [];
  for (const h of HAIRSTYLES) {
    if (h.gender !== p.gender) continue;
    if (kind !== 'all' && h.kind !== kind) continue;
    if (h.ageMax && p.age > h.ageMax + 8) continue;
    let score = 50; const reasons: string[] = [];
    if (h.faces.includes(p.face)) { score += 22; reasons.push(`Flatters a ${p.face} face`); } else score -= 15;
    if (h.types.includes(p.hairType)) { score += 15; reasons.push(`Works with ${p.hairType} hair`); } else score -= 25;
    const mOrder = { low: 0, medium: 1, high: 2 };
    const md = mOrder[h.maintenance] - mOrder[p.maintenance];
    if (md <= 0) { score += 10; if (h.maintenance === 'low') reasons.push('Low maintenance'); } else score -= 12 * md;
    const vib = h.vibes.filter((v) => p.styles.includes(v));
    if (vib.length) { score += 6 * vib.length; reasons.push(`Matches your ${vib[0]} style`); }
    if (h.ageMax && p.age > h.ageMax) score -= 10;
    const growNeeded = !h.lengths.includes(p.hairLength) && LEN_ORDER.indexOf(p.hairLength) < LEN_ORDER.indexOf(h.lengths[0]);
    if (growNeeded) { score -= 14; reasons.push('Needs a little more length — grow it out first'); }
    if (p.hairConcerns.includes('thinning') && ['m-buzz', 'm-crew', 'm-ivy', 'm-textured-crop', 'w-bob', 'w-blunt', 'w-lob'].includes(h.id)) { score += 10; reasons.push('Makes thinning hair look fuller'); }
    if (p.hairConcerns.includes('frizz') && ['w-sleek-bun', 'w-fishtail', 'w-long-layers', 'w-curly', 'm-curly-fade', 'm-buzz'].includes(h.id)) { score += 6; reasons.push('Keeps frizz under control'); }
    if (p.climate === 'hot-humid' && (h.maintenance === 'low' || ['buzz', 'crop', 'bun-w', 'braid', 'ponytail', 'bun-m'].includes(h.art))) score += 4;
    out.push({ style: h, score, reasons, growNeeded });
  }
  return out.sort((a, b) => b.score - a.score);
}

export function bestBeard(p: Profile) {
  return BEARDS.filter((b) => b.faces.includes(p.face));
}

/* ------------------------------------------------------------ colour role filling */

function fillRole(role: Role, pal: Palette, main: Swatch, r: () => number, used: Set<string>): Swatch {
  const fresh = (list: Swatch[]) => list.filter((s) => !used.has(s.hex));
  switch (role) {
    case 'main': return main;
    case 'tonal': return main;
    case 'second': {
      const opts = fresh(pal.best).filter((s) => harmony(s.hex, main.hex) >= 0.7);
      return opts.length ? pick(opts.slice(0, 6), r) : pick(pal.neutrals, r);
    }
    case 'contrast': {
      const opts = fresh(pal.best).filter((s) => !isNeutral(s.hex) && harmony(s.hex, main.hex) >= 0.75 && s.hex !== main.hex);
      return opts.length ? pick(opts.slice(0, 5), r) : C.gold;
    }
    case 'neutral': {
      const opts = fresh(pal.neutrals).filter((s) => isLight(s.hex) !== isLight(main.hex));
      return opts.length ? pick(opts, r) : pick(pal.neutrals, r);
    }
    case 'light': { const opts = pal.neutrals.filter((s) => isLight(s.hex)); return opts.length ? pick(opts, r) : C.offwhite; }
    case 'dark': { const opts = pal.neutrals.filter((s) => !isLight(s.hex) && s.hex !== main.hex); return opts.length ? pick(opts, r) : C.navy; }
    case 'denim': return pick([C.denim, C.navy, { name: 'Light-wash denim', hex: '#7E9CC0' }, { name: 'Black denim', hex: '#26272B' }], r);
    case 'white': return C.white;
    case 'gold': return pal.metalKey === 'silver' ? C.silver : pal.metalKey === 'both' ? C.rosegold : C.gold;
    case 'shoe': {
      if (isLight(main.hex) || isNeutral(main.hex)) return pick([C.tan, C.chocolate, C.black, C.white], r);
      return pick([C.tan, C.chocolate, C.camel, C.black], r);
    }
    default: return main;
  }
}

/* ------------------------------------------------------------ accessories */

function metalSwatch(pal: Palette): Swatch {
  return pal.metalKey === 'silver' ? C.silver : pal.metalKey === 'gold' ? C.gold : C.rosegold;
}

function accessories(p: Profile, occ: Occasion, t: OutfitTemplate, pal: Palette, main: Swatch, r: () => number): LookPiece[] {
  const metal = metalSwatch(pal);
  const ethnic = ETHNIC_OCCASIONS.includes(occ) || t.styles.includes('ethnic');
  const have = new Set(t.pieces.map((x) => x.kind));
  const out: LookPiece[] = [];
  const add = (kind: GarmentKind, label: string, color: Swatch, note?: string) => { if (!have.has(kind)) out.push({ slot: 'acc', kind, label, color, note }); };

  if (p.gender === 'woman') {
    const ear = earringsFor(p.face);
    const e = ethnic ? (ear.find((x) => x.kind === 'jhumkas' || x.kind === 'chandbali') ?? ear[0]) : ear[0];
    const earLabel = ethnic ? (pal.metalKey === 'silver' ? `oxidised ${e.label}` : occ.startsWith('wedding') ? `kundan / temple ${e.label}` : `gold-tone ${e.label}`) : e.label;
    add(e.kind, earLabel, ethnic && pal.metalKey === 'silver' ? C.oxidised : metal, e.why);
    if (t.neckline === 'v' || t.neckline === 'sweetheart') add(t.neckline === 'v' ? 'necklace' : 'choker', t.neckline === 'v' ? 'fine pendant necklace' : 'choker necklace', metal, 'Follows the neckline and frames the face.');
    else if (occ === 'wedding-family') add('necklace', 'layered statement necklace', metal, 'Family wedding — go a little grander.');
    if (ethnic) {
      add('bangles', occ.startsWith('wedding') ? 'glass + metal bangle stack' : 'thin bangles (both hands)', occ.startsWith('wedding') ? main : metal, 'Pick glass bangles in your outfit colour, mixed with metal ones.');
      add('bindi', 'small bindi', C.maroon, 'A tiny finishing touch that frames the face.');
      if (occ === 'wedding-family') add('maang-tikka', 'maang tikka', metal, 'Pairs with a middle part.');
    } else if (occ !== 'gym') {
      add('bracelet', occ === 'office' || occ === 'interview' ? 'slim watch or bracelet' : 'delicate bracelet', metal);
    }
    if (occ !== 'gym' && occ !== 'beach') {
      const bag: GarmentKind = ethnic ? 'potli' : occ === 'party' || occ === 'date' ? 'clutch' : occ === 'office' || occ === 'interview' ? 'tote' : 'sling-bag';
      add(bag, bag === 'potli' ? 'embroidered potli' : bag === 'clutch' ? 'compact clutch' : bag === 'tote' ? 'structured tote' : 'mini sling bag', bag === 'potli' || bag === 'clutch' ? metal : pick(pal.neutrals, r));
    }
    if (occ === 'beach' || occ === 'travel') add('sunglasses', 'sunglasses', C.black, sunglassesFor(p.face));
    if (ethnic && p.age < 45) add('anklet', 'payal (anklet)', metal);
  } else {
    if (occ !== 'gym') {
      const strap = ethnic || occ === 'office' || occ === 'interview' || occ === 'wedding-guest' ? 'leather-strap watch' : occ === 'party' ? `${pal.metalKey === 'silver' ? 'steel' : 'gold-tone'} metal watch` : 'minimal watch';
      add('watch', strap, strap.startsWith('leather') ? C.chocolate : metal);
    }
    if (ethnic) {
      add('kada', `${pal.metalKey === 'gold' ? 'gold-tone' : 'silver'} kada`, metal, 'One kada on the wrist opposite your watch.');
      if (occ === 'wedding-family' || occ === 'wedding-guest') add('ring', 'statement ring', metal);
    } else if (occ === 'party' || occ === 'date') {
      add('chain', 'thin chain', metal, 'Visible with an open collar.');
      add('bracelet', 'beaded / leather bracelet', C.chocolate);
    }
    if (['everyday', 'travel', 'beach', 'college'].includes(occ)) add('sunglasses', 'sunglasses', C.black, sunglassesFor(p.face));
    if (occ === 'college' || occ === 'travel') add('backpack', 'minimal backpack', pick(pal.neutrals, r));
  }
  return out;
}

/* ------------------------------------------------------------ looks */

function hairForLook(p: Profile, occ: Occasion, t: OutfitTemplate): { id: string; name: string; how: string } {
  const formalish = ETHNIC_OCCASIONS.includes(occ) || ['party', 'interview', 'date'].includes(occ);
  if (p.gender === 'woman') {
    const long = ['medium', 'long', 'very-long'].includes(p.hairLength);
    let id = 'w-long-layers';
    if (!long) id = 'w-bob';
    else if (occ === 'wedding-family' || occ === 'puja') id = p.hairLength === 'medium' ? 'w-sleek-bun' : 'w-gajra-bun';
    else if (occ === 'wedding-guest' || occ === 'festival') id = 'w-half-up';
    else if (occ === 'party') id = 'w-hollywood';
    else if (occ === 'date') id = 'w-half-up';
    else if (occ === 'office' || occ === 'interview') id = 'w-sleek-bun';
    else if (occ === 'gym') id = 'w-high-pony';
    else if (occ === 'travel' || occ === 'beach' || occ === 'college') id = p.hairLength === 'medium' ? 'w-messy-bun' : 'w-fishtail';
    if (t.id === 'w-saree-silk' && long) id = 'w-gajra-bun';
    const h = HAIRSTYLES.find((x) => x.id === id)!;
    return { id: h.id, name: h.name, how: h.style };
  }
  const top = rankHair(p, 'cut').find((x) => !x.growNeeded);
  if (formalish && ['short', 'medium'].includes(p.hairLength)) {
    const h = HAIRSTYLES.find((x) => x.id === 'm-wet-look')!;
    return { id: h.id, name: h.name, how: h.style };
  }
  const h = top?.style ?? HAIRSTYLES.find((x) => x.id === 'm-crew')!;
  return { id: h.id, name: h.name, how: h.style };
}

function grooming(p: Profile, occ: Occasion, pal: Palette): string {
  if (p.gender === 'woman') {
    const lip = pal.lip[occ === 'party' || occ.startsWith('wedding') ? 1 : 0];
    return occ === 'gym' ? 'Skip makeup — sunscreen and lip balm.' : `Lip colour: ${lip.name}. ${occ.startsWith('wedding') || occ === 'festival' ? 'Kohl-lined eyes and a dewy base suit festive light.' : 'Keep the base light — sunscreen, concealer, mascara.'}`;
  }
  const b = bestBeard(p)[0];
  return `${b ? `${b.name}: ${b.desc}` : 'Keep the beard line clean.'} ${occ.startsWith('wedding') || occ === 'interview' ? 'Fresh trim 2–3 days before.' : ''}`.trim();
}

let lookCounter = 0;

export function generateLooks(p: Profile, occ: Occasion, opts: { count?: number; seed?: number; customLabel?: string; wardrobe?: WardrobeItem[] } = {}): Look[] {
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const r = rng((opts.seed ?? dayKey()) * 31 + occ.length * 7 + p.age);
  const occInfo = OCCASIONS.find((o) => o.id === occ);
  const occLabel = occ === 'custom' ? (opts.customLabel || 'Your occasion') : occInfo?.label ?? occ;
  const targetOcc: Occasion = occ === 'custom' ? guessOccasion(opts.customLabel ?? '') : occ;

  const candidates = TEMPLATES.filter((t) => t.gender === p.gender && t.occasions.includes(targetOcc))
    .filter((t) => !t.climates || t.climates.includes(p.climate))
    .filter((t) => !t.notClimates || !t.notClimates.includes(p.climate))
    .map((t) => {
      let s = 50 + r() * 12;
      const styleHits = t.styles.filter((x) => p.styles.includes(x)).length;
      s += styleHits * 12;
      if (t.bodyGood?.includes(p.bodyType)) s += 10;
      if (t.bodyAvoid?.includes(p.bodyType)) s -= 25;
      if (t.ageMax && p.age > t.ageMax) s -= 30;
      if (t.budget && t.budget > p.budget) s -= 8;
      return { t, s };
    })
    .sort((a, b) => b.s - a.s);

  const count = opts.count ?? 4;
  const chosen = candidates.slice(0, count);
  const mains = pal.best.slice(0, 12);
  const usedMains = new Set<string>();

  return chosen.map(({ t, s }, i) => {
    let main = mains[(Math.floor(r() * mains.length) + i * 3) % mains.length];
    for (let k = 0; k < mains.length && usedMains.has(main.hex); k++) main = mains[(mains.indexOf(main) + 1) % mains.length];
    usedMains.add(main.hex);
    if (targetOcc === 'interview' || targetOcc === 'office') {
      if (r() > 0.4) main = pick([C.navy, C.charcoal, C.powder, C.offwhite, C.sage, ...pal.best.slice(0, 3)], r);
    }
    const used = new Set<string>([main.hex]);
    const pieces: LookPiece[] = t.pieces.map((tp) => {
      const color = fillRole(tp.role, pal, main, r, used);
      used.add(color.hex);
      return { slot: tp.slot, kind: tp.kind, label: `${color.name} ${tp.label}`, color, note: tp.note };
    });
    pieces.push(...accessories(p, targetOcc, t, pal, main, r));

    // wardrobe swap-in: if the person owns a matching piece in a harmonious colour, use it
    if (opts.wardrobe?.length) {
      for (const pc of pieces) {
        if (pc.slot === 'acc') continue;
        const own = opts.wardrobe.find((w) => sameFamily(w.kind, pc.kind) && harmony(w.color.hex, main.hex) >= 0.75 && !pieces.some((x) => x.wardrobeId === w.id));
        if (own) { pc.owned = true; pc.wardrobeId = own.id; pc.color = own.color; pc.label = `Your ${own.color.name.toLowerCase()} ${kindName(own.kind)}`; }
      }
    }

    const why: string[] = [];
    why.push(`${main.name} is one of your best colours — it suits ${p.skin} skin with a ${p.undertone} undertone.`);
    const bt = BODY_TIPS[p.bodyType];
    if (t.bodyGood?.includes(p.bodyType)) why.push(`This cut is made for a ${p.bodyType} body shape.`);
    else if (bt) why.push(bt.do[0] + '.');
    const ht = heightTip(p.gender, p.heightCm);
    if (ht) why.push(ht);
    why.push(t.tip);

    return {
      id: `${t.id}-${main.hex.slice(1)}-${++lookCounter}`,
      title: t.name,
      occasion: occ,
      occasionLabel: occLabel,
      vibe: t.styles.slice(0, 2).map(cap).join(' · '),
      palette: uniqueSw([main, ...pieces.filter((x) => x.slot !== 'acc').map((x) => x.color)]).slice(0, 4),
      pieces,
      hair: hairForLook(p, targetOcc, t),
      grooming: grooming(p, targetOcc, pal),
      why,
      metal: pal.metal,
      score: Math.round(Math.min(99, s + 20)),
    };
  });
}

const cap = (s: string) => (s === 'indowestern' ? 'Indo-western' : s.charAt(0).toUpperCase() + s.slice(1));
const uniqueSw = (a: Swatch[]) => a.filter((s, i) => a.findIndex((x) => x.hex === s.hex) === i);

export function guessOccasion(text: string): Occasion {
  const t = text.toLowerCase();
  const map: [RegExp, Occasion][] = [
    [/wedding|shaadi|marriage|nikah|reception|sangeet|mehendi|mehndi|haldi|engagement|baraat/, 'wedding-guest'],
    [/diwali|eid|holi|onam|pongal|navratri|garba|durga|ganesh|christmas|rakhi|festival|ugadi|sankranti|bihu|lohri|karva/, 'festival'],
    [/puja|pooja|temple|church|mosque|gurudwara|havan|griha/, 'puja'],
    [/interview|presentation|meeting|conference|viva/, 'interview'],
    [/office|work|client|corporate/, 'office'],
    [/date|dinner|anniversary|valentine|proposal/, 'date'],
    [/party|club|birthday|cocktail|night out|concert|new year/, 'party'],
    [/college|class|campus|fest|farewell|freshers/, 'college'],
    [/trip|travel|flight|airport|road|vacation|holiday|hill/, 'travel'],
    [/beach|goa|pool|resort/, 'beach'],
    [/gym|run|yoga|sport|cricket|football|badminton|trek/, 'gym'],
  ];
  for (const [re, o] of map) if (re.test(t)) return o;
  return 'everyday';
}

/* ------------------------------------------------------------ wardrobe helpers */

const FAMILIES: GarmentKind[][] = [
  ['shirt', 'linen-shirt', 'overshirt'], ['tshirt', 'tank', 'top', 'crop-top'], ['polo'], ['hoodie', 'sweatshirt'], ['blazer', 'jacket', 'denim-jacket', 'shrug', 'cardigan'],
  ['kurta', 'short-kurta', 'kurti'], ['nehru-jacket'], ['sherwani', 'bandhgala'], ['jeans'], ['chinos', 'trousers', 'wide-pants', 'cargo'], ['shorts'], ['joggers', 'leggings'],
  ['churidar', 'pyjama', 'salwar', 'palazzo'], ['dhoti', 'veshti'], ['skirt'], ['saree'], ['lehenga'], ['anarkali', 'suit-set', 'gown'], ['dress', 'maxi-dress'], ['jumpsuit', 'co-ord'],
  ['sneakers', 'sports-shoes'], ['loafers', 'oxfords', 'derby'], ['chelsea', 'boots'], ['mojari', 'juttis'], ['kolhapuri', 'sandals', 'slides'], ['heels', 'block-heels', 'wedges'], ['flats'],
  ['blouse'], ['dupatta', 'stole'], ['suit'],
];
export function sameFamily(a: GarmentKind, b: GarmentKind) {
  if (a === b) return true;
  return FAMILIES.some((f) => f.includes(a) && f.includes(b));
}

export function kindName(k: GarmentKind) {
  return KIND_NAMES[k] ?? k.replace(/-/g, ' ');
}
export const KIND_NAMES: Partial<Record<GarmentKind, string>> = {
  'linen-shirt': 'linen shirt', tshirt: 't-shirt', 'denim-jacket': 'denim jacket', 'short-kurta': 'short kurta', 'nehru-jacket': 'Nehru jacket', 'crop-top': 'crop top',
  'wide-pants': 'wide-leg pants', 'maxi-dress': 'maxi dress', 'co-ord': 'co-ord set', 'suit-set': 'suit set', 'sports-shoes': 'sports shoes', 'block-heels': 'block heels',
  'pocket-square': 'pocket square', 'maang-tikka': 'maang tikka', 'nose-pin': 'nose pin', 'sling-bag': 'sling bag', 'hair-clip': 'hair clip',
};

/** Wardrobe categories people can add (grouped for the picker). */
export const WARDROBE_KINDS: Record<'man' | 'woman', { group: string; kinds: GarmentKind[] }[]> = {
  man: [
    { group: 'Tops', kinds: ['shirt', 'linen-shirt', 'tshirt', 'polo', 'hoodie', 'sweatshirt', 'overshirt'] },
    { group: 'Layers', kinds: ['blazer', 'jacket', 'denim-jacket', 'nehru-jacket'] },
    { group: 'Ethnic', kinds: ['kurta', 'short-kurta', 'sherwani', 'bandhgala', 'churidar', 'veshti', 'dhoti'] },
    { group: 'Bottoms', kinds: ['jeans', 'chinos', 'trousers', 'cargo', 'shorts', 'joggers'] },
    { group: 'Shoes', kinds: ['sneakers', 'loafers', 'oxfords', 'derby', 'chelsea', 'mojari', 'kolhapuri', 'sandals', 'slides', 'sports-shoes'] },
    { group: 'Accessories', kinds: ['watch', 'belt', 'sunglasses', 'bracelet', 'chain', 'kada', 'ring', 'cap', 'tie', 'stole'] },
  ],
  woman: [
    { group: 'Tops', kinds: ['top', 'shirt', 'tshirt', 'crop-top', 'blouse', 'tank', 'hoodie', 'sweatshirt'] },
    { group: 'Layers', kinds: ['blazer', 'jacket', 'denim-jacket', 'shrug', 'cardigan'] },
    { group: 'Ethnic', kinds: ['saree', 'lehenga', 'anarkali', 'kurti', 'suit-set', 'dupatta', 'palazzo', 'churidar', 'salwar'] },
    { group: 'Western', kinds: ['dress', 'maxi-dress', 'jumpsuit', 'co-ord', 'gown', 'jeans', 'trousers', 'wide-pants', 'skirt', 'leggings', 'shorts'] },
    { group: 'Shoes', kinds: ['heels', 'block-heels', 'flats', 'juttis', 'kolhapuri', 'sandals', 'wedges', 'sneakers', 'boots', 'sports-shoes'] },
    { group: 'Jewellery & bags', kinds: ['jhumkas', 'studs', 'hoops', 'chandbali', 'danglers', 'bangles', 'necklace', 'choker', 'bracelet', 'watch', 'clutch', 'potli', 'tote', 'sling-bag', 'sunglasses'] },
  ],
};

const SLOT_OF = (k: GarmentKind): 'top' | 'bottom' | 'one' | 'layer' | 'shoes' | 'acc' => {
  const g = (list: GarmentKind[]) => list.includes(k);
  if (g(['shirt', 'linen-shirt', 'tshirt', 'polo', 'hoodie', 'sweatshirt', 'overshirt', 'kurta', 'short-kurta', 'top', 'blouse', 'crop-top', 'kurti', 'tank'])) return 'top';
  if (g(['blazer', 'jacket', 'denim-jacket', 'nehru-jacket', 'shrug', 'cardigan'])) return 'layer';
  if (g(['jeans', 'chinos', 'trousers', 'shorts', 'joggers', 'cargo', 'dhoti', 'churidar', 'pyjama', 'veshti', 'skirt', 'palazzo', 'salwar', 'leggings', 'wide-pants'])) return 'bottom';
  if (g(['saree', 'lehenga', 'anarkali', 'dress', 'maxi-dress', 'jumpsuit', 'co-ord', 'sharara', 'suit-set', 'gown', 'sherwani', 'bandhgala', 'suit'])) return 'one';
  if (g(['sneakers', 'loafers', 'oxfords', 'derby', 'chelsea', 'mojari', 'kolhapuri', 'sandals', 'slides', 'sports-shoes', 'heels', 'block-heels', 'flats', 'juttis', 'wedges', 'boots'])) return 'shoes';
  return 'acc';
};
export const slotOf = SLOT_OF;

export interface WardrobeOutfit { items: WardrobeItem[]; buy: LookPiece[]; score: number; occasion: Occasion; note: string }

/** Build outfits from what the person owns, plus what to buy to complete them. */
export function styleWardrobe(p: Profile, items: WardrobeItem[], occ: Occasion, max = 6): WardrobeOutfit[] {
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const by = (s: string) => items.filter((i) => SLOT_OF(i.kind) === s);
  const tops = by('top'), bottoms = by('bottom'), ones = by('one'), shoes = by('shoes'), layers = by('layer');
  const templates = TEMPLATES.filter((t) => t.gender === p.gender && t.occasions.includes(occ));
  const fits = (k: GarmentKind, slot: string) => templates.some((t) => t.pieces.some((x) => x.slot === slot && sameFamily(x.kind, k)));
  const out: WardrobeOutfit[] = [];

  const finish = (core: WardrobeItem[], base: Swatch) => {
    let score = 0;
    for (let i = 0; i < core.length; i++) for (let j = i + 1; j < core.length; j++) score += harmony(core[i].color.hex, core[j].color.hex);
    score = core.length > 1 ? score / ((core.length * (core.length - 1)) / 2) : 0.8;
    if (pal.best.some((b) => b.hex === nearestKnown(base.hex))) score += 0.1;
    const buy: LookPiece[] = [];
    const shoe = shoes.filter((s) => fits(s.kind, 'shoes')).sort((a, b) => harmony(b.color.hex, base.hex) - harmony(a.color.hex, base.hex))[0];
    const chosen = [...core];
    if (shoe) chosen.push(shoe);
    else {
      const t = templates.find((tt) => tt.pieces.some((x) => x.slot === 'shoes'));
      const sp = t?.pieces.find((x) => x.slot === 'shoes');
      if (sp) { const col = isLight(base.hex) ? C.tan : C.white; buy.push({ slot: 'shoes', kind: sp.kind, label: `${col.name} ${sp.label}`, color: col }); }
    }
    const t0 = templates[0];
    if (t0) {
      const accs = accessories(p, occ, t0, pal, base, rng(base.hex.length + core.length)).slice(0, 2);
      for (const a of accs) {
        const own = items.find((i) => sameFamily(i.kind, a.kind));
        if (own) chosen.push(own); else buy.push(a);
      }
    }
    out.push({ items: chosen, buy, score: Math.round(score * 100), occasion: occ, note: score > 0.85 ? 'Great colour match' : score > 0.7 ? 'Good combination' : 'Bold mix — works if you like contrast' });
  };

  for (const o of ones) if (fits(o.kind, 'one')) finish([o], o.color);
  for (const t of tops) {
    if (!fits(t.kind, 'top')) continue;
    const bs = bottoms.filter((b) => fits(b.kind, 'bottom')).sort((a, b) => harmony(b.color.hex, t.color.hex) - harmony(a.color.hex, t.color.hex)).slice(0, 2);
    for (const b of bs) {
      const core = [t, b];
      const layer = layers.find((l) => fits(l.kind, 'layer') && harmony(l.color.hex, t.color.hex) > 0.75);
      if (layer && occ !== 'gym') core.push(layer);
      finish(core, t.color);
    }
    if (!bs.length) {
      const tp = templates.find((tt) => tt.pieces.some((x) => x.slot === 'top' && sameFamily(x.kind, t.kind)));
      const bp = tp?.pieces.find((x) => x.slot === 'bottom');
      if (bp) {
        const col = isLight(t.color.hex) ? C.navy : C.beige;
        const before = out.length;
        finish([t], t.color);
        if (out.length > before) out[out.length - 1].buy.unshift({ slot: 'bottom', kind: bp.kind, label: `${col.name} ${bp.label}`, color: col });
      }
    }
  }
  if (!tops.length && bottoms.length) {
    for (const b of bottoms.slice(0, 2)) {
      const tp = templates.find((tt) => tt.pieces.some((x) => x.slot === 'bottom' && sameFamily(x.kind, b.kind)));
      const topP = tp?.pieces.find((x) => x.slot === 'top');
      if (!topP) continue;
      const col = pal.best.find((s) => harmony(s.hex, b.color.hex) >= 0.8) ?? pal.best[0];
      const before = out.length;
      finish([b], col);
      if (out.length > before) out[out.length - 1].buy.unshift({ slot: 'top', kind: topP.kind, label: `${col.name} ${topP.label}`, color: col });
    }
  }
  return out.sort((a, b) => b.score - a.score - (b.buy.length - a.buy.length) * 3).slice(0, max);
}

function nearestKnown(hex: string) {
  return Object.values(C).find((c) => c.hex.toLowerCase() === hex.toLowerCase())?.hex ?? hex;
}

/** What to buy next: the most useful missing pieces for this person. */
export function shoppingGaps(p: Profile, items: WardrobeItem[]): LookPiece[] {
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const essentials: { kind: GarmentKind; label: string; color: Swatch }[] = p.gender === 'man'
    ? [
      { kind: 'shirt', label: 'oxford shirt', color: C.white }, { kind: 'tshirt', label: 'crew tee', color: pal.best[0] }, { kind: 'chinos', label: 'chinos', color: pal.neutrals.find((x) => isLight(x.hex)) ?? C.beige },
      { kind: 'jeans', label: 'slim jeans', color: C.navy }, { kind: 'sneakers', label: 'leather sneakers', color: C.white }, { kind: 'loafers', label: 'loafers', color: C.chocolate },
      { kind: 'kurta', label: 'festive kurta', color: pal.best[1] ?? pal.best[0] }, { kind: 'nehru-jacket', label: 'Nehru jacket', color: pal.best[2] ?? C.navy }, { kind: 'blazer', label: 'blazer', color: C.navy }, { kind: 'watch', label: 'leather-strap watch', color: C.chocolate },
    ]
    : [
      { kind: 'top', label: 'fitted top', color: C.white }, { kind: 'jeans', label: 'straight jeans', color: C.denim }, { kind: 'kurti', label: 'everyday kurti', color: pal.best[0] },
      { kind: 'saree', label: 'silk saree', color: pal.best[1] ?? pal.best[0] }, { kind: 'dress', label: 'wrap dress', color: pal.best[2] ?? pal.best[0] }, { kind: 'trousers', label: 'trousers', color: C.black },
      { kind: 'block-heels', label: 'block heels', color: C.beige }, { kind: 'sneakers', label: 'sneakers', color: C.white }, { kind: 'jhumkas', label: 'jhumkas', color: pal.metalKey === 'silver' ? C.oxidised : C.gold }, { kind: 'tote', label: 'tote bag', color: C.tan },
    ];
  return essentials.filter((e) => !items.some((i) => sameFamily(i.kind, e.kind))).map((e) => ({ slot: SLOT_OF(e.kind), kind: e.kind, label: `${e.color.name} ${e.label}`, color: e.color }));
}
