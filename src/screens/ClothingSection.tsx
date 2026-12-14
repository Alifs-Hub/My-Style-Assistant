import React, { useMemo, useState } from 'react';
import { Camera, ChevronLeft, ImagePlus, MessageCircle, Plus, Shirt, SlidersHorizontal, Sparkles, Wand2 } from 'lucide-react';
import { ALL_SWATCHES, nearestName } from '../data/colors';
import { OCCASIONS } from '../data/outfits';
import { BODY_TYPES } from '../data/rules';
import { lookPrompt, questionPrompt } from '../lib/ai';
import { combosFor, type Pattern } from '../lib/combos';
import { generateLooks, KIND_NAMES, WARDROBE_KINDS } from '../lib/engine';
import { claudeSample } from '../lib/analyze';
import { geminiText } from '../lib/gemini';
import { full } from '../lib/profile';
import { savePhoto, useStore } from '../lib/store';
import type { BodyType, GarmentKind, Look, LookPiece, Occasion, StyleTag, Swatch } from '../lib/types';
import { dominantColor } from '../lib/vision';
import { AskAiSheet } from '../components/AskAi';
import { LookCard, PieceRow, ShopSheet } from '../components/Look';
import { coverPhoto, photoFor, ProductPhoto } from '../components/Photo';
import { QuestionFlow, type Answers, type Question } from '../components/Questions';
import { Sheet, Sw, usePhotoPicker, useToast } from '../components/ui';
import { STYLE_OPTIONS } from './options';

export interface ClothPrefs { occasion: Occasion; custom?: string; styles: StyleTag[]; useWardrobe: boolean }

const PATTERNS: { id: Pattern; label: string }[] = [{ id: 'solid', label: 'Plain / solid' }, { id: 'stripes', label: 'Stripes' }, { id: 'checks', label: 'Checks' }, { id: 'print', label: 'Print / floral' }, { id: 'embroidered', label: 'Embroidered / zari' }, { id: 'denim', label: 'Denim' }];
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

