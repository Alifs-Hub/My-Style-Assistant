export type Gender = 'man' | 'woman';
export type SkinDepth = 'fair' | 'light' | 'wheatish' | 'dusky' | 'brown' | 'deep';
export type Undertone = 'warm' | 'cool' | 'neutral';
export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'oblong' | 'diamond';
export type HairType = 'straight' | 'wavy' | 'curly' | 'coily';
export type HairLength = 'buzz' | 'short' | 'medium' | 'long' | 'very-long';
export type Maintenance = 'low' | 'medium' | 'high';
export type Beard = 'clean' | 'stubble' | 'short' | 'full';
export type Climate = 'hot-humid' | 'hot-dry' | 'moderate' | 'cold';
export type Budget = 1 | 2 | 3;
export type BodyType =
  | 'slim' | 'athletic' | 'average' | 'broad' | 'heavy' // men
  | 'pear' | 'apple' | 'hourglass' | 'rectangle' | 'inverted'; // women
export type StyleTag = 'ethnic' | 'classic' | 'minimal' | 'street' | 'sporty' | 'boho' | 'formal' | 'indowestern' | 'party' | 'korean';
export type LangCode = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'ml' | 'mr' | 'bn' | 'gu' | 'pa' | 'ur' | 'or';

/** Everything is optional: each section asks only for what it needs and what the photo could not tell. */
export interface Profile {
  name: string;
  gender: Gender;
  age?: number;
  heightCm?: number;
  heightUnit: 'ftin' | 'cm';
  bodyType?: BodyType;
  skin?: SkinDepth;
  undertone?: Undertone;
  face?: FaceShape;
  hairType?: HairType;
  hairLength?: HairLength;
  hairNow?: string;
  hairConcerns?: string[];
  maintenance?: Maintenance;
  beard?: Beard;
  styles?: StyleTag[];
  budget?: Budget;
  climate?: Climate;
  avoidColors: string[];
  photo?: string | null; // idb:<id>
  analysis?: Analysis;
  createdAt: number;
}

export interface Analysis {
  source: 'device' | 'google' | 'claude' | 'mixed';
  face?: FaceShape;
  faceWhy: string[];
  ratios?: { lengthToWidth: number; jawToCheek: number; foreheadToCheek: number; chinToCheek: number };
  skin?: SkinDepth;
  undertone?: Undertone;
  skinHex?: string;
  skinWhy?: string;
  hairType?: HairType;
  hairLength?: HairLength;
  hairNow?: string;
  hairSure: boolean;
  notes?: string;
  at: number;
}

/** A fully filled profile for the style engine (unknown answers get sensible defaults). */
export type FullProfile = Required<Omit<Profile, 'photo' | 'analysis' | 'beard' | 'hairNow'>> & Pick<Profile, 'photo' | 'analysis' | 'beard' | 'hairNow'>;

export type Occasion =
  | 'everyday' | 'office' | 'college' | 'date' | 'wedding-guest' | 'wedding-family' | 'festival' | 'puja'
  | 'party' | 'travel' | 'interview' | 'gym' | 'beach' | 'custom';

export type GarmentKind =
  // tops
  | 'shirt' | 'linen-shirt' | 'tshirt' | 'polo' | 'hoodie' | 'sweatshirt' | 'blazer' | 'jacket' | 'denim-jacket' | 'overshirt'
  | 'kurta' | 'short-kurta' | 'nehru-jacket' | 'sherwani' | 'bandhgala'
  | 'top' | 'blouse' | 'crop-top' | 'kurti' | 'shrug' | 'cardigan' | 'tank'
  // bottoms
  | 'jeans' | 'chinos' | 'trousers' | 'shorts' | 'joggers' | 'cargo' | 'dhoti' | 'churidar' | 'pyjama' | 'veshti'
  | 'skirt' | 'palazzo' | 'salwar' | 'leggings' | 'wide-pants'
  // one piece / sets
  | 'saree' | 'lehenga' | 'anarkali' | 'dress' | 'maxi-dress' | 'jumpsuit' | 'co-ord' | 'sharara' | 'suit-set' | 'gown' | 'dupatta' | 'suit'
  // shoes
  | 'sneakers' | 'loafers' | 'oxfords' | 'derby' | 'chelsea' | 'mojari' | 'kolhapuri' | 'sandals' | 'slides' | 'sports-shoes'
  | 'heels' | 'block-heels' | 'flats' | 'juttis' | 'wedges' | 'boots'
  // accessories
  | 'watch' | 'belt' | 'sunglasses' | 'bracelet' | 'chain' | 'kada' | 'ring' | 'pocket-square' | 'cap' | 'stole' | 'brooch' | 'backpack' | 'tie'
  | 'jhumkas' | 'studs' | 'hoops' | 'chandbali' | 'danglers' | 'bangles' | 'necklace' | 'choker' | 'maang-tikka' | 'nose-pin' | 'anklet'
  | 'clutch' | 'potli' | 'tote' | 'sling-bag' | 'hair-clip' | 'gajra' | 'bindi';

export type Slot = 'top' | 'bottom' | 'one' | 'layer' | 'shoes' | 'acc';

export interface Swatch { name: string; hex: string }

export interface LookPiece {
  slot: Slot;
  kind: GarmentKind;
  label: string; // e.g. "Olive linen shirt"
  color: Swatch;
  note?: string;
  owned?: boolean; // from wardrobe
  wardrobeId?: string;
}

export interface Look {
  id: string;
  title: string;
  occasion: Occasion;
  occasionLabel: string;
  vibe: string;
  palette: Swatch[];
  pieces: LookPiece[];
  hair: { id: string; name: string; how: string };
  grooming: string;
  why: string[];
  metal: string;
  score: number;
}

export interface WardrobeItem {
  id: string;
  kind: GarmentKind;
  color: Swatch;
  photo?: string | null;
  note?: string;
  addedAt: number;
}

export type AiProvider = 'chatgpt' | 'gemini' | 'claude' | 'copilot' | 'perplexity' | 'meta' | 'deepseek' | 'grok' | 'mistral' | 'other';
