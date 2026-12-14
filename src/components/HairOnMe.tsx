import React, { useState } from 'react';
import { Download, ExternalLink, ImagePlus, ScanFace, Sparkles } from 'lucide-react';
import type { Hairstyle } from '../data/hair';
import { copyText, dataUrlToFile, isMobile, openProvider, tryOnPrompt } from '../lib/ai';
import { GeminiError, geminiTryOn } from '../lib/gemini';
import { full } from '../lib/profile';
import { savePhoto, usePhoto, useStore, type HairOnMe } from '../lib/store';
import { shrink } from '../lib/vision';
import { Sheet, usePhotoPicker, useToast } from './ui';

/** One picture with all top styles on the user's face — the free route, made in the Gemini app. */
export function gridPrompt(styles: Hairstyle[], hairType: string): string {
  const list = styles.map((h, i) => `${i + 1}. ${h.name} — ${h.desc}`).join('\n');
  return `The photo is me. Make ONE new picture: a grid of ${styles.length} portraits of me (${styles.length > 4 ? '3 across, 2 down' : '2 across, 2 down'}), each tile head-and-shoulders on a plain light background.
In every tile keep my face, identity, skin tone, expression and features exactly the same — only the hairstyle changes. Make the hair look real for my ${hairType} hair texture.
Hairstyles, in this order (left to right, top to bottom):
${list}
Write the hairstyle name in small text at the bottom of each tile. Photorealistic, natural light, no filter, no cartoon.`;
}

export function useHairOnMe() {
  const s = useStore();
  const p = s.profile!;
  const data: HairOnMe | null = s.hairOnMe && s.hairOnMe.photo === p.photo ? s.hairOnMe : null;
  return data;
}

