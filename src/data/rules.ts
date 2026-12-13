import type { BodyType, FaceShape, Gender, Occasion } from '../lib/types';

export const BODY_TYPES: Record<Gender, { id: BodyType; name: string; desc: string }[]> = {
  man: [
    { id: 'slim', name: 'Slim', desc: 'Narrow shoulders and waist, lean frame' },
    { id: 'athletic', name: 'Athletic', desc: 'Broad shoulders, narrow waist (V-shape)' },
    { id: 'average', name: 'Average', desc: 'Shoulders and waist about the same width' },
    { id: 'broad', name: 'Broad / Stocky', desc: 'Wide, solid frame, thick chest and arms' },
    { id: 'heavy', name: 'Fuller middle', desc: 'Waist wider than chest and shoulders' },
  ],
  woman: [
    { id: 'hourglass', name: 'Hourglass', desc: 'Bust and hips balanced, defined waist' },
    { id: 'pear', name: 'Pear', desc: 'Hips wider than shoulders' },
    { id: 'apple', name: 'Apple', desc: 'Fuller middle, slimmer legs' },
    { id: 'rectangle', name: 'Rectangle', desc: 'Bust, waist and hips similar' },
    { id: 'inverted', name: 'Inverted triangle', desc: 'Shoulders wider than hips' },
  ],
};

export const BODY_TIPS: Record<BodyType, { do: string[]; avoid: string[] }> = {
  slim: { do: ['Layer up — overshirts, jackets and textured knits add bulk', 'Horizontal stripes and lighter colours on top', 'Slim (not skinny) fits so clothes don\'t hang'], avoid: ['Oversized everything — it swallows you', 'Deep V-necks that make the chest look narrower'] },
  athletic: { do: ['Fitted tees and shirts that follow the V-shape', 'Straight or tapered trousers to balance the shoulders', 'Henley and polo necklines'], avoid: ['Very skinny jeans that exaggerate the top-heavy look', 'Boxy shirts that hide your shape'] },
  average: { do: ['Almost everything works — focus on fit', 'Structured jackets add shape to the shoulders', 'Mid-rise, tapered trousers'], avoid: ['Too-tight shirts that pull at the buttons'] },
  broad: { do: ['Darker colours and vertical lines on top', 'V-necks and open collars to break up the chest', 'Straight-leg trousers to balance the upper body'], avoid: ['Skinny fits and very tight sleeves', 'Big horizontal stripes on the chest'] },
  heavy: { do: ['Monochrome or dark tops with a longer, straight hem', 'Structured overshirts and Nehru jackets worn open', 'Mid-rise trousers with a flat front'], avoid: ['Tucked-in tight tees', 'Horizontal stripes and shiny fabrics around the middle'] },
  hourglass: { do: ['Define the waist — wraps, belts, fitted kurtis', 'Bodycon, fishtail lehengas and mermaid gowns', 'V and sweetheart necklines'], avoid: ['Boxy, shapeless kurtas that hide the waist'] },
  pear: { do: ['Draw eyes up — statement necklines, detailed blouses, earrings', 'A-line skirts, anarkalis and flared lehengas', 'Darker colours below, brighter above'], avoid: ['Skinny pants with short tops', 'Heavy embroidery on the hips'] },
  apple: { do: ['Empire waists and flowy A-lines from under the bust', 'V-necks and long necklaces to elongate', 'Long jackets, capes and straight-cut kurtas'], avoid: ['Tight belts at the natural waist', 'Clingy fabrics around the middle'] },
  rectangle: { do: ['Create curves — peplums, belts, ruffles, wrap dresses', 'Layered and tiered silhouettes', 'Sharara and dhoti-style bottoms'], avoid: ['Straight, shapeless shift dresses'] },
  inverted: { do: ['Add volume below — flared skirts, palazzos, lehengas', 'V-necks and halter necks soften the shoulders', 'Plain tops with printed bottoms'], avoid: ['Puffed sleeves and boat necks that widen the shoulders'] },
};

