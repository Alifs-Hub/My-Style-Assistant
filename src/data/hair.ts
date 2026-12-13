import type { FaceShape, Gender, HairLength, HairType, Maintenance, StyleTag } from '../lib/types';

/** Silhouette used for the little illustration on each card. */
export type HairArt =
  | 'buzz' | 'crop' | 'quiff' | 'sidepart' | 'slick' | 'fringe' | 'curlytop' | 'long-m' | 'bun-m' | 'mullet' | 'twoblock'
  | 'pixie' | 'bob' | 'lob' | 'layers' | 'wolf' | 'curtain' | 'curly-w' | 'braid' | 'bun-w' | 'halfup' | 'waves' | 'blunt' | 'ponytail';

export interface Hairstyle {
  id: string;
  name: string;
  gender: Gender;
  kind: 'cut' | 'styling';
  art: HairArt;
  lengths: HairLength[]; // hair length needed to get this
  faces: FaceShape[]; // best face shapes
  types: HairType[]; // hair types it works with
  maintenance: Maintenance;
  vibes: StyleTag[];
  ageMax?: number;
  desc: string;
  ask: string; // what to tell the barber / stylist
  style: string; // daily styling
  products: string[];
  trimWeeks?: number;
}

const ALL_FACES: FaceShape[] = ['oval', 'round', 'square', 'heart', 'oblong', 'diamond'];
const ALL_TYPES: HairType[] = ['straight', 'wavy', 'curly', 'coily'];

