import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Download, ImagePlus, Share2, Sparkles, Trash2, Upload, Wand2, X } from 'lucide-react';
import { ALL_SWATCHES, C, paletteFor } from '../data/colors';
import { HAIRSTYLES } from '../data/hair';
import { copyImage, copyText, isMobile, openProvider, providerById, PROVIDERS, shareToAi, tryOnPrompt, dataUrlToFile } from '../lib/ai';
import { GeminiError, geminiText, geminiTryOn } from '../lib/gemini';
import { loadPhoto, savePhoto, usePhoto, useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import type { Look, Swatch } from '../lib/types';
import { LiveTryOn } from '../components/LiveTryOn';
import { Compare, Md, Sheet, Sw, usePhotoPicker, useToast } from '../components/ui';
import { shrink } from '../lib/vision';

export type TryTarget =
  | { type: 'hair'; name: string }
  | { type: 'look'; look: Look }
  | { type: 'colour'; colour: Swatch }
  | { type: 'inspo'; image: string; what: InspoKind; note: string }
  | null;

type InspoKind = 'hairstyle' | 'outfit' | 'shoes' | 'jewellery' | 'anything';
const INSPO: { id: InspoKind; label: string }[] = [
  { id: 'hairstyle', label: '💇 Hairstyle' }, { id: 'outfit', label: '👗 Outfit / clothes' }, { id: 'shoes', label: '👟 Shoes' }, { id: 'jewellery', label: '💍 Jewellery / accessory' }, { id: 'anything', label: '✨ Whole look' },
];

function describe(t: Exclude<TryTarget, null>): string {
  if (t.type === 'hair') return t.name;
  if (t.type === 'colour') return `${t.colour.name} clothes`;
  if (t.type === 'inspo') return INSPO.find((x) => x.id === t.what)!.label.slice(3).toLowerCase() + ' from my picture';
  return t.look.pieces.filter((p) => p.slot !== 'acc').map((p) => p.label).join(', ');
}

function buildPrompt(t: Exclude<TryTarget, null>, profileHair?: string): string {
  if (t.type === 'hair') return tryOnPrompt('hair', t.name);
  if (t.type === 'colour') return tryOnPrompt('colour', t.colour.name);
  if (t.type === 'look') {
    const acc = t.look.pieces.filter((p) => p.slot === 'acc').map((p) => p.label).join(', ');
    return tryOnPrompt('outfit', `${describe(t)}${acc ? `, with ${acc}` : ''}. Hairstyle: ${t.look.hair.name}`);
  }
  const keep = 'Keep my face, identity, skin tone, body shape and background exactly the same. Photorealistic, natural lighting.';
  const extra = t.note ? ` ${t.note}.` : '';
  switch (t.what) {
    case 'hairstyle': return `The first image is me. The second image shows a hairstyle I like. Give me exactly that hairstyle (cut, length, volume, parting${profileHair ? `, adapted naturally to my ${profileHair} hair` : ''}).${extra} ${keep}`;
    case 'outfit': return `The first image is me. The second image shows clothes I like. Dress me in exactly those clothes — same garment, colour, pattern, fabric and fit — draped naturally on my body.${extra} ${keep}`;
    case 'shoes': return `The first image is me. The second image shows shoes I like. Put exactly those shoes on my feet, matching colour and style.${extra} ${keep} If my feet are not visible, show a natural full-length view.`;
    case 'jewellery': return `The first image is me. The second image shows jewellery / an accessory I like. Put exactly that piece on me in the natural place (ears, neck, wrist or face).${extra} ${keep}`;
    default: return `The first image is me. The second image shows a look I like. Recreate that whole look on me — hairstyle, outfit, accessories and shoes.${extra} ${keep}`;
  }
}

export function TryOn({ target, setTarget }: { target: TryTarget; setTarget: (t: TryTarget) => void }) {
  const s = useStore(); const t = useT(); const toast = useToast();
  const p = s.profile!;
  const [mode, setMode] = useState<'photo' | 'live'>('photo');
  const profilePhoto = usePhoto(p.photo);
  const [me, setMe] = useState<string | null>(null);
  useEffect(() => { if (!me && profilePhoto) setMe(profilePhoto); }, [profilePhoto, me]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ before: string; after: string; label: string } | null>(null);
  const [handoff, setHandoff] = useState(false);
  const [inspoOpen, setInspoOpen] = useState(false);
  const [aroundIt, setAroundIt] = useState<string | null>(null);
  const mePicker = usePhotoPicker((d) => { setMe(d); setResult(null); });
  const resultPicker = usePhotoPicker((d) => { if (me) { setResult({ before: me, after: d, label: target ? describe(target) : 'My try-on' }); saveResult(me, d, target ? describe(target) : 'My try-on'); setHandoff(false); } });
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const needsFull = target && ((target.type === 'inspo' && (target.what === 'outfit' || target.what === 'shoes' || target.what === 'anything')) || target.type === 'look');

  const saveResult = async (before: string, after: string, label: string) => {
    const [b, a] = await Promise.all([savePhoto(before), savePhoto(after)]);
    s.set({ tryons: [{ id: `t${Date.now().toString(36)}`, before: b, after: a, label, at: Date.now() }, ...s.tryons].slice(0, 40) });
  };

  const run = async () => {
    if (!target || !me) return;
    if (!s.aiKey) { setHandoff(true); return; }
    setBusy(true); setResult(null);
    try {
      const prompt = buildPrompt(target, p.hairType);
      const r = await geminiTryOn(s.aiKey, me, prompt, target.type === 'inspo' ? target.image : null);
      const after = await shrink(r.image, 1280, 0.9);
      setResult({ before: me, after, label: describe(target) });
      saveResult(me, after, describe(target));
    } catch (e) {
      toast(e instanceof GeminiError ? e.message : 'Try-on failed. Use your AI app instead.');
      setHandoff(true);
    }
    setBusy(false);
  };

  const quickHair = useMemo(() => HAIRSTYLES.filter((h) => h.gender === p.gender).slice(0, 10), [p.gender]);

  return (
    <div className="screen">
      <div className="topbar"><div className="grow"><div className="eyebrow">See it on you</div><h1 className="display">{t('tryOnMe')}</h1></div></div>
      <div className="grid2" style={{ marginBottom: 14 }}>
        <button className={`chip ${mode === 'photo' ? 'on' : ''}`} style={{ justifyContent: 'center' }} onClick={() => setMode('photo')}><Sparkles size={15} />{t('photoTryOn')}</button>
        <button className={`chip ${mode === 'live' ? 'on' : ''}`} style={{ justifyContent: 'center' }} onClick={() => setMode('live')}><Camera size={15} />{t('liveCamera')}</button>
      </div>

      {mode === 'live' ? <LiveTryOn /> : (
        <div className="stack" style={{ gap: 16 }}>
          {mePicker.inputs}{resultPicker.inputs}

          {/* 1 — what to try */}
          <div className="card stack" style={{ gap: 12 }}>
            <div className="row between"><div className="eyebrow">1 · What to try</div>{target && <button className="tiny mute" onClick={() => { setTarget(null); setResult(null); }}>Clear</button>}</div>
            {target ? (
              <div className="row" style={{ gap: 12 }}>
                {target.type === 'inspo' ? <img src={target.image} alt="" style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover' }} />
                  : target.type === 'colour' ? <Sw s={target.colour} size="lg" /> : <div className="iconbtn" style={{ width: 56, height: 56 }}><Wand2 color="var(--gold)" /></div>}
                <div className="grow"><div style={{ fontWeight: 700 }}>{target.type === 'look' ? target.look.title : target.type === 'hair' ? target.name : target.type === 'colour' ? target.colour.name : INSPO.find((x) => x.id === target.what)!.label}</div><div className="tiny mute" style={{ maxHeight: 34, overflow: 'hidden' }}>{describe(target)}</div></div>
              </div>
            ) : <div className="small dim">Pick a hairstyle or colour below, tap “Try it on me” on any look — or upload a picture of something you like.</div>}
            <button className="btn primary block" onClick={() => setInspoOpen(true)}><Upload size={17} />Upload a style I like</button>
            <div className="tiny mute">Screenshot from Instagram/Pinterest, a shop photo, a celebrity look — hair, clothes, shoes or jewellery.</div>
            <div className="eyebrow" style={{ marginTop: 4 }}>Quick picks · hair</div>
            <div className="hscroll">{quickHair.map((h) => <button key={h.id} className={`chip sm ${target?.type === 'hair' && target.name === h.name ? 'on' : ''}`} onClick={() => { setTarget({ type: 'hair', name: h.name }); setResult(null); }}>{h.name}</button>)}</div>
            <div className="eyebrow">Quick picks · outfit colour</div>
            <div className="swatches">{pal.best.slice(0, 10).map((c) => <Sw key={c.hex} s={c} sel={target?.type === 'colour' && target.colour.hex === c.hex} onClick={() => { setTarget({ type: 'colour', colour: c }); setResult(null); }} />)}</div>
          </div>

          {/* 2 — your photo */}
          <div className="card stack" style={{ gap: 12 }}>
            <div className="eyebrow">2 · {t('yourPhoto')}</div>
            <div className="row" style={{ gap: 12 }}>
              <div style={{ width: 84, height: 112, borderRadius: 16, overflow: 'hidden', background: 'var(--card2)', flex: 'none', display: 'grid', placeItems: 'center' }}>{me ? <img src={me} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Camera color="var(--mute)" />}</div>
              <div className="grow stack" style={{ gap: 8 }}>
                <div className="small dim">{needsFull ? 'For clothes and shoes use a full-length photo (head to toe), standing straight.' : 'A clear, front-facing photo works best.'}</div>
                <div className="grid2"><button className="btn sm ghost" onClick={mePicker.camera}><Camera size={15} />Camera</button><button className="btn sm ghost" onClick={mePicker.upload}><ImagePlus size={15} />Gallery</button></div>
              </div>
            </div>
          </div>

          {/* 3 — go */}
          <button className="btn primary block" style={{ height: 58, fontSize: 17 }} disabled={!target || !me || busy} onClick={run}>
            {busy ? <><span className="spinner" />Creating your look… (20–60 s)</> : <><Wand2 size={19} />{t('tryOnMe')}</>}
          </button>
          {!s.aiKey && <div className="tiny mute" style={{ textAlign: 'center', marginTop: -8 }}>Uses your ChatGPT / Gemini app (free). Add a free Google key in Me → AI setup to see results right here.</div>}
          {busy && <div className="skeleton" style={{ aspectRatio: '3/4' }} />}

          {result && (
            <div className="stack">
              <Compare before={result.before} after={result.after} />
              <div className="grid2">
                <button className="btn ghost" onClick={() => downloadImg(result.after)}><Download size={16} />Save</button>
                <button className="btn ghost" onClick={async () => { const r = await shareToAi('My new look ✨ — made with My Style Assistant', result.after); if (r === 'unsupported') downloadImg(result.after); }}><Share2 size={16} />Share</button>
              </div>
            </div>
          )}

          {target?.type === 'inspo' && (
            <button className="btn outline block" onClick={() => setAroundIt(target.image)}><Sparkles size={16} />Style a complete look around this</button>
          )}

          {s.tryons.length > 0 && <Gallery />}
        </div>
      )}

      <InspoSheet open={inspoOpen} onClose={() => setInspoOpen(false)} onPick={(img, what, note) => { setTarget({ type: 'inspo', image: img, what, note }); setResult(null); setInspoOpen(false); }} />
      <HandoffSheet open={handoff} onClose={() => setHandoff(false)} me={me} target={target} hairType={p.hairType} onAddResult={resultPicker.upload} />
      <AroundSheet image={aroundIt} onClose={() => setAroundIt(null)} what={target?.type === 'inspo' ? target.what : 'anything'} />
    </div>
  );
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
        <button onClick={picker.upload} style={{ width: '100%', aspectRatio: '4/3', borderRadius: 22, border: '1.5px dashed var(--gold)', overflow: 'hidden', display: 'grid', placeItems: 'center', background: 'var(--card)' }}>
          {img ? <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <div className="stack" style={{ alignItems: 'center', gap: 6 }}><ImagePlus size={36} color="var(--gold)" /><b>Choose a picture</b><span className="tiny mute">Screenshot, Pinterest save, shop photo…</span></div>}
        </button>
        <div className="grid2"><button className="btn ghost sm" onClick={picker.upload}><ImagePlus size={15} />Gallery</button><button className="btn ghost sm" onClick={async () => {
          try {
            const items = await (navigator.clipboard as Clipboard & { read?: () => Promise<ClipboardItems> }).read?.();
            for (const it of items ?? []) { const type = it.types.find((x) => x.startsWith('image/')); if (type) { setImg(await shrink(await it.getType(type))); return; } }
          } catch { /* not allowed */ }
          picker.upload();
        }}>📋 Paste image</button></div>
        <div className="eyebrow">What do you want to try from it?</div>
        <div className="row wrap">{INSPO.map((x) => <button key={x.id} className={`chip sm ${what === x.id ? 'on' : ''}`} onClick={() => setWhat(x.id)}>{x.label}</button>)}</div>
        <input className="input" placeholder="Anything specific? e.g. “only the blouse”, “in maroon”" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn primary block" disabled={!img} onClick={() => img && onPick(img, what, note.trim())}>Use this style</button>
      </div>
    </Sheet>
  );
}