export function heightTip(gender: Gender, cm: number): string | null {
  const short = gender === 'man' ? cm < 168 : cm < 155;
  const tall = gender === 'man' ? cm > 183 : cm > 170;
  if (short) return 'For a taller look: one colour head-to-toe, high-rise bottoms, vertical lines, cropped jackets and pointed or low-profile shoes.';
  if (tall) return 'Your height carries bold layers, wide-leg trousers, long kurtas, big prints and horizontal details beautifully.';
  return null;
}

/* ------------------------------------------------------------------ jewellery & accessories */

export function earringsFor(face: FaceShape): { kind: 'jhumkas' | 'studs' | 'hoops' | 'chandbali' | 'danglers'; label: string; why: string }[] {
  switch (face) {
    case 'round': return [{ kind: 'danglers', label: 'long drop danglers', why: 'Long, vertical earrings lengthen a round face.' }, { kind: 'chandbali', label: 'long chandbalis', why: 'Vertical drop draws the eye downward.' }];
    case 'square': return [{ kind: 'hoops', label: 'round hoops', why: 'Curves soften a strong jaw.' }, { kind: 'jhumkas', label: 'round jhumkas', why: 'Rounded bells balance angular features.' }];
    case 'heart': return [{ kind: 'chandbali', label: 'chandbalis', why: 'Wider at the bottom — balances a narrow chin.' }, { kind: 'jhumkas', label: 'jhumkas', why: 'Bell shape adds width near the jaw.' }];
    case 'oblong': return [{ kind: 'studs', label: 'statement studs / clusters', why: 'Wide, short earrings add width to a long face.' }, { kind: 'hoops', label: 'big hoops', why: 'Circles add width, not length.' }];
    case 'diamond': return [{ kind: 'jhumkas', label: 'jhumkas', why: 'Fuller at the bottom — balances narrow forehead and chin.' }, { kind: 'studs', label: 'teardrop studs', why: 'Shows off your cheekbones.' }];
    default: return [{ kind: 'jhumkas', label: 'jhumkas', why: 'Oval faces can wear any shape.' }, { kind: 'danglers', label: 'danglers', why: 'Oval faces can wear any shape.' }];
  }
}

export function sunglassesFor(face: FaceShape): string {
  return ({
    round: 'Square or rectangular frames add angles to a round face.',
    square: 'Round or aviator frames soften a strong jaw.',
    oval: 'Wayfarers, aviators — almost any frame suits you.',
    oblong: 'Oversized or tall frames break up a long face.',
    heart: 'Aviators or bottom-heavy frames balance a wider forehead.',
    diamond: 'Oval, rimless or cat-eye frames soften cheekbones.',
  } as Record<FaceShape, string>)[face];
}

export const ETHNIC_OCCASIONS: Occasion[] = ['wedding-family', 'wedding-guest', 'festival', 'puja'];
export const FORMAL_OCCASIONS: Occasion[] = ['office', 'interview'];

export const FACE_SHAPES: { id: FaceShape; name: string; desc: string }[] = [
  { id: 'oval', name: 'Oval', desc: 'Longer than wide, softly rounded jaw' },
  { id: 'round', name: 'Round', desc: 'Width ≈ length, soft jawline, full cheeks' },
  { id: 'square', name: 'Square', desc: 'Strong, wide jaw; forehead ≈ jaw width' },
  { id: 'heart', name: 'Heart', desc: 'Wider forehead, narrow pointed chin' },
  { id: 'oblong', name: 'Oblong', desc: 'Clearly longer than wide, straight sides' },
  { id: 'diamond', name: 'Diamond', desc: 'Wide cheekbones, narrow forehead and chin' },
];

export const SKIN_TONES: { id: import('../lib/types').SkinDepth; name: string; hex: string }[] = [
  { id: 'fair', name: 'Fair', hex: '#F2D3BC' },
  { id: 'light', name: 'Light', hex: '#E6BC98' },
  { id: 'wheatish', name: 'Wheatish', hex: '#D19F76' },
  { id: 'dusky', name: 'Dusky', hex: '#B17D55' },
  { id: 'brown', name: 'Brown', hex: '#8A5A3B' },
  { id: 'deep', name: 'Deep', hex: '#5C3A26' },
];