export function ClothingSection({ onBack, openLook, tryPiece }: { onBack: () => void; openLook: (l: Look) => void; tryPiece: (image: string, note: string) => void }) {
  const s = useStore();
  const p = s.profile!;
  const [mode, setMode] = useState<'menu' | 'plan' | 'piece'>(s.clothPrefs ? 'plan' : 'menu');
  const [asking, setAsking] = useState(false);
  const [seed, setSeed] = useState(0);
  const [ask, setAsk] = useState(false);
  const prefs = s.clothPrefs;
  const fp = full(p);

  const planQs: Question[] = [
    { id: 'occasion', kind: 'single', title: "What's the occasion?", layout: 'chips', other: 'Something else', options: OCCASIONS.map((o) => ({ id: o.id, label: `${o.emoji} ${o.label}` })) },
    ...(!p.bodyType ? [{ id: 'bodyType', kind: 'single', title: 'Your body shape', sub: 'Decides cuts and fits — not size.', layout: 'list', options: BODY_TYPES[p.gender].map((b) => ({ id: b.id, label: b.name, desc: b.desc })) } as Question] : []),
    ...(!p.heightCm ? [{ id: 'heightCm', kind: 'number', title: 'Your height', min: 120, max: 215, step: 2.54, initial: p.gender === 'man' ? 172.7 : 160, format: (v: number) => { const t = Math.round(v / 2.54); return `${Math.floor(t / 12)}′ ${t % 12}″  ·  ${Math.round(v)} cm`; } } as Question] : []),
    ...(!p.age ? [{ id: 'age', kind: 'number', title: 'Your age', min: 12, max: 85, initial: 27, format: (v: number) => `${v} years` } as Question] : []),
    { id: 'styles', kind: 'multi', title: 'What do you like to wear?', sub: 'Pick one or more', layout: 'chips', options: STYLE_OPTIONS.map((o) => ({ id: o.id, label: o.label })) },
    ...(!p.budget ? [{ id: 'budget', kind: 'single', title: 'Budget for new buys', layout: 'list', options: [{ id: '1', label: '₹ Budget-friendly' }, { id: '2', label: '₹₹ Mid-range' }, { id: '3', label: '₹₹₹ Premium' }] } as Question] : []),
    { id: 'useWardrobe', kind: 'single', title: 'Use clothes you already own?', sub: s.wardrobe.length ? `You have ${s.wardrobe.length} pieces saved.` : 'You can add pieces from your Wardrobe tab, or upload one here.', layout: 'list', options: [{ id: 'yes', label: 'Yes, mix in what I own', desc: 'We mark what you have and what to buy' }, { id: 'no', label: 'No, suggest fresh looks' }] },
  ];
  const planDone = (a: Answers) => {
    const known = OCCASIONS.some((o) => o.id === a.occasion);
    s.set({
      profile: { ...p, ...(a.bodyType ? { bodyType: a.bodyType as BodyType } : {}), ...(a.heightCm ? { heightCm: Math.round(a.heightCm as number) } : {}), ...(a.age ? { age: a.age as number } : {}), ...(a.budget ? { budget: Number(a.budget) as 1 | 2 | 3 } : {}), styles: (a.styles as StyleTag[]) ?? p.styles },
      clothPrefs: { occasion: known ? (a.occasion as Occasion) : 'custom', custom: known ? undefined : String(a.occasion), styles: (a.styles as StyleTag[]) ?? [], useWardrobe: a.useWardrobe === 'yes' },
    });
    setAsking(false); setMode('plan');
  };
  const looks = useMemo(() => prefs ? generateLooks(fp, prefs.occasion, { count: 6, seed: seed || undefined, customLabel: prefs.custom, wardrobe: prefs.useWardrobe ? s.wardrobe : undefined }) : [], [prefs, fp, seed, s.wardrobe]);
  const occLabel = prefs ? (prefs.occasion === 'custom' ? prefs.custom ?? '' : OCCASIONS.find((o) => o.id === prefs.occasion)?.label ?? '') : '';

  return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={mode === 'menu' ? onBack : () => setMode('menu')} aria-label="Back"><ChevronLeft size={20} /></button>
        <div className="grow"><div className="eyebrow">Clothing</div><h1 className="h2">{mode === 'piece' ? 'Style a piece I own' : mode === 'plan' ? `Outfits · ${occLabel}` : 'What do you need?'}</h1></div>
        {mode === 'plan' && <button className="iconbtn" onClick={() => setAsking(true)} aria-label="Change answers"><SlidersHorizontal size={18} /></button>}
      </div>

      {mode === 'menu' && (
        <div className="stack" style={{ gap: 14 }}>
          <button className="pcard" style={{ aspectRatio: '16/10' }} onClick={() => setAsking(true)}>
            <img src={coverPhoto(`cover-clothes-${p.gender}`)} alt="" /><div className="shade"><div className="t">Plan an outfit</div><div className="d">Tell us the occasion — get complete looks, head to toe</div></div>
          </button>
          <button className="pcard" style={{ aspectRatio: '16/10' }} onClick={() => setMode('piece')}>
            <img src={coverPhoto('cover-colour')} alt="" /><div className="shade"><div className="t">Style a piece I own</div><div className="d">{p.gender === 'woman' ? 'Upload a kurti, saree, top…' : 'Upload a shirt, kurta, tee…'} get colour combos and what to pair or buy</div></div>
          </button>
        </div>
      )}

      {mode === 'plan' && prefs && (
        <div className="stack" style={{ gap: 20 }}>
          {looks.map((l) => <LookCard key={l.id} look={l} onOpen={() => openLook(l)} />)}
          <div className="grid2">
            <button className="btn ghost" onClick={() => setSeed(Date.now() % 100000)}>More ideas</button>
            <button className="btn ghost" onClick={() => setAsk(true)}><MessageCircle size={17} />Ask AI</button>
          </div>
          <button className="card tint row" style={{ textAlign: 'left' }} onClick={() => setMode('piece')}><Shirt size={24} /><div><b>Have a piece in mind?</b><div className="small dim">Upload it — we build the outfit around it.</div></div></button>
        </div>
      )}

      {mode === 'piece' && <PieceStylist tryPiece={tryPiece} />}

      {asking && <QuestionFlow title="Outfit" questions={planQs} initial={prefs ? { occasion: prefs.occasion === 'custom' ? prefs.custom : prefs.occasion, styles: prefs.styles, useWardrobe: prefs.useWardrobe ? 'yes' : 'no' } : { styles: p.styles }} onClose={() => setAsking(false)} onDone={planDone} />}
      {prefs && <AskAiSheet open={ask} onClose={() => setAsk(false)} prompt={lookPrompt(fp, occLabel, s.aiLang)} title={`Ask AI · ${occLabel}`} />}
    </div>
  );
}

