import React, { useEffect, useState } from 'react';
import { Camera, ChevronLeft, ImagePlus, RefreshCcw, Scissors, Shirt, Sparkles } from 'lucide-react';
import { paletteFor } from '../data/colors';
import { FACE_SHAPES, SKIN_TONES } from '../data/rules';
import { analyzePhoto, drawMeasurements, faceText } from '../lib/analyze';
import { full } from '../lib/profile';
import { savePhoto, usePhoto, useStore } from '../lib/store';
import type { Analysis, FaceShape, HairLength, HairType, SkinDepth, Undertone } from '../lib/types';
import { Sw, usePhotoPicker } from '../components/ui';
import { coverPhoto } from '../components/Photo';

const HAIR_TYPES: HairType[] = ['straight', 'wavy', 'curly', 'coily'];
const HAIR_LENGTHS: { id: HairLength; label: string }[] = [{ id: 'buzz', label: 'Very short' }, { id: 'short', label: 'Short' }, { id: 'medium', label: 'Medium' }, { id: 'long', label: 'Long' }, { id: 'very-long', label: 'Very long' }];

export function FaceSection({ onBack, go }: { onBack: () => void; go: (section: string) => void }) {
  const s = useStore();
  const p = s.profile!;
  const saved = usePhoto(p.photo);
  const [photo, setPhoto] = useState<string | null>(null);
  const [measured, setMeasured] = useState<string | null>(null);
  const [stage, setStage] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const a = p.analysis;
  useEffect(() => { if (!photo && saved) setPhoto(saved); }, [saved, photo]);

  const run = async (d: string) => {
    setPhoto(d); setMeasured(null); setBusy(true); setErr('');
    try {
      const ref = await savePhoto(d);
      const r = await analyzePhoto(d, s.aiKey, setStage);
      if (!r.found) { setErr('We could not see a face clearly. Try a front-facing photo in daylight, without sunglasses.'); s.set({ profile: { ...p, photo: ref } }); setBusy(false); return; }
      if (r.marks) drawMeasurements(d, r.marks).then(setMeasured).catch(() => {});
      const an = r.analysis;
      s.set({ profile: { ...p, photo: ref, analysis: an, face: an.face ?? p.face, skin: an.skin ?? p.skin, undertone: an.undertone ?? p.undertone, hairType: an.hairType ?? p.hairType, hairLength: an.hairLength ?? p.hairLength, hairNow: an.hairNow ?? p.hairNow } });
    } catch { setErr('Something went wrong reading the photo. Please try another one.'); }
    setBusy(false);
  };
  const picker = usePhotoPicker(run);
  const setP = (x: Partial<typeof p>) => s.set({ profile: { ...p, ...x } });
  const fp = full(p);
  const pal = paletteFor(fp.skin, fp.undertone, fp.avoidColors);

  return (
    <div className="screen">
      {picker.inputs}
      <div className="topbar"><button className="iconbtn" onClick={onBack} aria-label="Back"><ChevronLeft size={20} /></button><div className="grow"><div className="eyebrow">Step 1 · recommended</div><h1 className="h2">Face & skin analysis</h1></div></div>

      {!a && !busy && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="pcard" style={{ aspectRatio: '4/3' }}><img src={coverPhoto(`cover-face-${p.gender}`)} alt="" /><div className="shade"><div className="t">One selfie tells us a lot</div><div className="d">Face shape, skin tone, undertone, hair type and length</div></div></div>
          <div className="card flat small dim stack" style={{ gap: 6 }}>
            <div>• Face the camera, in daylight, hair visible (not tied up if you can).</div>
            <div>• No filters, no sunglasses.</div>
            <div>• Your photo is analysed on this phone.</div>
          </div>
          <div className="grid2"><button className="btn primary" onClick={picker.camera}><Camera size={18} />Take selfie</button><button className="btn ghost" onClick={picker.upload}><ImagePlus size={18} />Upload</button></div>
          {err && <div className="card blush small">{err}</div>}
        </div>
      )}

      {busy && photo && (
        <div className="stack" style={{ gap: 14 }}>
          <div className="scanbox"><img src={photo} alt="" style={{ maxHeight: '60vh', objectFit: 'cover' }} /><div className="scanline" /></div>
          <div className="row" style={{ justifyContent: 'center' }}><span className="spinner" /><span className="dim">{stage || 'Analysing…'}</span></div>
        </div>
      )}

      {a && !busy && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="scanbox">
            <img src={measured ?? photo ?? ''} alt="Your analysed photo" style={{ maxHeight: '58vh', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', top: 12, left: 12 }}><span className="pill dark">{a.source === 'device' ? 'Measured on your phone' : a.source === 'mixed' ? 'Measured + AI checked' : 'AI analysed'}</span></div>
          </div>
          <div className="grid2"><button className="btn ghost sm" onClick={picker.camera}><RefreshCcw size={15} />Retake</button><button className="btn ghost sm" onClick={picker.upload}><ImagePlus size={15} />Another photo</button></div>

          <div className="card stack">
            <div className="eyebrow">Face shape</div>
            <div className="h1" style={{ textTransform: 'capitalize' }}>{fp.face}</div>
            <div className="dim small">{faceText(fp.face)}</div>
            {a.ratios && (
              <div className="stack" style={{ gap: 10, marginTop: 6 }}>
                {([['Length ÷ width', a.ratios.lengthToWidth, 1.0, 1.8], ['Jaw ÷ cheekbones', a.ratios.jawToCheek, 0.6, 1.05], ['Forehead ÷ cheekbones', a.ratios.foreheadToCheek, 0.6, 1.1]] as [string, number, number, number][]).map(([l, v, lo, hi]) => (
                  <div key={l}><div className="row between small"><span className="dim">{l}</span><b>{v.toFixed(2)}</b></div><div className="meter"><div style={{ width: `${Math.max(4, Math.min(100, ((v - lo) / (hi - lo)) * 100))}%` }} /></div></div>
                ))}
              </div>
            )}
            {a.faceWhy.length > 0 && <div className="stack" style={{ gap: 6, marginTop: 4 }}>{a.faceWhy.map((w, i) => <div key={i} className="small"><span style={{ color: 'var(--accent)' }}>•</span> {w}</div>)}</div>}
            <details className="small"><summary className="link">Not right? Change face shape</summary>
              <div className="row wrap" style={{ marginTop: 10 }}>{FACE_SHAPES.map((f) => <button key={f.id} className={`chip sm ${fp.face === f.id ? 'on' : ''}`} onClick={() => setP({ face: f.id as FaceShape })}>{f.name}</button>)}</div>
            </details>
          </div>

          <div className="card stack">
            <div className="eyebrow">Skin tone</div>
            <div className="row" style={{ gap: 14 }}>
              <span className="sw lg" style={{ background: a.skinHex ?? SKIN_TONES.find((x) => x.id === fp.skin)?.hex }} />
              <div><div className="h2" style={{ textTransform: 'capitalize' }}>{fp.skin}</div><div className="dim small" style={{ textTransform: 'capitalize' }}>{fp.undertone} undertone</div></div>
            </div>
            {a.skinWhy && <div className="small dim">{a.skinWhy}</div>}
            <div className="small">{pal.summary}</div>
            <div className="eyebrow" style={{ marginTop: 4 }}>Colours that make you glow</div>
            <div className="swatches">{pal.best.slice(0, 10).map((c) => <Sw key={c.hex} s={c} />)}</div>
            <div className="row between small"><span className="dim">Best metal</span><b>{pal.metal.split(',')[0]}</b></div>
            <details className="small"><summary className="link">Adjust skin tone / undertone</summary>
              <div className="row wrap" style={{ marginTop: 10 }}>{SKIN_TONES.map((x) => <button key={x.id} className={`chip sm ${fp.skin === x.id ? 'on' : ''}`} onClick={() => setP({ skin: x.id as SkinDepth })}><span className="sw" style={{ width: 14, height: 14, background: x.hex, borderWidth: 1 }} />{x.name}</button>)}</div>
              <div className="row wrap" style={{ marginTop: 8 }}>{(['warm', 'neutral', 'cool'] as Undertone[]).map((u) => <button key={u} className={`chip sm ${fp.undertone === u ? 'on' : ''}`} onClick={() => setP({ undertone: u })}>{u}</button>)}</div>
              <p className="tiny mute">Tip: greenish wrist veins = warm, bluish = cool, both = neutral.</p>
            </details>
          </div>

          <div className="card stack">
            <div className="eyebrow">Hair</div>
            <div className="row between"><div><div className="h2" style={{ textTransform: 'capitalize' }}>{p.hairType ?? '—'} · {HAIR_LENGTHS.find((x) => x.id === p.hairLength)?.label ?? '—'}</div>{a.hairNow && <div className="dim small">Now: {a.hairNow}</div>}</div></div>
            {!a.hairSure && <div className="card blush small">Your hair wasn't fully visible, so please confirm:</div>}
            <div className="field"><label>Type</label><div className="row wrap">{HAIR_TYPES.map((h) => <button key={h} className={`chip sm ${p.hairType === h ? 'on' : ''}`} onClick={() => setP({ hairType: h, analysis: { ...a, hairSure: true } as Analysis })}>{h}</button>)}</div></div>
            <div className="field"><label>Length</label><div className="row wrap">{HAIR_LENGTHS.map((h) => <button key={h.id} className={`chip sm ${p.hairLength === h.id ? 'on' : ''}`} onClick={() => setP({ hairLength: h.id, analysis: { ...a, hairSure: true } as Analysis })}>{h.label}</button>)}</div></div>
          </div>

          {a.notes && <div className="card tint small"><Sparkles size={14} style={{ verticalAlign: -2, marginRight: 6 }} />{a.notes}</div>}
          <div className="grid2">
            <button className="btn primary" onClick={() => go('hair')}><Scissors size={17} />Hairstyles</button>
            <button className="btn ghost" onClick={() => go('clothing')}><Shirt size={17} />Outfits</button>
          </div>
        </div>
      )}
    </div>
  );
}
