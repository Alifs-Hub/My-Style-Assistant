import React, { useMemo, useState } from 'react';
import { ChevronLeft, SlidersHorizontal } from 'lucide-react';
import { C, isLight, paletteFor } from '../data/colors';
import { OCCASIONS } from '../data/outfits';
import { earringsFor, ETHNIC_OCCASIONS, sunglassesFor } from '../data/rules';
import { full } from '../lib/profile';
import { useStore } from '../lib/store';
import type { GarmentKind, LookPiece, Occasion, Swatch } from '../lib/types';
import { PieceRow, ShopSheet } from '../components/Look';
import { coverPhoto } from '../components/Photo';
import { QuestionFlow, type Answers, type Question } from '../components/Questions';
import { Sw } from '../components/ui';

const OUTFIT_COLOURS: Swatch[] = [C.white, C.black, C.navy, C.maroon, C.red, C.rani, C.emerald, C.bottle, C.mustard, C.teal, C.beige, C.lavender, C.peach, C.royal, C.grey, C.gold];
type Metal = 'gold' | 'silver' | 'rose' | 'oxidised' | 'auto';

interface Rec { title: string; items: LookPiece[] }

export function AccessorySection({ kind, onBack }: { kind: 'jewellery' | 'shoes'; onBack: () => void }) {
  const s = useStore();
  const p = s.profile!;
  const fp = full(p);
  const woman = p.gender === 'woman';
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [asking, setAsking] = useState(true);
  const [shop, setShop] = useState<LookPiece | null>(null);

  const colourQ: Question = {
    id: 'colour', kind: 'custom', title: 'Main colour of your outfit', valid: (v) => !!v,
    render: (v, set) => <div className="swatches" style={{ gap: 12 }}>{OUTFIT_COLOURS.map((c) => <div key={c.hex} className="swcard"><Sw s={c} size="lg" sel={(v as Swatch | undefined)?.hex === c.hex} onClick={() => set(c)} />{c.name}</div>)}</div>,
  };
  const questions: Question[] = kind === 'jewellery' ? [
    { id: 'occasion', kind: 'single', title: "What's the occasion?", layout: 'chips', options: OCCASIONS.filter((o) => o.id !== 'gym').map((o) => ({ id: o.id, label: `${o.emoji} ${o.label}` })) },
    { id: 'outfit', kind: 'single', title: 'What are you wearing?', layout: 'grid', options: [
      { id: 'ethnic', label: 'Ethnic', desc: woman ? 'Saree, lehenga, suit' : 'Kurta, sherwani', img: coverPhoto(`cover-jewellery-${p.gender}`) },
      { id: 'western', label: 'Western', desc: woman ? 'Dress, top & jeans' : 'Shirt, tee, suit', img: coverPhoto(`cover-clothes-${p.gender}`) },
      { id: 'indowestern', label: 'Indo-western', desc: 'A bit of both', img: coverPhoto(`cover-tryon-${p.gender}`) },
    ] },
    colourQ,
    ...(woman ? [{ id: 'neck', kind: 'single', title: 'Neckline of your outfit', layout: 'list', options: [{ id: 'v', label: 'V-neck / deep neck' }, { id: 'round', label: 'Round neck' }, { id: 'high', label: 'High neck / collar' }, { id: 'sweetheart', label: 'Sweetheart / off-shoulder' }, { id: 'boat', label: 'Boat neck' }] } as Question] : []),
    { id: 'metal', kind: 'single', title: 'Metal you prefer', layout: 'list', options: [{ id: 'auto', label: 'Choose for me', desc: `Best for your skin: ${paletteFor(fp.skin, fp.undertone).metal.split(',')[0]}` }, { id: 'gold', label: 'Gold' }, { id: 'silver', label: 'Silver' }, { id: 'rose', label: 'Rose gold' }, { id: 'oxidised', label: 'Oxidised / antique' }] },
  ] : [
    { id: 'occasion', kind: 'single', title: "What's the occasion?", layout: 'chips', options: OCCASIONS.map((o) => ({ id: o.id, label: `${o.emoji} ${o.label}` })) },
    { id: 'outfit', kind: 'single', title: 'What are you wearing?', layout: 'list', options: woman
      ? [{ id: 'saree', label: 'Saree / lehenga' }, { id: 'suit', label: 'Kurti / suit / anarkali' }, { id: 'dress', label: 'Dress / gown' }, { id: 'jeans', label: 'Jeans / trousers' }, { id: 'coord', label: 'Co-ord / skirt' }]
      : [{ id: 'kurta', label: 'Kurta / sherwani' }, { id: 'suit', label: 'Suit / formal trousers' }, { id: 'chinos', label: 'Chinos / smart casual' }, { id: 'jeans', label: 'Jeans / casual' }, { id: 'shorts', label: 'Shorts / beachwear' }] },
    colourQ,
    ...(woman ? [{ id: 'heel', kind: 'single', title: 'How high can you go?', layout: 'list', options: [{ id: 'flat', label: 'Flats only', desc: 'Comfort first' }, { id: 'low', label: 'Low / block heels' }, { id: 'high', label: 'High heels are fine' }] } as Question] : []),
  ];

  const recs = useMemo<Rec[]>(() => {
    if (!answers) return [];
    const occ = answers.occasion as Occasion;
    const colour = (answers.colour as Swatch) ?? C.navy;
    const pal = paletteFor(fp.skin, fp.undertone);
    const m = (answers.metal as Metal) ?? 'auto';
    const metal: Swatch = m === 'gold' ? C.gold : m === 'silver' ? C.silver : m === 'rose' ? C.rosegold : m === 'oxidised' ? C.oxidised : pal.metalKey === 'silver' ? C.silver : pal.metalKey === 'gold' ? C.gold : C.rosegold;
    const ethnic = answers.outfit === 'ethnic' || ETHNIC_OCCASIONS.includes(occ);
    const it = (k: GarmentKind, label: string, color: Swatch, note?: string): LookPiece => ({ slot: 'acc', kind: k, label, color, note });
    if (kind === 'jewellery') {
      if (!woman) return [
        { title: 'Wrist', items: [it('watch', ethnic || occ === 'office' || occ === 'interview' ? 'Leather-strap watch' : `${metal.name} metal watch`, ethnic ? C.chocolate : metal, 'One good watch matters more than anything else.'), ...(ethnic ? [it('kada', `${metal.name} kada`, metal, 'Wear on the wrist opposite your watch.')] : [it('bracelet', 'Leather / beaded bracelet', C.chocolate)])] },
        { title: 'Neck & hands', items: [...(occ === 'party' || occ === 'date' ? [it('chain', `Thin ${metal.name.toLowerCase()} chain`, metal, 'Visible with an open collar.')] : []), ...(occ.startsWith('wedding') ? [it('ring', 'Statement ring', metal), it('brooch', 'Brooch', metal, 'For bandhgala or sherwani.')] : [])] },
        { title: 'Finishing touches', items: [it('belt', 'Leather belt — match your shoes', C.chocolate), it('sunglasses', 'Sunglasses', C.black, sunglassesFor(fp.face)), ...(answers.outfit !== 'western' ? [it('pocket-square', 'Pocket square', pal.best[0], 'In a colour that contrasts your jacket.')] : [])] },
      ].filter((g) => g.items.length);
      const ears = earringsFor(fp.face);
      const ear = ethnic ? (ears.find((e) => e.kind === 'jhumkas' || e.kind === 'chandbali') ?? ears[0]) : ears[0];
      const neck = answers.neck as string;
      const neckItems: LookPiece[] = neck === 'v' ? [it('necklace', 'Pendant / long necklace', metal, 'Follows the V and lengthens the neck.')]
        : neck === 'sweetheart' ? [it('choker', ethnic ? 'Kundan choker' : 'Choker', metal, 'Sits in the open neckline.')]
          : neck === 'round' ? [it('necklace', 'Short necklace that sits above the neckline', metal)]
            : [it('studs', 'Skip the necklace — let earrings lead', metal, 'High and boat necks look best without a necklace.')];
      const bangle = colour.hex === C.gold.hex ? C.maroon : colour;
      return [
        { title: `Earrings for ${/^[aeiou]/.test(fp.face) ? 'an' : 'a'} ${fp.face} face`, items: [it(ear.kind, `${metal.name} ${ear.label}`, metal, ear.why), ...ears.filter((e) => e !== ear).slice(0, 1).map((e) => it(e.kind, `${metal.name} ${e.label}`, metal, e.why))] },
        { title: 'Neck', items: neckItems },
        { title: 'Hands', items: ethnic ? [it('bangles', `${bangle.name} glass + ${metal.name.toLowerCase()} bangle stack`, metal, `Glass bangles in your outfit colour, mixed with ${metal.name.toLowerCase()}.`), ...(occ.startsWith('wedding') ? [it('ring', 'Cocktail ring', metal)] : [])] : [it('bracelet', 'Delicate bracelet', metal), it('watch', 'Slim watch', occ === 'office' ? C.chocolate : metal)] },
        { title: 'Extras', items: [...(ethnic ? [it('bindi', 'Small bindi', C.maroon), ...(occ === 'wedding-family' ? [it('maang-tikka', 'Maang tikka', metal, 'With a middle part.')] : []), it('anklet', 'Payal', C.silver)] : []), it(ethnic ? 'potli' : occ === 'party' || occ === 'date' ? 'clutch' : occ === 'office' ? 'tote' : 'sling-bag', ethnic ? 'Embroidered potli' : occ === 'party' ? 'Metallic clutch' : occ === 'office' ? 'Structured tote' : 'Mini sling bag', ethnic || occ === 'party' ? metal : C.tan)] },
      ];
    }
    // shoes
    const o = answers.outfit as string;
    const light = isLight(colour.hex);
    const sh = (k: GarmentKind, label: string, color: Swatch, note?: string): LookPiece => ({ slot: 'shoes', kind: k, label: `${color.name} ${label}`, color, note });
    if (!woman) {
      const list: LookPiece[] = o === 'kurta' ? [sh('mojari', 'mojaris', occ.startsWith('wedding') ? C.gold : C.tan, 'Classic with kurtas and sherwanis.'), sh('kolhapuri', 'kolhapuris', C.tan, 'Casual kurtas and festivals.'), sh('loafers', 'loafers', C.chocolate, 'Indo-western with a Nehru jacket.')]
        : o === 'suit' ? [sh('oxfords', 'oxfords', C.black, 'Most formal — navy, charcoal, black suits.'), sh('derby', 'derby shoes', C.chocolate, 'Brown with navy, grey or beige.'), sh('loafers', 'loafers', C.chocolate, 'Relaxed suits, no tie.')]
          : o === 'chinos' ? [sh('loafers', 'suede loafers', light ? C.tan : C.chocolate, 'Smart-casual favourite.'), sh('sneakers', 'leather sneakers', C.white, 'Clean and modern.'), sh('chelsea', 'chelsea boots', C.chocolate, 'Evenings and cooler weather.')]
            : o === 'shorts' ? [sh('slides', 'slides', C.tan), sh('sneakers', 'canvas sneakers', C.white), sh('sandals', 'sandals', C.chocolate)]
              : [sh('sneakers', 'sneakers', C.white, 'Goes with every pair of jeans.'), sh('chelsea', 'chelsea boots', C.black, 'Dark jeans, nights out.'), sh('loafers', 'loafers', C.tan, 'Light jeans and summer.')];
      return [{ title: 'Best shoes for this outfit', items: list }, { title: 'Colour rule', items: [] }];
    }
    const heel = answers.heel as string;
    const festive = o === 'saree' || o === 'suit' || ETHNIC_OCCASIONS.includes(occ);
    const shoeMetal = paletteFor(fp.skin, fp.undertone).metalKey === 'silver' ? C.silver : C.gold;
    const list: LookPiece[] = [];
    if (festive) {
      if (heel !== 'flat') list.push(sh('block-heels', 'embellished block heels', shoeMetal, 'All-night comfort at functions.'));
      if (heel === 'high') list.push(sh('heels', 'stilettos', shoeMetal, 'Adds height under a saree — pleats should just touch the floor.'));
      list.push(sh('juttis', 'juttis', shoeMetal, 'Flat, festive and comfortable.'), sh('kolhapuri', 'kolhapuris', C.tan, 'Day functions and cotton outfits.'));
    } else if (o === 'dress') {
      if (heel !== 'flat') list.push(sh('block-heels', 'strappy block heels', light ? C.beige : C.black));
      if (heel === 'high') list.push(sh('heels', 'pumps', C.beige, 'Nude lengthens the legs.'));
      list.push(sh('sandals', 'flat sandals', C.tan), sh('sneakers', 'sneakers', C.white, 'For casual and day dresses.'));
    } else {
      list.push(sh('sneakers', 'sneakers', C.white, 'Easy with jeans and co-ords.'), sh('flats', 'ballet flats', light ? C.beige : C.black), ...(heel !== 'flat' ? [sh('block-heels', 'block heels', C.beige)] : []), ...(heel === 'high' ? [sh('heels', 'pointed pumps', C.black, 'Sharp for office and evenings.')] : []), sh('boots', 'ankle boots', C.chocolate, 'Winter and travel.'));
    }
    return [{ title: 'Best shoes for this outfit', items: list }];
  }, [answers, fp, woman, kind]);

  return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={onBack} aria-label="Back"><ChevronLeft size={20} /></button>
        <div className="grow"><div className="eyebrow">{kind === 'jewellery' ? (woman ? 'Jewellery' : 'Accessories') : 'Shoes'}</div><h1 className="h2">{kind === 'jewellery' ? (woman ? 'Jewellery for your outfit' : 'Accessories for your outfit') : 'Shoes for your outfit'}</h1></div>
        {answers && <button className="iconbtn" onClick={() => setAsking(true)} aria-label="Change answers"><SlidersHorizontal size={18} /></button>}
      </div>
      {answers && (
        <div className="stack" style={{ gap: 20 }}>
          <div className="row wrap"><span className="pill">{OCCASIONS.find((o) => o.id === answers.occasion)?.label}</span><span className="pill"><span className="sw" style={{ width: 12, height: 12, background: (answers.colour as Swatch).hex, borderWidth: 1 }} />{(answers.colour as Swatch).name} outfit</span></div>
          {recs.map((g) => g.items.length ? (
            <div key={g.title}><div className="section-head"><h3 className="h3">{g.title}</h3></div><div className="stack" style={{ gap: 8 }}>{g.items.map((x, i) => <PieceRow key={i} p={x} onShop={() => setShop(x)} />)}</div></div>
          ) : null)}
          {kind === 'shoes' && <div className="card flat small dim stack" style={{ gap: 6 }}><div>• Lighter outfit → tan or brown shoes. Darker outfit → black or rich brown.</div><div>• Match your belt to your shoes.</div><div>• Metallics go with every ethnic colour.</div></div>}
        </div>
      )}
      {asking && <QuestionFlow title={kind === 'jewellery' ? (woman ? 'Jewellery' : 'Accessories') : 'Shoes'} questions={questions} initial={answers ?? {}} onClose={() => { setAsking(false); if (!answers) onBack(); }} onDone={(a) => { setAnswers(a); setAsking(false); }} />}
      <ShopSheet piece={shop} onClose={() => setShop(null)} ethnic={answers ? ETHNIC_OCCASIONS.includes(answers.occasion as Occasion) : false} />
    </div>
  );
}