/* ------------------------------------------------------------ upload a garment → combos */

async function aiGarment(dataUrl: string, aiKey: string | null, kinds: string[]): Promise<{ kind?: GarmentKind; color?: string; colorName?: string; pattern?: Pattern } | null> {
  const prompt = `Identify the main clothing item in this photo. Return ONLY JSON: {"kind":"one of: ${kinds.join(', ')}","color":"#RRGGBB main colour","colorName":"simple colour name","pattern":"solid|stripes|checks|print|embroidered|denim"}`;
  const parse = (t: string) => { const m = t.match(/\{[\s\S]*\}/); try { return m ? JSON.parse(m[0]) : null; } catch { return null; } };
  if (aiKey) { try { return parse(await geminiText(aiKey, prompt, dataUrl, true)); } catch { /* next */ } }
  const sample = await claudeSample();
  if (sample) { try { const r = await sample(prompt, { images: [await (await fetch(dataUrl)).blob()], modelTier: 'quick' }); return parse(r.text); } catch { /* none */ } }
  return null;
}

function PieceStylist({ tryPiece }: { tryPiece: (image: string, note: string) => void }) {
  const s = useStore(); const toast = useToast();
  const p = s.profile!;
  const fp = full(p);
  const [img, setImg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<GarmentKind | null>(null);
  const [color, setColor] = useState<Swatch | null>(null);
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [occ, setOcc] = useState<Occasion>('everyday');
  const [step, setStep] = useState<'upload' | 'confirm' | 'result'>('upload');
  const [shop, setShop] = useState<LookPiece | null>(null);
  const [ask, setAsk] = useState(false);
  const [pickColor, setPickColor] = useState(false);
  const groups = WARDROBE_KINDS[p.gender];
  const picker = usePhotoPicker(async (d) => {
    setImg(d); setBusy(true); setStep('confirm'); setKind(null); setPattern(null);
    try { setColor(nearestName(await dominantColor(d))); } catch { /* manual */ }
    const ai = await aiGarment(d, s.aiKey, groups.flatMap((g) => g.kinds)).catch(() => null);
    if (ai?.kind && groups.some((g) => g.kinds.includes(ai.kind!))) setKind(ai.kind);
    if (ai?.color && /^#[0-9a-f]{6}$/i.test(ai.color)) setColor({ name: ai.colorName ? cap(ai.colorName) : nearestName(ai.color).name, hex: ai.color.toUpperCase() });
    if (ai?.pattern && PATTERNS.some((x) => x.id === ai.pattern)) setPattern(ai.pattern);
    setBusy(false);
  });
  const result = useMemo(() => (kind && color && pattern ? combosFor(fp, kind, color, pattern, occ) : null), [fp, kind, color, pattern, occ]);
  const saveToWardrobe = async () => {
    if (!kind || !color || !img) return;
    const ref = await savePhoto(img);
    s.set({ wardrobe: [{ id: `w${Date.now().toString(36)}`, kind, color, photo: ref, note: pattern !== 'solid' ? pattern ?? undefined : undefined, addedAt: Date.now() }, ...s.wardrobe] });
    toast('Saved to your wardrobe');
  };

  if (step === 'upload') return (
    <div className="stack" style={{ gap: 14 }}>
      {picker.inputs}
      <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 24 }}>
        <div className="row" style={{ gap: 6 }}>{(p.gender === 'man' ? ['shirt', 'chinos', 'loafers'] : ['kurti', 'palazzo', 'juttis']).map((k, i) => <div key={k} className="thumb" style={{ width: 84 }}><ProductPhoto kind={k as GarmentKind} color={['#0E7C74', '#D9C3A0', '#5B3A26'][i]} /></div>)}</div>
        <div className="h3">Upload a piece you own</div>
        <div className="small dim">{p.gender === 'woman' ? 'Kurti, saree, top, dress, jeans, shoes…' : 'Shirt, t-shirt, kurta, jeans, chinos, shoes…'} We read its colour and suggest colour combos, what to pair it with and what to buy.</div>
        <div className="grid2" style={{ width: '100%' }}><button className="btn primary" onClick={picker.camera}><Camera size={17} />Camera</button><button className="btn ghost" onClick={picker.upload}><ImagePlus size={17} />Gallery</button></div>
      </div>
      {s.wardrobe.length > 0 && <div className="small dim center">Or pick from your wardrobe in the Wardrobe tab.</div>}
    </div>
  );

  if (step === 'confirm') return (
    <div className="stack" style={{ gap: 16 }}>
      {picker.inputs}
      <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
        <div className="thumb" style={{ width: 120, flex: 'none' }}>{img && <img src={img} alt="" style={{ objectFit: 'cover' }} />}{busy && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,.6)' }}><span className="spinner" /></div>}</div>
        <div className="stack" style={{ gap: 6 }}>
          <div className="eyebrow">Detected colour</div>
          {color ? <button className="row" onClick={() => setPickColor(true)}><Sw s={color} size="lg" /><div style={{ textAlign: 'left' }}><b>{color.name}</b><div className="tiny link">Change</div></div></button> : <span className="small dim">Reading…</span>}
        </div>
      </div>
      <div><div className="h3" style={{ marginBottom: 8 }}>What is it?</div>
        {groups.filter((g) => !/Jewellery|Accessories/.test(g.group)).map((g) => <div key={g.group} style={{ marginBottom: 8 }}><div className="tiny mute" style={{ marginBottom: 4 }}>{g.group}</div><div className="row wrap" style={{ gap: 6 }}>{g.kinds.map((k) => <button key={k} className={`chip sm ${kind === k ? 'on' : ''}`} onClick={() => setKind(k)}>{cap(KIND_NAMES[k] ?? k.replace(/-/g, ' '))}</button>)}</div></div>)}
      </div>
      <div><div className="h3" style={{ marginBottom: 8 }}>Pattern</div><div className="row wrap">{PATTERNS.map((x) => <button key={x.id} className={`chip sm ${pattern === x.id ? 'on' : ''}`} onClick={() => setPattern(x.id)}>{x.label}</button>)}</div></div>
      <div><div className="h3" style={{ marginBottom: 8 }}>Wearing it for</div><div className="row wrap">{OCCASIONS.map((o) => <button key={o.id} className={`chip sm ${occ === o.id ? 'on' : ''}`} onClick={() => setOcc(o.id)}>{o.emoji} {o.label}</button>)}</div></div>
      <button className="btn primary block" disabled={!kind || !color || !pattern || busy} onClick={() => setStep('result')}>Show combos</button>
      <Sheet open={pickColor} onClose={() => setPickColor(false)} title="Pick the closest colour"><div className="swatches">{ALL_SWATCHES.map((c) => <Sw key={c.hex} s={c} sel={color?.hex === c.hex} onClick={() => { setColor(c); setPickColor(false); }} />)}</div></Sheet>
    </div>
  );

  if (!result || !kind || !color) return null;
  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="row" style={{ gap: 14 }}>
        <div className="thumb" style={{ width: 96, flex: 'none' }}>{img && <img src={img} alt="" style={{ objectFit: 'cover' }} />}</div>
        <div className="stack" style={{ gap: 4 }}>
          <div className="h3">{color.name} {KIND_NAMES[kind] ?? kind.replace('-', ' ')}</div>
          <div className="small dim">{PATTERNS.find((x) => x.id === pattern)?.label} · {OCCASIONS.find((o) => o.id === occ)?.label}</div>
          <button className="link" style={{ textAlign: 'left' }} onClick={() => setStep('confirm')}>Edit details</button>
        </div>
      </div>
      <div className={`card ${result.suitsYou.ok ? 'tint' : 'blush'} small`}>{result.suitsYou.ok ? '✓ ' : '⚠ '}{result.suitsYou.text}</div>

      <div><div className="section-head"><h3 className="h3">Colour combos</h3></div>
        <div className="stack" style={{ gap: 10 }}>{result.groups.map((g) => (
          <div key={g.title} className="card flat">
            <div className="row between"><b>{g.title}</b></div>
            <div className="small dim" style={{ margin: '4px 0 10px' }}>{g.why}</div>
            <div className="row wrap" style={{ gap: 12 }}>{g.colors.map((c) => (
              <div key={c.hex} className="swcard" style={{ width: 70 }}>
                <div style={{ display: 'flex' }}><span className="sw" style={{ background: color.hex }} /><span className="sw" style={{ background: c.hex, marginLeft: -10 }} /></div>{c.name}
              </div>))}</div>
          </div>))}</div>
      </div>

      <div><div className="section-head"><h3 className="h3">Pair it with</h3></div><div className="stack" style={{ gap: 8 }}>{result.pair.map((x, i) => <PieceRow key={i} p={x} onShop={() => setShop(x)} />)}</div></div>
      <div><div className="section-head"><h3 className="h3">Buy to get more looks</h3></div><div className="stack" style={{ gap: 8 }}>{result.buy.map((b, i) => <PieceRow key={i} p={{ ...b.piece, note: b.why }} onShop={() => setShop(b.piece)} />)}</div></div>
      <div className="card flat small dim stack" style={{ gap: 6 }}>{result.tips.map((t) => <div key={t}>• {t}</div>)}</div>

      <div className="grid2">
        <button className="btn primary" onClick={() => img && tryPiece(img, `${color.name} ${kind}`)}><Wand2 size={17} />Try it on me</button>
        <button className="btn ghost" onClick={() => setAsk(true)}><Sparkles size={17} />Ask AI</button>
      </div>
      <div className="grid2">
        <button className="btn soft" onClick={saveToWardrobe}><Plus size={16} />Save to wardrobe</button>
        <button className="btn soft" onClick={() => { setImg(null); setStep('upload'); }}><Camera size={16} />Another piece</button>
      </div>
      <ShopSheet piece={shop} onClose={() => setShop(null)} />
      <AskAiSheet open={ask} onClose={() => setAsk(false)} photo={img} title="Ask AI · this piece" prompt={questionPrompt(fp, `Here is a photo of my ${color.name} ${pattern} ${kind}. Give me 3 complete outfits with it for ${OCCASIONS.find((o) => o.id === occ)?.label}: exact colours of what to pair (bottom/top, layer, shoes, ${p.gender === 'woman' ? 'jewellery, bag' : 'watch, accessories'}), which patterns go with it, what I should buy, and whether this colour suits my skin tone.`, s.aiLang)} />
      <img src={photoFor(kind)} alt="" style={{ display: 'none' }} />
    </div>
  );
}