/** The "On my face" panel above the hairstyle grid. */
export function HairOnMePanel({ styles, go }: { styles: Hairstyle[]; go: (s: string) => void }) {
  const s = useStore(); const toast = useToast();
  const p = s.profile!;
  const fp = full(p);
  const me = usePhoto(p.photo);
  const data = useHairOnMe();
  const [busy, setBusy] = useState<string | null>(null);
  const [steps, setSteps] = useState(false);
  const top = styles.slice(0, 6);
  const gridSrc = usePhoto(data?.grid);
  const base = (): HairOnMe => data ?? { photo: p.photo!, looks: {}, grid: null, gridIds: [] };
  const picker = usePhotoPicker(async (d) => {
    const ref = await savePhoto(await shrink(d, 1600, 0.9));
    s.set({ hairOnMe: { ...base(), grid: ref, gridIds: top.map((h) => h.id) } });
    setSteps(false); toast('Added — here you are in every style');
  });

  if (!p.photo) {
    return (
      <button className="card tint row" style={{ width: '100%', textAlign: 'left', marginBottom: 14 }} onClick={() => go('face')}>
        <ScanFace size={26} color="var(--accent-ink)" /><div className="grow"><b>See these styles on your own face</b><div className="small dim">Add your photo — we show every recommended style on you.</div></div>
      </button>
    );
  }

  const makeHere = async () => {
    if (!s.aiKey || !me) return;
    let cur = base();
    for (const h of top) {
      if (cur.looks[h.id]) continue;
      setBusy(h.id);
      try {
        const r = await geminiTryOn(s.aiKey, me, tryOnPrompt('hair', `${h.name} (${h.desc})`, fp));
        const ref = await savePhoto(await shrink(r.image, 900, 0.88));
        cur = { ...cur, looks: { ...cur.looks, [h.id]: ref } };
        s.set({ hairOnMe: cur });
      } catch (e) {
        const msg = e instanceof GeminiError ? e.message : 'Google AI did not answer.';
        if (/free Google keys|quota|limit/i.test(msg)) { s.set({ aiImages: false }); setSteps(true); }
        toast(msg); break;
      }
    }
    setBusy(null);
  };
  const prompt = gridPrompt(top, fp.hairType);
  const savePhotoStep = async () => {
    if (!me) return;
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    const f = dataUrlToFile(me, 'me.jpg');
    if (nav.share && nav.canShare?.({ files: [f] })) { try { await nav.share({ files: [f] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = me; a.download = 'me.jpg'; document.body.appendChild(a); a.click(); a.remove();
  };
  const canHere = !!s.aiKey && s.aiImages !== false;
  const doneCount = top.filter((h) => data?.looks[h.id]).length;

  return (
    <div className="card onme stack" style={{ gap: 12, marginBottom: 16 }}>
      {picker.inputs}
      <div className="row" style={{ gap: 12 }}>
        <div style={{ width: 54, height: 66, borderRadius: 12, overflow: 'hidden', flex: 'none', background: 'var(--surface2)' }}>{me && <img src={me} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
        <div className="grow"><b>Your top {top.length} styles — on your face</b><div className="tiny dim">See which one really suits you before you cut.</div></div>
      </div>
      {gridSrc && <img src={gridSrc} alt="You in your top hairstyles" style={{ width: '100%', borderRadius: 16, display: 'block' }} />}
      {gridSrc && data && <div className="tiny dim">{data.gridIds.map((id, i) => `${i + 1}. ${styles.find((h) => h.id === id)?.name ?? ''}`).join('  ·  ')}</div>}
      {canHere && (
        <button className="btn primary block" disabled={!!busy || doneCount === top.length} onClick={makeHere}>
          {busy ? <><span className="spinner" />Making {styles.find((h) => h.id === busy)?.name}… ({doneCount + 1}/{top.length})</> : doneCount === top.length ? 'All styles are on your face below' : <><Sparkles size={17} />{doneCount ? 'Make the rest' : `Show all ${top.length} on my face`}</>}
        </button>
      )}
      <button className={`btn ${canHere ? 'ghost' : 'primary'} block`} onClick={() => setSteps(true)}>{gridSrc ? 'Make a new one in Gemini' : canHere ? 'Or make them free in the Gemini app' : <><Sparkles size={17} />Show all {top.length} on my face (free, Gemini app)</>}</button>

      <Sheet open={steps} onClose={() => setSteps(false)} title="All styles on your face">
        <div className="stack" style={{ gap: 12 }}>
          <div className="small dim">Gemini's Nano Banana makes one picture of you in all {top.length} styles. It's free in the Gemini app.</div>
          <div className="stepcard"><div className="stepnum">1</div><div className="grow stack" style={{ gap: 8 }}><b>Save your photo</b>{isMobile() && <div className="tiny dim">Then choose “Save Image”.</div>}<button className="btn primary block" onClick={savePhotoStep}><Download size={17} />Save my photo</button></div></div>
          <div className="stepcard"><div className="stepnum">2</div><div className="grow stack" style={{ gap: 8 }}><b>Copy the instructions & open Gemini</b><button className="btn primary block" onClick={async () => { await copyText(prompt); toast('Instructions copied'); openProvider('gemini', prompt); }}><ExternalLink size={17} />Copy & open Gemini</button></div></div>
          <div className="stepcard"><div className="stepnum">3</div><div className="grow small dim">In Gemini: tap <b>+</b> → <b>Photos</b> → pick your photo, long-press the message box → <b>Paste</b> → send. Save the picture it makes.</div></div>
          <div className="stepcard"><div className="stepnum">4</div><div className="grow stack" style={{ gap: 8 }}><b>Add it here</b><button className="btn soft block" onClick={picker.upload}><ImagePlus size={17} />Add the picture Gemini made</button></div></div>
          <details className="tiny mute"><summary>Instructions we send</summary><p style={{ whiteSpace: 'pre-wrap' }}>{prompt}</p></details>
        </div>
      </Sheet>
    </div>
  );
}

/** The hairstyle card image: the user's own version when it exists. */
export function HairOnMeImg({ id, fallback, alt }: { id: string; fallback: string; alt: string }) {
  const data = useHairOnMe();
  const mine = usePhoto(data?.looks[id]);
  return <>{mine ? <img src={mine} alt={`You with ${alt}`} /> : <img src={fallback} alt={alt} loading="lazy" />}{mine && <span className="pill accent tl">You</span>}</>;
}
