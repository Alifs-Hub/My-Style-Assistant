import React, { useEffect, useMemo, useState } from 'react';
import { Camera, Copy, Download, ExternalLink, ImagePlus, Share2, Sparkles, Trash2, Upload, Wand2, X } from 'lucide-react';
import { paletteFor } from '../data/colors';
import { HAIRSTYLES } from '../data/hair';
import { copyImage, copyText, dataUrlToFile, isMobile, openProvider, PROVIDERS, shareToAi, tryOnPrompt } from '../lib/ai';
import { GeminiError, geminiTryOn } from '../lib/gemini';
import { full } from '../lib/profile';
import { loadPhoto, savePhoto, usePhoto, useStore } from '../lib/store';
import type { AiProvider, Look, Swatch } from '../lib/types';
import { shrink } from '../lib/vision';
import { LiveTryOn } from '../components/LiveTryOn';
import { hairPhoto } from '../components/Photo';
import { Compare, Sheet, Sw, usePhotoPicker, useToast } from '../components/ui';

export type TryTarget =
  | { type: 'hair'; name: string; id?: string }
  | { type: 'look'; look: Look }
  | { type: 'colour'; colour: Swatch }
  | { type: 'inspo'; image: string; what: InspoKind; note: string }
  | null;

type InspoKind = 'hairstyle' | 'outfit' | 'shoes' | 'jewellery' | 'anything';
const INSPO: { id: InspoKind; label: string }[] = [
  { id: 'hairstyle', label: 'Hairstyle' }, { id: 'outfit', label: 'Outfit / clothes' }, { id: 'shoes', label: 'Shoes' }, { id: 'jewellery', label: 'Jewellery / accessory' }, { id: 'anything', label: 'Whole look' },
];

function describe(t: Exclude<TryTarget, null>): string {
  if (t.type === 'hair') return `${t.name} hairstyle`;
  if (t.type === 'colour') return `${t.colour.name} outfit colour`;
  if (t.type === 'inspo') return t.note || `${INSPO.find((x) => x.id === t.what)!.label.toLowerCase()} from my picture`;
  return t.look.title;
}

export function buildPrompt(t: Exclude<TryTarget, null>, hairType?: string): string {
  if (t.type === 'hair') return tryOnPrompt('hair', t.name);
  if (t.type === 'colour') return tryOnPrompt('colour', t.colour.name);
  if (t.type === 'look') {
    const wear = t.look.pieces.filter((p) => p.slot !== 'acc').map((p) => p.label).join(', ');
    const acc = t.look.pieces.filter((p) => p.slot === 'acc').map((p) => p.label).join(', ');
    return tryOnPrompt('outfit', `${wear}${acc ? `, with ${acc}` : ''}. Hairstyle: ${t.look.hair.name}`);
  }
  const keep = 'Keep my face, identity, skin tone, body shape, pose and background exactly the same. Photorealistic, natural light, no filter.';
  const extra = t.note ? ` (${t.note})` : '';
  switch (t.what) {
    case 'hairstyle': return `Image 1 is me. Image 2 shows a hairstyle I like${extra}. Give me exactly that hairstyle — cut, length, volume and parting${hairType ? `, adapted naturally to my ${hairType} hair` : ''}. ${keep}`;
    case 'outfit': return `Image 1 is me. Image 2 shows clothes${extra}. Dress me in exactly those clothes — same garment, colour, pattern and fabric — fitted naturally to my body. ${keep}`;
    case 'shoes': return `Image 1 is me. Image 2 shows shoes${extra}. Put exactly those shoes on my feet. ${keep} Show a full-length view.`;
    case 'jewellery': return `Image 1 is me. Image 2 shows jewellery / an accessory${extra}. Put exactly that piece on me in its natural place. ${keep}`;
    default: return `Image 1 is me. Image 2 shows a look I like${extra}. Recreate that whole look on me — hair, outfit, accessories and shoes. ${keep}`;
  }
}