/** No Google key: send both photos + instructions to ChatGPT / Gemini (their apps edit photos for free). */
function HandoffSheet({ open, onClose, me, target, hairType, onAddResult }: { open: boolean; onClose: () => void; me: string | null; target: TryTarget; hairType: string; onAddResult: () => void }) {
  const s = useStore(); const toast = useToast();
  if (!target || !me) return null;
  const prompt = buildPrompt(target, hairType);
  const prov = providerById(s.aiProvider);
  const imgs = target.type === 'inspo' ? [me, target.image] : [me];
  const share = async () => {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    const files = imgs.map((d, i) => dataUrlToFile(d, i === 0 ? 'me.jpg' : 'style.jpg'));
    await copyText(prompt);
    if (nav.share && nav.canShare?.({ files })) {
      try { await nav.share({ files, text: prompt }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    toast('Instructions copied. Save the photos and attach them in your AI app.');
  };
  const imageProviders = PROVIDERS.filter((x) => x.images && x.id !== 'other').slice(0, 5);
  return (
    <Sheet open={open} onClose={onClose} title="Try it with your AI app">
      <div className="stack" style={{ gap: 12 }}>
        <p className="small dim" style={{ margin: 0 }}>ChatGPT and Gemini can redraw your photo with the new style — free on their apps. We prepare everything:</p>
        <div className="hscroll">{imageProviders.map((x) => <button key={x.id} className={`chip sm ${s.aiProvider === x.id ? 'on' : ''}`} onClick={() => s.set({ aiProvider: x.id })}><span style={{ width: 9, height: 9, borderRadius: 3, background: x.color }} />{x.name}</button>)}</div>
        <div className="card flat small stack" style={{ gap: 8 }}>
          <div><b className="goldtext">1.</b> {isMobile() ? <>Tap <b>Share</b> and choose <b>{prov.name}</b> — your photo{imgs.length > 1 ? 's' : ''} and the instructions go in together.</> : <>Copy the photo{imgs.length > 1 ? 's' : ''} and instructions into {prov.name}.</>}</div>
          <div><b className="goldtext">2.</b> Send it. When the new picture appears, save it to your phone.</div>
          <div><b className="goldtext">3.</b> Come back and tap <b>Add result</b> to see before / after.</div>
        </div>
        {isMobile() ? <button className="btn primary block" onClick={share}><Share2 size={17} />Share to {prov.name}</button> : (
          <div className="grid2">
            <button className="btn primary" onClick={async () => toast((await copyImage(me)) ? 'Your photo copied — paste it in the chat' : 'Could not copy photo')}>Copy my photo</button>
            {target.type === 'inspo' && <button className="btn ghost" onClick={async () => toast((await copyImage(target.image)) ? 'Style photo copied' : 'Could not copy')}>Copy style photo</button>}
            <button className="btn ghost" onClick={async () => toast((await copyText(prompt)) ? 'Instructions copied' : 'Could not copy')}>Copy instructions</button>
            <button className="btn ghost" onClick={() => openProvider(prov.id, prompt, s.aiLinks[prov.id])}>Open {prov.name}</button>
          </div>
        )}
        {isMobile() && <button className="btn ghost block" onClick={() => openProvider(prov.id, prompt, s.aiLinks[prov.id])}>Or open {prov.name} (instructions pre-filled)</button>}
        <button className="btn outline block" onClick={onAddResult}><ImagePlus size={17} />Add result</button>
        <details className="tiny mute"><summary>Instructions we send</summary><p style={{ whiteSpace: 'pre-wrap' }}>{prompt}</p></details>
      </div>
    </Sheet>
  );
}

/** Build a full look around an uploaded piece (AI if key, otherwise via the person's AI app). */
function AroundSheet({ image, onClose, what }: { image: string | null; onClose: () => void; what: InspoKind }) {
  const s = useStore(); const toast = useToast();
  const [ans, setAns] = useState(''); const [busy, setBusy] = useState(false);
  const p = s.profile;
  if (!image || !p) return null;
  const prompt = `You are my personal stylist for India. About me: ${p.gender}, ${p.age}, ${p.skin} skin with ${p.undertone} undertone, ${p.face} face, ${p.bodyType} body, likes ${p.styles.join(', ')}. The picture shows a ${what} I like. Build a complete look around it for me: HAIR, OUTFIT, ${p.gender === 'woman' ? 'JEWELLERY (earrings, bangles, necklace), BAG' : 'ACCESSORIES (watch, kada, chain, belt)'}, SHOES (type + colour), and 3 SHOP search terms for Myntra/Amazon India. Say honestly if the colour suits my skin tone and what shade would suit me better.${s.aiLang !== 'English' ? ` Answer in ${s.aiLang}.` : ''}`;
  const go = async () => {
    if (!s.aiKey) { const r = await shareToAi(prompt, image); if (r === 'unsupported') { await copyText(prompt); openProvider(s.aiProvider, prompt); } return; }
    setBusy(true);
    try { setAns(await geminiText(s.aiKey, prompt, image)); } catch (e) { toast(e instanceof GeminiError ? e.message : 'No answer'); }
    setBusy(false);
  };
  return (
    <Sheet open onClose={() => { setAns(''); onClose(); }} title="Style around it">
      <div className="stack">
        <img src={image} alt="" style={{ maxHeight: 220, objectFit: 'contain', borderRadius: 18, margin: '0 auto' }} />
        <button className="btn primary block" onClick={go} disabled={busy}>{busy ? <span className="spinner" /> : <Sparkles size={17} />}{s.aiKey ? 'Build my look' : `Ask ${providerById(s.aiProvider).name}`}</button>
        {ans && <div className="card flat small"><Md text={ans} /></div>}
      </div>
    </Sheet>
  );
}

function Gallery() {
  const s = useStore();
  const [open, setOpen] = useState<null | { before: string; after: string; id: string; label: string }>(null);
  return (
    <div className="section">
      <div className="section-head"><h2 className="display">My try-ons</h2><span className="tiny mute">{s.tryons.length}</span></div>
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
  return <button onClick={onOpen} style={{ aspectRatio: '3/4', borderRadius: 14, overflow: 'hidden', background: 'var(--card2)' }}>{src && <img src={src} alt={r.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</button>;
}

