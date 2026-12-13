import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Copy, Image as ImageIcon, MapPin, MessageCircle, PlayCircle, ShoppingBag, Wand2 } from 'lucide-react';
import { C, harmony, paletteFor } from '../data/colors';
import { BEARDS, hairById, type Hairstyle } from '../data/hair';
import { OCCASIONS } from '../data/outfits';
import { BODY_TIPS, earringsFor, heightTip, sunglassesFor } from '../data/rules';
import { generateLooks, rankHair } from '../lib/engine';
import { copyText, hairPrompt } from '../lib/ai';
import { imagesUrl, openExternal, pinterestUrl, salonUrl, STORES, youtubeUrl } from '../lib/shop';
import { useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import type { GarmentKind, Look, LookPiece, Occasion, Swatch } from '../lib/types';
import { LookCard, ShopSheet, skinHex } from '../components/Look';
import { AskAiSheet } from '../components/AskAi';
import { GarmentArt } from '../components/GarmentArt';
import { HairArt } from '../components/HairArt';
import { Sheet, Sw, useToast } from '../components/ui';

type Sec = 'hair' | 'outfits' | 'jewellery' | 'shoes' | 'colours' | 'body';

export function Studio({ sub, openLook, tryHair }: { sub?: string; openLook: (l: Look) => void; tryHair: (h: Hairstyle) => void }) {
  const s = useStore();
  const t = useT();
  const p = s.profile!;
  const [sec, setSec] = useState<Sec>('hair');
  const [hairOpen, setHairOpen] = useState<Hairstyle | null>(null);
  useEffect(() => {
    if (!sub) return;
    const [a, b] = sub.split(':');
    setSec(a as Sec);
    if (a === 'hair' && b) setHairOpen(hairById(b) ?? null);
  }, [sub]);
  const tabs: { id: Sec; label: string }[] = [
    { id: 'hair', label: t('hair') }, { id: 'outfits', label: t('outfit') }, { id: 'jewellery', label: p.gender === 'woman' ? t('jewellery').split(' ')[0] : t('accessories') },
    { id: 'shoes', label: t('shoes') }, { id: 'colours', label: t('colours') }, { id: 'body', label: 'Body & fit' },
  ];
  return (
    <div className="screen">
      <div className="topbar"><div className="grow"><div className="eyebrow">Head to toe</div><h1 className="display">Style Studio</h1></div></div>
      <div className="hscroll" style={{ marginBottom: 6 }}>{tabs.map((x) => <button key={x.id} className={`chip ${sec === x.id ? 'on' : ''}`} onClick={() => setSec(x.id)}>{x.label}</button>)}</div>
      {sec === 'hair' && <HairSection onOpen={setHairOpen} />}
      {sec === 'outfits' && <OutfitSection openLook={openLook} />}
      {sec === 'jewellery' && <JewellerySection />}
      {sec === 'shoes' && <ShoeSection />}
      {sec === 'colours' && <ColourSection />}
      {sec === 'body' && <BodySection />}
      <HairDetail h={hairOpen} onClose={() => setHairOpen(null)} onTry={(h) => { setHairOpen(null); tryHair(h); }} />
    </div>
  );
}

function HairSection({ onOpen }: { onOpen: (h: Hairstyle) => void }) {
  const s = useStore(); const p = s.profile!; const t = useT();
  const [ask, setAsk] = useState(false);
  const cuts = rankHair(p, 'cut');
  const styling = rankHair(p, 'styling');
  const beards = BEARDS.filter((b) => b.faces.includes(p.face));
  const card = (h: ReturnType<typeof rankHair>[number]) => (
    <button key={h.style.id} className="card flat" style={{ padding: 10, textAlign: 'left' }} onClick={() => onOpen(h.style)}>
      <div style={{ background: 'var(--card2)', borderRadius: 14, display: 'grid', placeItems: 'center', padding: 4, position: 'relative' }}>
        <HairArt art={h.style.art} skin={skinHex(p.skin)} size={104} />
        <span className="pill" style={{ position: 'absolute', top: 6, right: 6 }}>{Math.max(40, Math.min(99, h.score))}%</span>
      </div>
      <div style={{ fontWeight: 700, marginTop: 8, fontSize: 14 }}>{h.style.name}</div>
      <div className="tiny mute">{h.growNeeded ? 'Grow out first' : h.reasons[0]}</div>
    </button>
  );
  return (
    <div className="stack" style={{ gap: 18, marginTop: 10 }}>
      <div className="card flat small dim">Matched to your <b style={{ color: 'var(--text)' }}>{p.face}</b> face, <b style={{ color: 'var(--text)' }}>{p.hairType}</b> hair and <b style={{ color: 'var(--text)' }}>{p.maintenance}</b>-maintenance routine.</div>
      <div><div className="section-head"><h2 className="display">Best haircuts</h2><button className="small goldtext" style={{ fontWeight: 700 }} onClick={() => setAsk(true)}>{t('askAi')} ›</button></div><div className="grid2">{cuts.slice(0, 8).map(card)}</div></div>
      <div><div className="section-head"><h2 className="display">Styling for occasions</h2></div><div className="grid2">{styling.slice(0, 6).map(card)}</div></div>
      {p.gender === 'man' && (
        <div><div className="section-head"><h2 className="display">Beard for your face</h2></div>
          <div className="stack" style={{ gap: 8 }}>{beards.map((b) => <div key={b.id} className="piece"><div className="grow"><div className="lbl">{b.name}</div><div className="note">{b.desc}</div></div></div>)}</div></div>
      )}
      <button className="btn ghost block" onClick={() => openExternal(salonUrl(p.gender))}><MapPin size={17} />{t('findSalon')}</button>
      <AskAiSheet open={ask} onClose={() => setAsk(false)} prompt={hairPrompt(p, s.aiLang)} title="Ask AI · Hair" />
    </div>
  );
}

function HairDetail({ h, onClose, onTry }: { h: Hairstyle | null; onClose: () => void; onTry: (h: Hairstyle) => void }) {
  const s = useStore(); const t = useT(); const toast = useToast();
  if (!h || !s.profile) return null;
  const p = s.profile;
  const r = rankHair(p).find((x) => x.style.id === h.id);
  const q = `${h.name} ${p.gender === 'man' ? 'men' : 'women'} hairstyle indian`;
  return (
    <Sheet open onClose={onClose}>
      <div className="row" style={{ gap: 14, marginBottom: 12 }}>
        <div style={{ background: 'var(--card2)', borderRadius: 20, padding: 6 }}><HairArt art={h.art} skin={skinHex(p.skin)} size={110} /></div>
        <div className="grow">
          <div className="eyebrow">{h.kind === 'cut' ? 'Haircut' : 'Styling'}</div>
          <h2 className="display">{h.name}</h2>
          <div className="row wrap" style={{ gap: 6, marginTop: 6 }}>
            <span className="pill"><Clock size={11} />{h.maintenance} effort</span>
            {h.trimWeeks && <span className="pill">trim every {h.trimWeeks} wks</span>}
            {r?.growNeeded && <span className="pill ruby">grow out first</span>}
          </div>
        </div>
      </div>
      <p className="dim" style={{ marginTop: 0 }}>{h.desc}</p>
      {r && <div className="stack" style={{ gap: 6 }}>{r.reasons.map((x) => <div key={x} className="small"><span className="goldtext">✦</span> {x}</div>)}</div>}
      <div className="grid2" style={{ marginTop: 14 }}>
        <button className="btn primary" onClick={() => onTry(h)}><Wand2 size={17} />{t('tryOnMe')}</button>
        <button className="btn ghost" onClick={() => openExternal(imagesUrl(q))}><ImageIcon size={17} />{t('seePhotos')}</button>
      </div>
      {h.ask !== '—' && (
        <div className="section">
          <div className="section-head"><h3>{p.gender === 'man' ? t('tellBarber') : t('tellStylist')}</h3><button className="btn sm ghost" onClick={async () => toast((await copyText(h.ask)) ? t('copied') : 'Could not copy')}><Copy size={14} />{t('copy')}</button></div>
          <div className="card flat small" style={{ fontStyle: 'italic' }}>“{h.ask}”</div>
        </div>
      )}
      <div className="section"><div className="section-head"><h3>{t('dailyStyling')}</h3></div><div className="card flat small dim">{h.style}</div></div>
      <div className="section">
        <div className="section-head"><h3>{t('products')}</h3></div>
        <div className="row wrap">{h.products.map((x) => <button key={x} className="chip sm" onClick={() => openExternal(STORES.find((st) => st.id === 'amazon')!.url(x + (p.gender === 'man' ? ' men' : '')))}><ShoppingBag size={12} />{x}</button>)}</div>
      </div>
      <div className="grid2" style={{ marginTop: 16 }}>
        <button className="btn outline" onClick={() => openExternal(youtubeUrl(`${h.name} tutorial ${p.gender === 'man' ? 'men' : 'women'}`))}><PlayCircle size={16} />Tutorial</button>
        <button className="btn outline" onClick={() => openExternal(pinterestUrl(q))}><ImageIcon size={16} />Pinterest</button>
      </div>
      <button className="btn ghost block" style={{ marginTop: 10 }} onClick={() => openExternal(salonUrl(p.gender))}><MapPin size={16} />{t('findSalon')}</button>
    </Sheet>
  );
}

function OutfitSection({ openLook }: { openLook: (l: Look) => void }) {
  const s = useStore(); const p = s.profile!;
  const [occ, setOcc] = useState<Occasion>('everyday');
  const looks = useMemo(() => generateLooks(p, occ, { count: 8, seed: 7, wardrobe: s.wardrobe }), [p, occ, s.wardrobe]);
  return (
    <div className="stack" style={{ gap: 14, marginTop: 10 }}>
      <div className="row wrap">{OCCASIONS.map((o) => <button key={o.id} className={`chip sm ${occ === o.id ? 'on' : ''}`} onClick={() => setOcc(o.id)}>{o.emoji} {o.label}</button>)}</div>
      {looks.length ? looks.map((l) => <LookCard key={l.id} look={l} onOpen={() => openLook(l)} />) : <div className="empty">No looks for this one yet.</div>}
    </div>
  );
}

function PieceRow({ kind, label, color, note, onShop }: { kind: GarmentKind; label: string; color: Swatch; note?: string; onShop: () => void }) {
  return (
    <div className="piece">
      <div className="art"><GarmentArt kind={kind} color={color.hex} size={50} /></div>
      <div className="grow"><div className="lbl">{label}</div>{note && <div className="note">{note}</div>}</div>
      <button className="iconbtn" onClick={onShop} aria-label="Shop"><ShoppingBag size={17} color="var(--gold)" /></button>
    </div>
  );
}

function JewellerySection() {
  const s = useStore(); const p = s.profile!;
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const metal = pal.metalKey === 'silver' ? C.silver : pal.metalKey === 'gold' ? C.gold : C.rosegold;
  const [shop, setShop] = useState<LookPiece | null>(null);
  const item = (kind: GarmentKind, label: string, note?: string, color: Swatch = metal) => <PieceRow key={kind + label} kind={kind} label={label} color={color} note={note} onShop={() => setShop({ slot: 'acc', kind, label, color })} />;
  const ear = earringsFor(p.face);
  return (
    <div className="stack" style={{ gap: 18, marginTop: 10 }}>
      <div className="hero stack" style={{ gap: 8 }}>
        <div className="eyebrow">Your metal</div>
        <div className="row"><Sw s={metal} size="lg" /><div><div style={{ fontWeight: 700 }}>{pal.metal}</div><div className="tiny mute">Because your undertone is {p.undertone}.</div></div></div>
      </div>
      {p.gender === 'woman' ? (
        <>
          <div><div className="section-head"><h2 className="display">Earrings for a {p.face} face</h2></div><div className="stack" style={{ gap: 8 }}>{ear.map((e) => item(e.kind, e.label, e.why))}{item('jhumkas', pal.metalKey === 'silver' ? 'oxidised jhumkas' : 'temple jhumkas', 'Ethnic must-have', pal.metalKey === 'silver' ? C.oxidised : C.gold)}</div></div>
          <div><div className="section-head"><h2 className="display">Necklace by neckline</h2></div>
            <div className="stack" style={{ gap: 8 }}>
              {item('necklace', 'Pendant / long chain', 'V-neck & deep necklines')}
              {item('choker', 'Choker', 'Sweetheart, off-shoulder & boat necks')}
              {item('studs', 'Skip the necklace — statement earrings', 'High necks, collars & heavy embroidery')}
            </div></div>
          <div><div className="section-head"><h2 className="display">Hands & more</h2></div>
            <div className="stack" style={{ gap: 8 }}>
              {item('bangles', 'Bangle stack', 'Mix glass bangles in your outfit colour with metal ones', C.rani)}
              {item('bracelet', 'Delicate bracelet', 'Western & office looks')}
              {item('watch', 'Slim watch', 'Office & interviews')}
              {item('maang-tikka', 'Maang tikka', 'Weddings — wear with a middle part')}
              {item('anklet', 'Payal', 'Ethnic looks')}
              {item('sunglasses', 'Sunglasses', sunglassesFor(p.face), C.black)}
              {item('potli', 'Potli bag', 'Festive & weddings')}
              {item('clutch', 'Clutch', 'Parties & receptions')}
            </div></div>
        </>
      ) : (
        <div className="stack" style={{ gap: 8 }}>
          {item('watch', 'Leather-strap watch', 'Office, ethnic & formal — the most versatile', C.chocolate)}
          {item('watch', pal.metalKey === 'silver' ? 'Steel bracelet watch' : 'Gold-tone watch', 'Parties & nights out')}
          {item('sunglasses', 'Sunglasses', sunglassesFor(p.face), C.black)}
          {item('kada', 'Kada', 'Kurtas & festive wear')}
          {item('chain', 'Thin chain', 'With an open collar')}
          {item('bracelet', 'Beaded / leather bracelet', 'Casual & date looks', C.chocolate)}
          {item('ring', 'Statement ring', 'Weddings')}
          {item('belt', 'Leather belt (match your shoes)', 'Brown with brown shoes, black with black', C.chocolate)}
          {item('pocket-square', 'Pocket square', 'Blazers & Nehru jackets', pal.best[0])}
          {item('brooch', 'Brooch', 'Bandhgala & sherwani')}
        </div>
      )}
      <ShopSheet piece={shop} onClose={() => setShop(null)} />
    </div>
  );
}

function ShoeSection() {
  const s = useStore(); const p = s.profile!;
  const [shop, setShop] = useState<LookPiece | null>(null);
  const rows: { kind: GarmentKind; label: string; with: string; colors: Swatch[] }[] = p.gender === 'man' ? [
    { kind: 'sneakers', label: 'White leather sneakers', with: 'Jeans, chinos, co-ords, even a casual suit', colors: [C.white, C.offwhite] },
    { kind: 'loafers', label: 'Loafers', with: 'Chinos, linen, smart-casual, short kurtas', colors: [C.tan, C.chocolate, C.navy] },
    { kind: 'derby', label: 'Derby / Oxford', with: 'Office trousers, suits, interviews', colors: [C.black, C.chocolate] },
    { kind: 'chelsea', label: 'Chelsea boots', with: 'Dark jeans, party shirts, winter', colors: [C.chocolate, C.black, C.tan] },
    { kind: 'mojari', label: 'Mojaris / juttis', with: 'Kurtas, sherwanis, Nehru jackets', colors: [C.gold, C.ivory, C.maroon] },
    { kind: 'kolhapuri', label: 'Kolhapuris', with: 'Short kurtas, linen, summer casuals', colors: [C.tan, C.chocolate] },
    { kind: 'sports-shoes', label: 'Training shoes', with: 'Gym & runs', colors: [C.black, C.white] },
  ] : [
    { kind: 'block-heels', label: 'Block heels', with: 'Sarees, lehengas, dresses — comfy for long functions', colors: [C.gold, C.beige, C.black] },
    { kind: 'heels', label: 'Stilettos / pumps', with: 'Gowns, party dresses, power suits', colors: [C.black, C.beige, C.gold] },
    { kind: 'juttis', label: 'Juttis', with: 'Kurtis, anarkalis, suit sets', colors: [C.gold, C.maroon, C.ivory] },
    { kind: 'kolhapuri', label: 'Kolhapuris', with: 'Kurtis, palazzos, jeans', colors: [C.tan, C.chocolate] },
    { kind: 'flats', label: 'Ballet flats / mules', with: 'Office, skirts, travel', colors: [C.beige, C.black, C.blush] },
    { kind: 'sneakers', label: 'White sneakers', with: 'Jeans, co-ords, dresses, even sarees', colors: [C.white] },
    { kind: 'sandals', label: 'Flat sandals', with: 'Maxi dresses, beach, summer', colors: [C.tan, C.gold] },
  ];
  return (
    <div className="stack" style={{ gap: 14, marginTop: 10 }}>
      <div className="card flat small dim stack" style={{ gap: 6 }}>
        <div><b style={{ color: 'var(--text)' }}>Golden rules:</b></div>
        <div>✦ Match your belt to your shoes.</div>
        <div>✦ Nude/beige heels make legs look longer; metallics go with every ethnic colour.</div>
        <div>✦ Lighter outfit → tan/brown shoes. Darker outfit → black or rich brown.</div>
        {heightTip(p.gender, p.heightCm) && <div>✦ {p.gender === 'woman' ? 'Pointed toes and nude shades add height.' : 'Low-profile shoes in the colour of your trousers add height.'}</div>}
      </div>
      {rows.map((r) => (
        <div key={r.kind + r.label} className="piece" style={{ alignItems: 'flex-start' }}>
          <div className="art"><GarmentArt kind={r.kind} color={r.colors[0].hex} size={52} /></div>
          <div className="grow">
            <div className="lbl">{r.label}</div><div className="note">{r.with}</div>
            <div className="row" style={{ gap: 6, marginTop: 6 }}>{r.colors.map((c) => <button key={c.hex} className="chip sm" onClick={() => setShop({ slot: 'shoes', kind: r.kind, label: `${c.name} ${r.label.toLowerCase()}`, color: c })}><span className="sw" style={{ width: 12, height: 12, background: c.hex, borderWidth: 1 }} />{c.name}</button>)}</div>
          </div>
        </div>
      ))}
      <ShopSheet piece={shop} onClose={() => setShop(null)} />
    </div>
  );
}

function ColourSection() {
  const s = useStore(); const p = s.profile!;
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const combos = useMemo(() => {
    const out: [Swatch, Swatch][] = [];
    for (const a of pal.best.slice(0, 8)) for (const b of [...pal.neutrals, ...pal.best]) if (a.hex !== b.hex && harmony(a.hex, b.hex) >= 0.85 && out.length < 10 && !out.some(([x, y]) => (x.hex === b.hex && y.hex === a.hex))) out.push([a, b]);
    return out;
  }, [pal]);
  const named = (list: Swatch[]) => <div className="row wrap" style={{ gap: 10 }}>{list.map((c) => <div key={c.hex} className="swcard"><Sw s={c} size="lg" />{c.name}</div>)}</div>;
  return (
    <div className="stack" style={{ gap: 18, marginTop: 10 }}>
      <div className="card flat small dim">{pal.summary}</div>
      <div><div className="section-head"><h2 className="display">Wear these</h2></div>{named(pal.best.slice(0, 16))}</div>
      <div><div className="section-head"><h2 className="display">Your neutrals</h2></div>{named(pal.neutrals)}</div>
      <div><div className="section-head"><h2 className="display">Go easy on</h2></div>{named(pal.avoid)}<div className="tiny mute" style={{ marginTop: 8 }}>Wear these away from the face (trousers, shoes, bags) if you love them.</div></div>
      <div><div className="section-head"><h2 className="display">Combos that work</h2></div>
        <div className="grid2">{combos.map(([a, b]) => <div key={a.hex + b.hex} className="card flat row" style={{ padding: 10 }}><div style={{ display: 'flex' }}><span className="sw" style={{ background: a.hex }} /><span className="sw" style={{ background: b.hex, marginLeft: -10 }} /></div><span className="tiny dim">{a.name} + {b.name}</span></div>)}</div></div>
      {p.gender === 'woman' && <div><div className="section-head"><h2 className="display">Lip colours</h2></div>{named(pal.lip)}</div>}
      <div className="field"><label>Colours you never want suggested</label>
        <div className="swatches">{[...pal.best, ...pal.neutrals].slice(0, 24).map((c) => <Sw key={c.hex} s={c} sel={p.avoidColors.includes(c.name)} onClick={() => s.set({ profile: { ...p, avoidColors: p.avoidColors.includes(c.name) ? p.avoidColors.filter((x) => x !== c.name) : [...p.avoidColors, c.name] } })} />)}</div>
        <div className="tiny mute">Tap to block a colour (ringed = blocked). {p.avoidColors.length ? `Blocked: ${p.avoidColors.join(', ')}` : ''}</div>
      </div>
    </div>
  );
}

function BodySection() {
  const s = useStore(); const p = s.profile!;
  const tips = BODY_TIPS[p.bodyType];
  const ht = heightTip(p.gender, p.heightCm);
  return (
    <div className="stack" style={{ gap: 14, marginTop: 10 }}>
      <div className="hero"><div className="eyebrow">Your shape</div><h2 className="display" style={{ textTransform: 'capitalize' }}>{p.bodyType}</h2>{ht && <p className="small dim" style={{ marginBottom: 0 }}>{ht}</p>}</div>
      <div className="card flat stack" style={{ gap: 8 }}><h3 style={{ color: '#8fe3b2' }}>Do</h3>{tips.do.map((x) => <div key={x} className="small">✓ {x}</div>)}</div>
      <div className="card flat stack" style={{ gap: 8 }}><h3 style={{ color: '#ff8a98' }}>Avoid</h3>{tips.avoid.map((x) => <div key={x} className="small dim">✕ {x}</div>)}</div>
      <div className="card flat small dim stack" style={{ gap: 6 }}>
        <b style={{ color: 'var(--text)' }}>Fit checklist</b>
        <div>✦ Shoulder seam ends at your shoulder bone.</div>
        <div>✦ {p.gender === 'man' ? 'Shirt sleeves end at the wrist bone; tees mid-bicep.' : 'Blouse fits snug under the bust with no gaping.'}</div>
        <div>✦ Trousers: slight or no break over the shoe.</div>
        <div>✦ A ₹300 alteration makes a ₹1,000 outfit look ₹5,000.</div>
      </div>
      <button className="btn ghost block" onClick={() => openExternal('https://www.google.com/maps/search/tailor+alterations+near+me')}><MapPin size={16} />Find a tailor near me</button>
      <MessageCircle size={0} />
    </div>
  );
}