export function TryOn({ target, setTarget }: { target: TryTarget; setTarget: (t: TryTarget) => void }) {
  const s = useStore(); const toast = useToast();
  const p = s.profile!;
  const fp = full(p);
  const [mode, setMode] = useState<'photo' | 'live'>('photo');
  const profilePhoto = usePhoto(p.photo);
  const [me, setMe] = useState<string | null>(null);
  useEffect(() => { if (!me && profilePhoto) setMe(profilePhoto); }, [profilePhoto, me]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ before: string; after: string; label: string } | null>(null);
  const [handoff, setHandoff] = useState(false);
  const [inspoOpen, setInspoOpen] = useState(false);
  const mePicker = usePhotoPicker((d) => { setMe(d); setResult(null); });
  const resultPicker = usePhotoPicker((d) => { if (me) { const label = target ? describe(target) : 'My try-on'; setResult({ before: me, after: d, label }); saveResult(me, d, label); setHandoff(false); } });
  const pal = paletteFor(fp.skin, fp.undertone, fp.avoidColors);
  const needsFull = target && ((target.type === 'inspo' && ['outfit', 'shoes', 'anything'].includes(target.what)) || target.type === 'look');
  const quickHair = useMemo(() => HAIRSTYLES.filter((h) => h.gender === p.gender).slice(0, 12), [p.gender]);

  const saveResult = async (before: string, after: string, label: string) => {
    const [b, a] = await Promise.all([savePhoto(before), savePhoto(after)]);
    s.set({ tryons: [{ id: `t${Date.now().toString(36)}`, before: b, after: a, label, at: Date.now() }, ...s.tryons].slice(0, 40) });
  };
  const runInApp = async () => {
    if (!target || !me || !s.aiKey) return;
    setBusy(true); setResult(null);
    try {
      const r = await geminiTryOn(s.aiKey, me, buildPrompt(target, fp.hairType), target.type === 'inspo' ? target.image : null);
      const after = await shrink(r.image, 1280, 0.9);
      setResult({ before: me, after, label: describe(target) });
      saveResult(me, after, describe(target));
    } catch (e) { toast(e instanceof GeminiError ? e.message : 'Could not create it here — use the Gemini app.'); setHandoff(true); }
    setBusy(false);
  };

  return (
    <div className="screen">
      <div className="topbar"><div className="grow"><div className="eyebrow">See it on you</div><h1 className="h1">Try it on me</h1></div></div>
      <div className="grid2" style={{ marginBottom: 16 }}>
        <button className={`chip ${mode === 'photo' ? 'on' : ''}`} style={{ justifyContent: 'center' }} onClick={() => setMode('photo')}><Sparkles size={15} />AI photo</button>
        <button className={`chip ${mode === 'live' ? 'on' : ''}`} style={{ justifyContent: 'center' }} onClick={() => setMode('live')}><Camera size={15} />Live camera</button>
      </div>

      {mode === 'live' ? <LiveTryOn /> : (
        <div className="stack" style={{ gap: 16 }}>
          {mePicker.inputs}{resultPicker.inputs}
          <div className="card stack" style={{ gap: 12 }}>
            <div className="row between"><div className="h3">1 · What to try</div>{target && <button className="link" onClick={() => { setTarget(null); setResult(null); }}>Clear</button>}</div>
            {target && (
              <div className="row" style={{ gap: 12 }}>
                <div className="thumb" style={{ width: 64, flex: 'none' }}>
                  {target.type === 'inspo' ? <img src={target.image} alt="" style={{ objectFit: 'cover' }} /> : target.type === 'hair' && target.id ? <img src={hairPhoto(target.id)} alt="" style={{ objectFit: 'cover' }} /> : target.type === 'colour' ? <span className="sw lg" style={{ background: target.colour.hex }} /> : <Wand2 />}
                </div>
                <div className="grow"><b>{describe(target)}</b><div className="tiny mute">{target.type === 'look' ? target.look.pieces.filter((x) => x.slot !== 'acc').map((x) => x.label).join(' · ') : 'Ready to try'}</div></div>
              </div>
            )}
            <button className="btn primary block" onClick={() => setInspoOpen(true)}><Upload size={17} />Upload a style I like</button>
            <div className="tiny mute">A screenshot from Instagram or Pinterest, a shop photo, a celebrity look — hair, clothes, shoes or jewellery.</div>
            <div className="small" style={{ fontWeight: 700, marginTop: 4 }}>Or pick a hairstyle</div>
            <div className="hscroll">{quickHair.map((h) => (
              <button key={h.id} onClick={() => { setTarget({ type: 'hair', name: h.name, id: h.id }); setResult(null); }} style={{ width: 92 }}>
                <div className="thumb" style={{ aspectRatio: '4/5', outline: target?.type === 'hair' && target.id === h.id ? '2px solid var(--ink)' : 'none' }}><img src={hairPhoto(h.id)} alt="" style={{ objectFit: 'cover' }} loading="lazy" /></div>
                <div className="tiny" style={{ marginTop: 4, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div>
              </button>))}</div>
            <div className="small" style={{ fontWeight: 700 }}>Or an outfit colour</div>
            <div className="swatches">{pal.best.slice(0, 10).map((c) => <Sw key={c.hex} s={c} sel={target?.type === 'colour' && target.colour.hex === c.hex} onClick={() => { setTarget({ type: 'colour', colour: c }); setResult(null); }} />)}</div>
          </div>

          <div className="card stack" style={{ gap: 12 }}>
            <div className="h3">2 · Your photo</div>
            <div className="row" style={{ gap: 12 }}>
              <div style={{ width: 84, height: 112, borderRadius: 14, overflow: 'hidden', background: 'var(--surface2)', flex: 'none', display: 'grid', placeItems: 'center' }}>{me ? <img src={me} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Camera color="var(--mute)" />}</div>
              <div className="stack" style={{ gap: 8 }}>
                <div className="small dim">{needsFull ? 'For clothes and shoes, use a full-length photo, standing straight.' : 'A clear, front-facing photo works best.'}</div>
                <div className="row"><button className="btn sm ghost" onClick={mePicker.camera}><Camera size={15} />Camera</button><button className="btn sm ghost" onClick={mePicker.upload}><ImagePlus size={15} />Gallery</button></div>
              </div>
            </div>
          </div>

          <div className="card stack" style={{ gap: 10, background: 'linear-gradient(135deg,#eaf3ff,#f3ecff)' }}>
            <div className="row"><GeminiMark /><div className="grow"><div className="h3">3 · Create with Gemini · Nano Banana</div><div className="tiny dim">Google's photo-editing AI. Free in the Gemini app.</div></div></div>
            <button className="btn primary block" disabled={!target || !me} onClick={() => setHandoff(true)}><Wand2 size={18} />Open in Gemini app</button>
            {s.aiKey && <button className="btn ghost block" disabled={!target || !me || busy} onClick={runInApp}>{busy ? <><span className="spinner" />Creating… (20–60 s)</> : <><Sparkles size={17} />Create right here (my Google key)</>}</button>}
            {!s.aiKey && <div className="tiny dim">Want results inside this app? Add a free Google key in Me → AI setup.</div>}
          </div>
          {busy && <div className="skeleton" style={{ aspectRatio: '3/4' }} />}
          {result && (
            <div className="stack">
              <Compare before={result.before} after={result.after} />
              <div className="grid2">
                <button className="btn ghost" onClick={() => downloadImg(result.after)}><Download size={16} />Save</button>
                <button className="btn ghost" onClick={async () => { const r = await shareToAi('My new look — made with My Style Assistant', result.after); if (r === 'unsupported') downloadImg(result.after); }}><Share2 size={16} />Share</button>
              </div>
            </div>
          )}
          {s.tryons.length > 0 && <Gallery />}
        </div>
      )}
      <InspoSheet open={inspoOpen} onClose={() => setInspoOpen(false)} onPick={(img, what, note) => { setTarget({ type: 'inspo', image: img, what, note }); setResult(null); setInspoOpen(false); }} />
      <GeminiHandoff open={handoff} onClose={() => setHandoff(false)} me={me} target={target} hairType={fp.hairType} onAddResult={resultPicker.upload} />
    </div>
  );
}

export function GeminiMark({ size = 30 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden><defs><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4285F4" /><stop offset=".55" stopColor="#9B72CB" /><stop offset="1" stopColor="#D96570" /></linearGradient></defs><path d="M16 2c.9 7.4 6.6 13.1 14 14-7.4.9-13.1 6.6-14 14-.9-7.4-6.6-13.1-14-14 7.4-.9 13.1-6.6 14-14z" fill="url(#gm)" /></svg>;
}

function downloadImg(dataUrl: string) {
  const a = document.createElement('a'); a.href = dataUrl; a.download = `my-style-${Date.now()}.jpg`;
  document.body.appendChild(a); a.click(); a.remove();
}

function InspoSheet({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (img: string, what: InspoKind, note: string) => void }) {
  const [img, setImg] = useState<string | null>(null);
  const [what, setWhat] = useState<InspoKind>('hairstyle');
  const [note, setNote] = useState('');
  const picker = usePhotoPicker((d) => setImg(d));
  return (
    <Sheet open={open} onClose={onClose} title="A style you like">
      {picker.inputs}
      <div className="stack" style={{ gap: 14 }}>
        <button onClick={picker.upload} style={{ width: '100%', aspectRatio: '4/3', borderRadius: 22, border: '1.5px dashed var(--mute)', overflow: 'hidden', display: 'grid', placeItems: 'center', background: '#fff' }}>
          {img ? <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <div className="stack" style={{ alignItems: 'center', gap: 6 }}><ImagePlus size={36} color="var(--accent)" /><b>Choose a picture</b><span className="tiny mute">Screenshot, Pinterest save, shop photo…</span></div>}
        </button>
        <div className="small" style={{ fontWeight: 700 }}>What do you want to try from it?</div>
        <div className="row wrap">{INSPO.map((x) => <button key={x.id} className={`chip sm ${what === x.id ? 'on' : ''}`} onClick={() => setWhat(x.id)}>{x.label}</button>)}</div>
        <input className="input" placeholder="Anything specific? e.g. “only the blouse”, “in maroon”" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn primary block" disabled={!img} onClick={() => img && onPick(img, what, note.trim())}>Use this style</button>
      </div>
    </Sheet>
  );
}

/** Gemini app (Nano Banana) — or any other AI app that edits photos. */
function GeminiHandoff({ open, onClose, me, target, hairType, onAddResult }: { open: boolean; onClose: () => void; me: string | null; target: TryTarget; hairType: string; onAddResult: () => void }) {
  const toast = useToast();
  const [other, setOther] = useState<AiProvider>('gemini');
  if (!target || !me) return null;
  const prompt = buildPrompt(target, hairType);
  const imgs = target.type === 'inspo' ? [me, target.image] : [me];
  const prov = PROVIDERS.find((x) => x.id === other)!;
  const share = async () => {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    const files = imgs.map((d, i) => dataUrlToFile(d, i === 0 ? 'me.jpg' : 'style.jpg'));
    await copyText(prompt);
    if (nav.share && nav.canShare?.({ files })) { try { await nav.share({ files, text: prompt }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    toast('Instructions copied. Attach your photo in the app and paste.');
    openProvider(other, prompt);
  };
  return (
    <Sheet open={open} onClose={onClose} title={other === 'gemini' ? 'Gemini · Nano Banana' : prov.name}>
      <div className="stack" style={{ gap: 12 }}>
        <div className="card flat small stack" style={{ gap: 8 }}>
          <div><b>1.</b> {isMobile() ? <>Tap <b>Share to {prov.name}</b> — your photo{imgs.length > 1 ? 's' : ''} and the instructions go in together. (If {prov.name} isn't in the share list, use the steps below.)</> : <>Copy your photo{imgs.length > 1 ? 's' : ''} and the instructions into {prov.name}.</>}</div>
          <div><b>2.</b> Send. {other === 'gemini' ? 'Nano Banana' : prov.name} redraws your photo with the new style.</div>
          <div><b>3.</b> Save the picture, come back and tap <b>Add result</b> to compare before / after.</div>
        </div>
        {isMobile() && <button className="btn primary block" onClick={share}><Share2 size={17} />Share to {prov.name}</button>}
        <div className="grid2">
          <button className="btn ghost" onClick={async () => toast((await copyImage(me)) ? 'Your photo copied — paste it in the chat' : 'This browser cannot copy photos — save it and attach instead')}><Copy size={15} />Copy my photo</button>
          {target.type === 'inspo' && <button className="btn ghost" onClick={async () => toast((await copyImage(target.image)) ? 'Style photo copied' : 'Could not copy')}><Copy size={15} />Copy style photo</button>}
          <button className="btn ghost" onClick={async () => toast((await copyText(prompt)) ? 'Instructions copied' : 'Could not copy')}><Copy size={15} />Copy instructions</button>
          <button className={`btn ${isMobile() ? 'ghost' : 'primary'}`} onClick={async () => { await copyText(prompt); openProvider(other, prompt); }}><ExternalLink size={15} />Open {prov.name}</button>
        </div>
        <button className="btn soft block" onClick={onAddResult}><ImagePlus size={17} />Add result</button>
        <div className="small" style={{ fontWeight: 700, marginTop: 4 }}>Prefer another app?</div>
        <div className="row wrap">{PROVIDERS.filter((x) => x.images && x.id !== 'other').map((x) => <button key={x.id} className={`chip sm ${other === x.id ? 'on' : ''}`} onClick={() => setOther(x.id)}>{x.id === 'gemini' ? 'Gemini (Nano Banana)' : x.name}</button>)}</div>
        <details className="tiny mute"><summary>Instructions we send</summary><p style={{ whiteSpace: 'pre-wrap' }}>{prompt}</p></details>
      </div>
    </Sheet>
  );
}

function Gallery() {
  const s = useStore();
  const [open, setOpen] = useState<null | { before: string; after: string; id: string; label: string }>(null);
  return (
    <div className="section">
      <div className="section-head"><h3 className="h3">My try-ons</h3><span className="tiny mute">{s.tryons.length}</span></div>
      <div className="grid3">{s.tryons.map((x) => <GalleryThumb key={x.id} r={x} onOpen={async () => setOpen({ id: x.id, label: x.label, before: (await loadPhoto(x.before)) ?? '', after: (await loadPhoto(x.after)) ?? '' })} />)}</div>
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.label.slice(0, 40)}>
        {open && <div className="stack"><Compare before={open.before} after={open.after} /><div className="grid2"><button className="btn ghost" onClick={() => downloadImg(open.after)}><Download size={16} />Save</button><button className="btn ghost" onClick={() => { s.set({ tryons: s.tryons.filter((y) => y.id !== open.id) }); setOpen(null); }}><Trash2 size={16} />Delete</button></div></div>}
      </Sheet>
      <X size={0} />
    </div>
  );
}
function GalleryThumb({ r, onOpen }: { r: { after: string; label: string }; onOpen: () => void }) {
  const src = usePhoto(r.after);
  return <button onClick={onOpen} style={{ aspectRatio: '3/4', borderRadius: 14, overflow: 'hidden', background: 'var(--surface2)' }}>{src && <img src={src} alt={r.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</button>;
}