export const HAIRSTYLES: Hairstyle[] = [
  /* ------------------------------------------------------------------ MEN · cuts */
  { id: 'm-textured-crop', name: 'Textured Crop', gender: 'man', kind: 'cut', art: 'crop', lengths: ['short', 'medium'], faces: ['oval', 'round', 'oblong', 'diamond'], types: ['straight', 'wavy'], maintenance: 'low', vibes: ['street', 'minimal', 'korean'],
    desc: 'Short, choppy top pushed slightly forward with a faded or tapered side. Modern and very low effort.', ask: 'Mid skin fade on the sides, keep 1.5–2 inches on top, point-cut for texture, short textured fringe.', style: 'Towel dry, rub a pea-size matte clay through, push forward with fingers.', products: ['Matte clay', 'Sea-salt spray'], trimWeeks: 3 },
  { id: 'm-quiff', name: 'Modern Quiff', gender: 'man', kind: 'cut', art: 'quiff', lengths: ['medium'], faces: ['round', 'square', 'oval', 'diamond'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['classic', 'party', 'formal'],
    desc: 'Volume swept up and back at the front. Adds height — great for round faces and shorter men.', ask: 'Taper the sides to a number 2, keep 3–4 inches at the front graduating shorter to the crown.', style: 'Blow-dry upward with a round brush, then a little pomade or wax for hold.', products: ['Pre-styler', 'Medium-hold pomade', 'Hair dryer'], trimWeeks: 4 },
  { id: 'm-side-part', name: 'Classic Side Part', gender: 'man', kind: 'cut', art: 'sidepart', lengths: ['short', 'medium'], faces: ALL_FACES, types: ['straight', 'wavy'], maintenance: 'low', vibes: ['classic', 'formal', 'minimal'],
    desc: 'Timeless, office-safe and wedding-ready. A clean part with tidy, tapered sides.', ask: 'Scissor taper on the sides, 2–3 inches on top, a natural side part (ask for a hard part only if you want it sharper).', style: 'Comb the part while damp, light cream or pomade, comb across.', products: ['Hair cream', 'Fine comb'], trimWeeks: 4 },
  { id: 'm-slick-back', name: 'Slick Back', gender: 'man', kind: 'cut', art: 'slick', lengths: ['medium', 'long'], faces: ['oval', 'square', 'diamond'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['formal', 'party', 'classic'],
    desc: 'Polished and confident — hair combed straight back with shine. A wedding and party favourite.', ask: 'Undercut or taper on the sides, keep 4–5 inches on top, remove bulk from the crown.', style: 'Apply gel or high-shine pomade to damp hair, comb straight back.', products: ['Water-based pomade', 'Gel'], trimWeeks: 4 },
  { id: 'm-buzz', name: 'Buzz Cut', gender: 'man', kind: 'cut', art: 'buzz', lengths: ['buzz', 'short', 'medium', 'long'], faces: ['oval', 'square', 'diamond'], types: ALL_TYPES, maintenance: 'low', vibes: ['minimal', 'sporty', 'street'],
    desc: 'Zero styling, perfect for Indian summers and sport. Looks sharpest with a strong jaw and a bit of stubble.', ask: 'Even number 2–3 all over with a slight fade at the neckline.', style: 'Nothing — just sunscreen on the scalp outdoors.', products: ['Scalp sunscreen'], trimWeeks: 2 },
  { id: 'm-crew', name: 'Crew Cut', gender: 'man', kind: 'cut', art: 'crop', lengths: ['short', 'medium', 'long'], faces: ALL_FACES, types: ALL_TYPES, maintenance: 'low', vibes: ['classic', 'sporty', 'minimal'],
    desc: 'Short tapered sides with slightly longer top. Neat for office, college and interviews.', ask: 'Number 2 on the sides tapering up, about 1 inch on top, cleaned-up neckline.', style: 'A dab of matte paste pushed up at the front.', products: ['Matte paste'], trimWeeks: 3 },
  { id: 'm-curly-fade', name: 'Curly Top + Fade', gender: 'man', kind: 'cut', art: 'curlytop', lengths: ['short', 'medium'], faces: ['oval', 'oblong', 'square', 'diamond', 'heart'], types: ['curly', 'coily', 'wavy'], maintenance: 'medium', vibes: ['street', 'party', 'minimal'],
    desc: 'Lets your natural curls do the work on top with a clean fade. Celebrates texture instead of fighting it.', ask: 'Low or mid fade, leave 2–3 inches of curls on top, shape (don\'t thin) the curls.', style: 'Leave-in conditioner + curl cream on wet hair, scrunch, air-dry. No brushing when dry.', products: ['Curl cream', 'Leave-in conditioner', 'Wide-tooth comb'], trimWeeks: 4 },
  { id: 'm-fringe', name: 'Messy Fringe', gender: 'man', kind: 'cut', art: 'fringe', lengths: ['medium'], faces: ['oblong', 'oval', 'heart', 'diamond'], types: ['straight', 'wavy'], maintenance: 'low', vibes: ['street', 'korean', 'minimal'],
    desc: 'Forward-falling textured fringe that shortens a long forehead or face.', ask: 'Tapered sides, keep length at the front to the eyebrows, texturise the ends.', style: 'Blow-dry forward, a little sea-salt spray, scrunch.', products: ['Sea-salt spray', 'Light clay'], trimWeeks: 4 },
  { id: 'm-two-block', name: 'Korean Two-Block', gender: 'man', kind: 'cut', art: 'twoblock', lengths: ['medium', 'long'], faces: ['oval', 'round', 'heart', 'oblong'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['korean', 'street', 'party'],
    desc: 'Soft, longer top over short sides (no fade line). The K-drama look — youthful and soft.', ask: 'Two-block: sides clipped short underneath, keep the top long enough to cover them, soft curtain or comma fringe.', style: 'Blow-dry with a round brush curving the fringe inward, light spray.', products: ['Round brush', 'Light hairspray'], ageMax: 35, trimWeeks: 4 },
  { id: 'm-pompadour', name: 'Pompadour Fade', gender: 'man', kind: 'cut', art: 'quiff', lengths: ['medium', 'long'], faces: ['round', 'oval', 'square'], types: ['straight', 'wavy'], maintenance: 'high', vibes: ['party', 'classic'],
    desc: 'Big, rounded volume at the front with skin-faded sides. A statement for parties and functions.', ask: 'High skin fade, 4+ inches on top, layer for lift at the front.', style: 'Blow-dry up and back, shape with a vent brush, strong pomade.', products: ['Strong pomade', 'Vent brush', 'Hair dryer'], trimWeeks: 3 },
  { id: 'm-long-flow', name: 'Long Flow', gender: 'man', kind: 'cut', art: 'long-m', lengths: ['long', 'very-long'], faces: ['oval', 'square', 'diamond', 'oblong'], types: ['straight', 'wavy', 'curly'], maintenance: 'medium', vibes: ['boho', 'street', 'ethnic'],
    desc: 'Shoulder-length, layered hair with natural movement. Pairs beautifully with kurtas and a full beard.', ask: 'Keep the length, add long layers, clean the neckline and around the ears.', style: 'Light leave-in, air-dry, tuck behind the ears or a loose half bun.', products: ['Leave-in conditioner', 'Hair oil (ends)'], trimWeeks: 8 },
  { id: 'm-man-bun', name: 'Man Bun / Top Knot', gender: 'man', kind: 'styling', art: 'bun-m', lengths: ['long', 'very-long'], faces: ['oval', 'oblong', 'square', 'diamond'], types: ALL_TYPES, maintenance: 'low', vibes: ['boho', 'street', 'ethnic'],
    desc: 'Pull long hair into a loose bun — quick, cool and practical in the heat.', ask: 'Optional undercut underneath for a sharper look.', style: 'Gather back, twist, secure with a soft band. Leave it slightly loose.', products: ['Soft hair ties'] },
  { id: 'm-mullet', name: 'Modern Mullet', gender: 'man', kind: 'cut', art: 'mullet', lengths: ['medium', 'long'], faces: ['oval', 'oblong', 'square'], types: ['wavy', 'curly', 'straight'], maintenance: 'medium', vibes: ['street', 'party'], ageMax: 32,
    desc: 'Short textured front, longer back, faded sides. Trend-forward and bold.', ask: 'Burst fade around the ears, textured short top, keep 2–3 inches length at the back.', style: 'Sea-salt spray, scrunch, light clay.', products: ['Sea-salt spray', 'Clay'], trimWeeks: 4 },
  { id: 'm-ivy', name: 'Ivy League', gender: 'man', kind: 'cut', art: 'sidepart', lengths: ['short', 'medium'], faces: ['oval', 'round', 'square', 'heart', 'diamond'], types: ['straight', 'wavy', 'curly'], maintenance: 'low', vibes: ['classic', 'formal', 'minimal'],
    desc: 'A longer crew cut you can part — smart, mature and works with thinning hair too.', ask: 'Short tapered sides, 1.5–2 inches at the front shortening to the crown, light side part.', style: 'Matte cream, side-comb with fingers.', products: ['Matte cream'], trimWeeks: 4 },

  /* ------------------------------------------------------------------ WOMEN · cuts */
  { id: 'w-long-layers', name: 'Long Layers', gender: 'woman', kind: 'cut', art: 'layers', lengths: ['long', 'very-long'], faces: ALL_FACES, types: ['straight', 'wavy', 'curly'], maintenance: 'low', vibes: ['classic', 'ethnic', 'minimal', 'boho'],
    desc: 'Keeps your length while adding movement and bounce. The safest, most flattering cut for most Indian hair.', ask: 'Keep the length, long layers starting below the chin, light face-framing at the front.', style: 'Air-dry with serum, or blow-dry ends with a round brush for bounce.', products: ['Anti-frizz serum', 'Heat protectant'], trimWeeks: 10 },
  { id: 'w-butterfly', name: 'Butterfly Cut', gender: 'woman', kind: 'cut', art: 'layers', lengths: ['medium', 'long', 'very-long'], faces: ['oval', 'round', 'square', 'oblong', 'diamond'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['party', 'classic', 'korean'],
    desc: 'Short face-framing layers on top of long hair — a voluminous, blow-out look that seems shorter at the front.', ask: 'Butterfly cut: shorter layers around the face starting at the cheekbones, keep the back long.', style: 'Blow-dry with a big round brush, curls away from the face.', products: ['Volume mousse', 'Round brush', 'Heat protectant'], trimWeeks: 8 },
  { id: 'w-curtain-bangs', name: 'Curtain Bangs', gender: 'woman', kind: 'cut', art: 'curtain', lengths: ['medium', 'long', 'very-long'], faces: ['oblong', 'heart', 'square', 'oval', 'diamond'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['korean', 'boho', 'minimal', 'party'],
    desc: 'Soft, middle-parted bangs that sweep to the sides. Softens a long face or strong forehead with no commitment.', ask: 'Curtain bangs, longest at cheekbone, shortest at the brow, blended into face-framing layers.', style: 'Blow-dry the bangs with a round brush away from the face.', products: ['Small round brush', 'Dry shampoo'], trimWeeks: 5 },
  { id: 'w-wolf', name: 'Wolf Cut', gender: 'woman', kind: 'cut', art: 'wolf', lengths: ['short', 'medium', 'long'], faces: ['oval', 'oblong', 'heart', 'diamond'], types: ['wavy', 'curly', 'straight'], maintenance: 'low', vibes: ['street', 'korean', 'boho'], ageMax: 35,
    desc: 'Shaggy, choppy layers with crown volume and wispy ends. Edgy and effortless, loves natural waves.', ask: 'Wolf cut: heavy choppy layers at the crown, wispy ends, curtain fringe.', style: 'Sea-salt spray or curl cream, scrunch and air-dry.', products: ['Texture spray', 'Curl cream'], trimWeeks: 8 },
  { id: 'w-bob', name: 'Classic Bob', gender: 'woman', kind: 'cut', art: 'bob', lengths: ['short', 'medium', 'long', 'very-long'], faces: ['oval', 'oblong', 'heart', 'diamond'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['classic', 'minimal', 'formal', 'korean'],
    desc: 'Chin-length, sleek and chic. Makes thin hair look fuller.', ask: 'Chin-length bob, slight A-line (shorter at the back), soft bevelled ends.', style: 'Flat-iron or blow-dry the ends under.', products: ['Smoothing serum', 'Flat iron'], trimWeeks: 6 },
  { id: 'w-lob', name: 'Lob (Long Bob)', gender: 'woman', kind: 'cut', art: 'lob', lengths: ['medium', 'long', 'very-long'], faces: ['round', 'square', 'oval', 'heart', 'diamond'], types: ['straight', 'wavy', 'curly'], maintenance: 'low', vibes: ['minimal', 'classic', 'formal', 'street'],
    desc: 'Collarbone-length — long enough to tie, short enough to feel fresh. Lengthens a round face.', ask: 'Collarbone-length lob, slightly longer at the front, light layers or blunt ends.', style: 'Loose waves with a straightener or just air-dry.', products: ['Heat protectant', 'Texture spray'], trimWeeks: 8 },
  { id: 'w-pixie', name: 'Pixie Cut', gender: 'woman', kind: 'cut', art: 'pixie', lengths: ['short', 'medium', 'long', 'very-long'], faces: ['oval', 'heart', 'diamond'], types: ['straight', 'wavy'], maintenance: 'low', vibes: ['minimal', 'street', 'formal'],
    desc: 'Very short and bold — shows off cheekbones and eyes. 2-minute mornings.', ask: 'Textured pixie, slightly longer side-swept fringe, tapered nape.', style: 'Pea-size pomade, push the fringe to one side.', products: ['Light pomade'], trimWeeks: 5 },
  { id: 'w-feather', name: 'Feather Cut', gender: 'woman', kind: 'cut', art: 'layers', lengths: ['medium', 'long', 'very-long'], faces: ['round', 'square', 'oval', 'diamond'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['classic', 'party', 'ethnic'],
    desc: 'Layers that flick outward like feathers — the iconic Bollywood bounce.', ask: 'Feather cut: layered sides flicking outward, face-framing pieces from the cheekbone.', style: 'Blow-dry ends outward with a round brush.', products: ['Round brush', 'Volume spray'], trimWeeks: 8 },
  { id: 'w-u-cut', name: 'U-Cut / V-Cut', gender: 'woman', kind: 'cut', art: 'layers', lengths: ['long', 'very-long'], faces: ALL_FACES, types: ['straight', 'wavy'], maintenance: 'low', vibes: ['ethnic', 'classic', 'minimal'],
    desc: 'Shapes the back of long hair into a U or V — keeps length, removes bulk, looks great in braids and open hair.', ask: 'U-cut (softer) or V-cut (sharper) at the back, keep the front long.', style: 'Wear open with serum, or braid.', products: ['Hair oil', 'Serum'], trimWeeks: 12 },
  { id: 'w-step', name: 'Step Cut', gender: 'woman', kind: 'cut', art: 'layers', lengths: ['medium', 'long', 'very-long'], faces: ['round', 'square', 'oval'], types: ['straight', 'wavy'], maintenance: 'medium', vibes: ['classic', 'party'],
    desc: 'Visible steps of length that add volume to flat, heavy hair.', ask: 'Step cut with 3–4 clear steps, longest at the back.', style: 'Blow-dry each step with a round brush.', products: ['Volume mousse'], trimWeeks: 8 },
  { id: 'w-curly', name: 'Shaped Curls', gender: 'woman', kind: 'cut', art: 'curly-w', lengths: ['medium', 'long', 'very-long'], faces: ALL_FACES, types: ['curly', 'coily', 'wavy'], maintenance: 'medium', vibes: ['boho', 'party', 'minimal', 'street'],
    desc: 'A curl-by-curl cut that gives round, defined curls instead of a triangle shape.', ask: 'Dry curl cut (curl-by-curl), round shape, layers for volume at the crown. No thinning shears.', style: 'Wash-day: conditioner, curl cream, gel, scrunch, diffuse or air-dry. Refresh with water spray.', products: ['Sulphate-free shampoo', 'Curl cream', 'Gel', 'Microfibre towel'], trimWeeks: 12 },
  { id: 'w-blunt', name: 'Blunt Cut', gender: 'woman', kind: 'cut', art: 'blunt', lengths: ['medium', 'long', 'very-long'], faces: ['oval', 'oblong', 'heart'], types: ['straight'], maintenance: 'low', vibes: ['minimal', 'formal', 'korean'],
    desc: 'One straight line at the bottom — makes fine hair look thick and glossy.', ask: 'One-length blunt cut at the shoulder or below, no layers.', style: 'Straighten or wear sleek with serum.', products: ['Shine serum'], trimWeeks: 8 },

  /* ------------------------------------------------------------------ WOMEN · styling (occasion) */
  { id: 'w-sleek-bun', name: 'Sleek Low Bun', gender: 'woman', kind: 'styling', art: 'bun-w', lengths: ['medium', 'long', 'very-long'], faces: ['oval', 'heart', 'diamond', 'oblong'], types: ALL_TYPES, maintenance: 'low', vibes: ['ethnic', 'formal', 'classic', 'minimal'],
    desc: 'Middle part, polished low bun — elegant with sarees, lehengas and office wear.', ask: 'Any length past the shoulder works.', style: 'Middle part, gel the front, low ponytail, twist into a bun, pins + hairspray. Add a gajra for functions.', products: ['Gel', 'U-pins', 'Hairspray'] },
  { id: 'w-messy-bun', name: 'Messy Bun', gender: 'woman', kind: 'styling', art: 'bun-w', lengths: ['medium', 'long', 'very-long'], faces: ['oval', 'round', 'heart', 'square'], types: ALL_TYPES, maintenance: 'low', vibes: ['street', 'boho', 'sporty', 'minimal'],
    desc: 'Relaxed high bun with loose face strands — college, travel and weekends.', ask: '—', style: 'Pull up high, twist loosely, secure, then pull out a few face-framing strands.', products: ['Scrunchie', 'Texture spray'] },
  { id: 'w-fishtail', name: 'Fishtail / French Braid', gender: 'woman', kind: 'styling', art: 'braid', lengths: ['long', 'very-long'], faces: ALL_FACES, types: ALL_TYPES, maintenance: 'low', vibes: ['ethnic', 'boho', 'sporty', 'classic'],
    desc: 'Side or back braid — lasts all day at festivals, travel and humid weather.', ask: '—', style: 'Braid while slightly damp, pancake (gently pull) the braid wider for volume.', products: ['Hair oil', 'Elastic'] },
  { id: 'w-half-up', name: 'Half-Up Half-Down', gender: 'woman', kind: 'styling', art: 'halfup', lengths: ['medium', 'long', 'very-long'], faces: ['round', 'oval', 'heart', 'square', 'diamond'], types: ALL_TYPES, maintenance: 'low', vibes: ['party', 'boho', 'ethnic', 'korean'],
    desc: 'Top section pinned back, rest open with soft curls. Perfect for dates, sangeet and parties.', ask: '—', style: 'Curl the lengths, twist the top section back and pin, add a clip or flowers.', products: ['Curling iron', 'Pearl / floral clip'] },
  { id: 'w-hollywood', name: 'Soft Side-Swept Waves', gender: 'woman', kind: 'styling', art: 'waves', lengths: ['medium', 'long', 'very-long'], faces: ['oval', 'square', 'round', 'heart'], types: ['straight', 'wavy'], maintenance: 'high', vibes: ['party', 'formal', 'classic'],
    desc: 'Glamorous waves pushed to one side — for receptions, cocktail parties and gowns.', ask: '—', style: 'Deep side part, curl in one direction, brush out gently, pin behind one ear.', products: ['Curling iron', 'Heat protectant', 'Shine spray'] },
  { id: 'w-high-pony', name: 'Sleek High Ponytail', gender: 'woman', kind: 'styling', art: 'ponytail', lengths: ['medium', 'long', 'very-long'], faces: ['oval', 'heart', 'diamond', 'round'], types: ALL_TYPES, maintenance: 'low', vibes: ['sporty', 'street', 'party', 'formal'],
    desc: 'Lifts the face and looks put-together in 3 minutes — gym, office and Indo-western.', ask: '—', style: 'Brush up to the crown, secure, wrap a strand around the band.', products: ['Gel', 'Bristle brush'] },
  { id: 'w-gajra-bun', name: 'Gajra Bun / Choti', gender: 'woman', kind: 'styling', art: 'bun-w', lengths: ['long', 'very-long'], faces: ALL_FACES, types: ALL_TYPES, maintenance: 'medium', vibes: ['ethnic'],
    desc: 'Traditional bun or long braid with fresh mogra (jasmine) — weddings, pujas and South Indian festivals.', ask: '—', style: 'Low bun or long choti, wrap a mogra gajra around or down the braid.', products: ['Fresh gajra', 'Bobby pins'] },

  /* ------------------------------------------------------------------ MEN · styling */
  { id: 'm-wet-look', name: 'Textured Side Sweep', gender: 'man', kind: 'styling', art: 'sidepart', lengths: ['short', 'medium'], faces: ALL_FACES, types: ['straight', 'wavy'], maintenance: 'low', vibes: ['party', 'classic', 'ethnic'],
    desc: 'Occasion styling for your current cut — swept to one side with a soft shine for functions.', ask: '—', style: 'Blow-dry to the side, light cream for natural shine.', products: ['Hair cream'] },
];

export const BEARDS: { id: string; name: string; faces: FaceShape[]; desc: string }[] = [
  { id: 'clean', name: 'Clean Shave', faces: ['oval', 'heart', 'diamond'], desc: 'Fresh and young; best when your jaw is already defined.' },
  { id: 'stubble', name: 'Designer Stubble', faces: ['oval', 'round', 'square', 'oblong', 'heart', 'diamond'], desc: '3–5 mm all over with a clean neckline — the most universally flattering beard.' },
  { id: 'short-boxed', name: 'Short Boxed Beard', faces: ['round', 'oval', 'heart'], desc: 'Shorter on the cheeks, a little longer on the chin — adds angles to a round face.' },
  { id: 'full', name: 'Full Groomed Beard', faces: ['oblong', 'oval', 'diamond', 'heart'], desc: 'Fuller on the sides to widen a long face; keep the cheek line and neckline sharp.' },
  { id: 'goatee', name: 'Goatee / French Beard', faces: ['round', 'square', 'oval'], desc: 'Focus on the chin elongates the face; keeps cheeks clean.' },
  { id: 'chin-strap', name: 'Rounded Short Beard', faces: ['square', 'diamond'], desc: 'Softer, rounded shape to balance a very angular jaw.' },
];

export function hairById(id: string) {
  return HAIRSTYLES.find((h) => h.id === id);
}
