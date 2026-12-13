import React, { useState } from 'react';
import { ScanFace, Sparkles } from 'lucide-react';
import { paletteFor } from '../data/colors';
import { BODY_TYPES, FACE_SHAPES, SKIN_TONES } from '../data/rules';
import { geminiSelfie } from '../lib/gemini';
import { LANGS, useT } from '../lib/i18n';
import { savePhoto, useStore } from '../lib/store';
import type { Beard, BodyType, Budget, Climate, FaceShape, Gender, HairLength, HairType, Maintenance, Profile, SkinDepth, StyleTag, Undertone } from '../lib/types';
import { analyzeSelfie } from '../lib/vision';
import { Chips, PhotoButtons, Stepper, Sw, TopBar } from '../components/ui';
import { HairArt } from '../components/HairArt';

export const STYLE_OPTIONS: { id: StyleTag; label: string; d: string }[] = [
  { id: 'ethnic', label: 'Ethnic / Traditional', d: 'Kurtas, sarees, lehengas' },
  { id: 'classic', label: 'Classic', d: 'Timeless, neat, polished' },
  { id: 'minimal', label: 'Minimal', d: 'Clean basics, few colours' },
  { id: 'street', label: 'Streetwear', d: 'Oversized, sneakers, cargos' },
  { id: 'indowestern', label: 'Indo-western', d: 'Best of both worlds' },
  { id: 'formal', label: 'Formal / Office', d: 'Shirts, blazers, sharp' },
  { id: 'party', label: 'Party / Glam', d: 'Shine, statement pieces' },
  { id: 'sporty', label: 'Sporty', d: 'Athleisure, comfort' },
  { id: 'boho', label: 'Boho', d: 'Flowy, prints, earthy' },
  { id: 'korean', label: 'K-style', d: 'Soft, layered, Korean fashion' },
];
export const HAIR_NOW: Record<Gender, string[]> = {
  man: ['Short & neat', 'Fade / undercut', 'Medium length', 'Long hair', 'Curly / afro', 'Buzz cut', 'Thinning / receding'],
  woman: ['Long & straight', 'Long layered', 'Shoulder length', 'Bob / short', 'Curly / wavy', 'With bangs', 'Always tied up'],
};

const blank = (g: Gender): Profile => ({
  name: '', gender: g, age: 26, heightCm: g === 'man' ? 172 : 160, heightUnit: 'ftin', bodyType: g === 'man' ? 'average' : 'hourglass',
  skin: 'wheatish', undertone: 'warm', face: 'oval', hairType: 'straight', hairLength: g === 'man' ? 'short' : 'long', hairNow: '', hairConcerns: [],
  maintenance: 'low', beard: g === 'man' ? 'stubble' : undefined, styles: [], budget: 2, climate: 'hot-humid', avoidColors: [], photo: null, createdAt: Date.now(),
});

export const ftIn = (cm: number) => { const tot = Math.round(cm / 2.54); return `${Math.floor(tot / 12)}′ ${tot % 12}″`; };

export function Onboarding({ onDone, editing }: { onDone: () => void; editing?: boolean }) {
  const s = useStore();
  const t = useT();
  const [step, setStep] = useState(editing ? 1 : 0);
  const [p, setP] = useState<Profile>(s.profile ?? blank('woman'));
  const [photo, setPhoto] = useState<string | null>(null);
  const [scan, setScan] = useState<'idle' | 'busy' | 'done' | 'none'>('idle');
  const [scanMsg, setScanMsg] = useState('');
  const up = (x: Partial<Profile>) => setP((o) => ({ ...o, ...x }));
  const steps = 9;
  const next = () => { setStep((n) => n + 1); window.scrollTo(0, 0); };
  const prev = () => { setStep((n) => Math.max(0, n - 1)); window.scrollTo(0, 0); };

  const onPhoto = async (d: string) => {
    setPhoto(d); setScan('busy'); setScanMsg('Reading your face shape and skin tone…');
    try {
      const ref = await savePhoto(d); up({ photo: ref });
      const local = await analyzeSelfie(d);
      if (!local.found) { setScan('none'); setScanMsg('We could not find a face — try a brighter, front-facing selfie. You can also pick below.'); return; }
      up({ face: local.face!, skin: local.skin!, undertone: local.undertone! });
      let msg = `Looks like a ${local.face} face with ${local.skin} skin and a ${local.undertone} undertone.`;
      if (s.aiKey) {
        try {
          const ai = await geminiSelfie(s.aiKey, d);
          up({ ...(ai.face ? { face: ai.face } : {}), ...(ai.skin ? { skin: ai.skin } : {}), ...(ai.undertone ? { undertone: ai.undertone } : {}), ...(ai.hairType ? { hairType: ai.hairType } : {}), ...(ai.hairLength ? { hairLength: ai.hairLength } : {}), ...(ai.hairNow ? { hairNow: ai.hairNow } : {}) });
          msg = `Google AI: ${ai.face ?? local.face} face, ${ai.skin ?? local.skin} skin, ${ai.undertone ?? local.undertone} undertone${ai.hairNow ? `, ${ai.hairNow}` : ''}. ${ai.notes ?? ''}`;
        } catch { /* local result is enough */ }
      }
      setScan('done'); setScanMsg(msg + ' Check it on the next screen.');
    } catch {
      setScan('none'); setScanMsg('Could not analyse on this phone — please pick your details on the next screens.');
    }
  };

  const finish = () => {
    s.set({ profile: { ...p, name: p.name.trim() || (p.gender === 'man' ? 'Gentleman' : 'Gorgeous'), styles: p.styles.length ? p.styles : ['classic'] } });
    onDone();
  };

  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const canNext = [true, true, p.age > 9, true, true, true, true, p.styles.length > 0, true][step];

  return (
    <div className="screen full">
      {step > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <button className="iconbtn" onClick={editing && step === 1 ? onDone : prev} aria-label={t('back')}>‹</button>
            <span className="tiny mute">{step} / {steps - 1}</span>
            {step === 4 ? <button className="small dim" onClick={next}>{t('skip')}</button> : <span style={{ width: 42 }} />}
          </div>
          <div className="progress"><div style={{ width: `${(step / (steps - 1)) * 100}%` }} /></div>
        </div>
      )}

      {step === 0 && (
        <div className="stack" style={{ gap: 18 }}>
          <div style={{ textAlign: 'center', marginTop: 10 }}>
            <img src={new URL('brand/msa-icon.svg', document.baseURI).href} alt="" style={{ width: 120, margin: '0 auto', borderRadius: 28 }} />
            <h1 className="display goldtext" style={{ fontSize: 42, marginTop: 14 }}>My Style Assistant</h1>
            <p className="dim" style={{ marginTop: 6 }}>{t('tagline')}</p>
          </div>
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 10 }}>{t('chooseLang')}</div>
            <div className="grid3">
              {LANGS.map((l) => (
                <button key={l.code} className={`chip ${s.lang === l.code ? 'on' : ''}`} style={{ justifyContent: 'center' }} onClick={() => s.set({ lang: l.code, aiLang: l.ai })}>{l.native}</button>
              ))}
            </div>
          </div>
          <button className="btn primary block" onClick={next}>{t('getStarted')}</button>
          <p className="tiny mute" style={{ textAlign: 'center' }}>Everything stays on your phone. No sign-up.</p>
        </div>
      )}

      {step === 1 && (
        <div className="stack" style={{ gap: 18 }}>
          <h1 className="display">{t('iAm')}…</h1>
          <div className="grid2">
            {(['woman', 'man'] as Gender[]).map((g) => (
              <button key={g} className={`tile ${p.gender === g ? 'on' : ''}`} style={{ alignItems: 'center', padding: 22 }} onClick={() => setP({ ...blank(g), name: p.name, age: p.age, photo: p.photo, skin: p.skin, undertone: p.undertone, face: p.face })}>
                <HairArt art={g === 'woman' ? 'layers' : 'quiff'} size={96} />
                <span className="t" style={{ fontSize: 18 }}>{t(g)}</span>
              </button>
            ))}
          </div>
          <button className="btn primary block" onClick={next}>{t('continue')}</button>
        </div>
      )}

      {step === 2 && (
        <div className="stack" style={{ gap: 16 }}>
          <h1 className="display">Nice to meet you</h1>
          <div className="field"><label>{t('yourName')}</label><input className="input" value={p.name} onChange={(e) => up({ name: e.target.value })} placeholder="e.g. Alif" autoComplete="given-name" /></div>
          <div className="field"><label>{t('age')}</label><Stepper value={p.age} min={10} max={90} onChange={(v) => up({ age: v })} format={(v) => `${v} yrs`} /></div>
          <div className="field">
            <div className="row between"><label>{t('height')}</label>
              <Chips options={[{ id: 'ftin', label: 'ft·in' }, { id: 'cm', label: 'cm' }]} value={p.heightUnit} onChange={(v) => up({ heightUnit: v as 'ftin' | 'cm' })} />
            </div>
            <Stepper value={p.heightCm} min={120} max={215} step={p.heightUnit === 'cm' ? 1 : 2.54} onChange={(v) => up({ heightCm: Math.round(v * 10) / 10 })} format={(v) => (p.heightUnit === 'cm' ? `${Math.round(v)} cm` : ftIn(v))} />
          </div>
          <button className="btn primary block" disabled={!canNext} onClick={next}>{t('continue')}</button>
        </div>
      )}

      {step === 3 && (
        <div className="stack" style={{ gap: 16 }}>
          <h1 className="display">{t('bodyShape')}</h1>
          <p className="dim small" style={{ margin: 0 }}>Pick the closest — this decides cuts and fits, not size.</p>
          <div className="tiles">
            {BODY_TYPES[p.gender].map((b) => (
              <button key={b.id} className={`tile ${p.bodyType === b.id ? 'on' : ''}`} onClick={() => up({ bodyType: b.id as BodyType })}>
                <BodyIcon id={b.id as BodyType} />
                <span className="t">{b.name}</span><span className="d">{b.desc}</span>
              </button>
            ))}
          </div>
          <button className="btn primary block" onClick={next}>{t('continue')}</button>
        </div>
      )}

      {step === 4 && (
        <div className="stack" style={{ gap: 16 }}>
          <h1 className="display">{t('selfie')}</h1>
          <p className="dim small" style={{ margin: 0 }}>{t('selfieWhy')} It is also used for “Try it on me”.</p>
          <div className="stage" style={{ aspectRatio: '1', display: 'grid', placeItems: 'center' }}>
            {photo ? <img src={photo} alt="Your selfie" /> : <ScanFace size={84} color="var(--gold)" strokeWidth={1.2} />}
            {scan === 'busy' && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,.45)' }}><div className="spinner" style={{ width: 44, height: 44 }} /></div>}
          </div>
          {scanMsg && <div className={`card flat small ${scan === 'done' ? '' : 'dim'}`}><Sparkles size={14} color="var(--gold)" style={{ verticalAlign: -2, marginRight: 6 }} />{scanMsg}</div>}
          <PhotoButtons onPhoto={onPhoto} labels={{ camera: t('takeSelfie'), upload: t('uploadPhoto') }} />
          <div className="tiny mute">Tip: face the window, no filter, hair away from the face.</div>
          <button className="btn outline block" disabled={scan === 'busy'} onClick={next}>{photo ? t('continue') : t('skip')}</button>
        </div>
      )}

      {step === 5 && (
        <div className="stack" style={{ gap: 18 }}>
          <h1 className="display">{t('skinTone')} & {t('faceShape').toLowerCase()}</h1>
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 10 }}>{t('skinTone')}</div>
            <div className="row between">{SKIN_TONES.map((x) => (
              <button key={x.id} className="swcard" onClick={() => up({ skin: x.id as SkinDepth })}><span className={`sw lg ${p.skin === x.id ? 'sel' : ''}`} style={{ background: x.hex, width: 44, height: 44 }} />{x.name}</button>
            ))}</div>
            <div className="eyebrow" style={{ margin: '16px 0 8px' }}>{t('undertone')}</div>
            <Chips options={[{ id: 'warm', label: '☀️ Warm' }, { id: 'neutral', label: '◐ Neutral' }, { id: 'cool', label: '❄️ Cool' }]} value={p.undertone} onChange={(v) => up({ undertone: v as Undertone })} />
            <p className="tiny mute" style={{ marginBottom: 0 }}>Not sure? Look at the veins on your wrist: greenish = warm, bluish/purple = cool, both = neutral. Gold jewellery glows on you = warm; silver = cool.</p>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 10 }}>{t('faceShape')}</div>
            <div className="tiles">
              {FACE_SHAPES.map((f) => (
                <button key={f.id} className={`tile ${p.face === f.id ? 'on' : ''}`} onClick={() => up({ face: f.id as FaceShape })}>
                  <FaceIcon id={f.id} /><span className="t">{f.name}</span><span className="d">{f.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <button className="btn primary block" onClick={next}>{t('continue')}</button>
        </div>
      )}

      {step === 6 && (
        <div className="stack" style={{ gap: 18 }}>
          <h1 className="display">{t('hair')}</h1>
          <div className="field"><label>{t('hairType')}</label>
            <Chips options={[{ id: 'straight', label: 'Straight' }, { id: 'wavy', label: 'Wavy' }, { id: 'curly', label: 'Curly' }, { id: 'coily', label: 'Coily / very curly' }]} value={p.hairType} onChange={(v) => up({ hairType: v as HairType })} /></div>
          <div className="field"><label>{t('hairLength')}</label>
            <Chips options={[{ id: 'buzz', label: 'Very short' }, { id: 'short', label: 'Short' }, { id: 'medium', label: 'Medium' }, { id: 'long', label: 'Long' }, { id: 'very-long', label: 'Very long' }]} value={p.hairLength} onChange={(v) => up({ hairLength: v as HairLength })} /></div>
          <div className="field"><label>{t('hairNow')}</label>
            <Chips options={HAIR_NOW[p.gender].map((h) => ({ id: h, label: h }))} value={p.hairNow} onChange={(v) => up({ hairNow: v as string })} />
            <input className="input" style={{ marginTop: 6 }} placeholder="Or describe it in your words" value={HAIR_NOW[p.gender].includes(p.hairNow) ? '' : p.hairNow} onChange={(e) => up({ hairNow: e.target.value })} /></div>
          <div className="field"><label>{t('maintenance')}</label>
            <Chips options={[{ id: 'low', label: '⏱ 2 min — wash & go' }, { id: 'medium', label: '⏱ 5–10 min' }, { id: 'high', label: '⏱ I love styling' }]} value={p.maintenance} onChange={(v) => up({ maintenance: v as Maintenance })} /></div>
          <div className="field"><label>Any hair concerns?</label>
            <Chips multi options={[{ id: 'frizz', label: 'Frizz' }, { id: 'thinning', label: 'Thinning / hair fall' }, { id: 'oily', label: 'Oily scalp' }, { id: 'dandruff', label: 'Dandruff' }, { id: 'grey', label: 'Greying' }, { id: 'dry', label: 'Dry / damaged' }]} value={p.hairConcerns} onChange={(v) => up({ hairConcerns: v as string[] })} /></div>
          {p.gender === 'man' && <div className="field"><label>{t('beard')}</label>
            <Chips options={[{ id: 'clean', label: 'Clean shave' }, { id: 'stubble', label: 'Stubble' }, { id: 'short', label: 'Short beard' }, { id: 'full', label: 'Full beard' }]} value={p.beard ?? 'stubble'} onChange={(v) => up({ beard: v as Beard })} /></div>}
          <button className="btn primary block" onClick={next}>{t('continue')}</button>
        </div>
      )}

      {step === 7 && (
        <div className="stack" style={{ gap: 18 }}>
          <h1 className="display">{t('styleLikes')}</h1>
          <p className="dim small" style={{ margin: 0 }}>Pick as many as you like.</p>
          <div className="tiles">
            {STYLE_OPTIONS.map((o) => (
              <button key={o.id} className={`tile ${p.styles.includes(o.id) ? 'on' : ''}`} onClick={() => up({ styles: p.styles.includes(o.id) ? p.styles.filter((x) => x !== o.id) : [...p.styles, o.id] })}>
                <span className="t">{o.label}</span><span className="d">{o.d}</span>
              </button>
            ))}
          </div>
          <div className="field"><label>{t('budget')}</label>
            <Chips options={[{ id: '1', label: '₹ Budget' }, { id: '2', label: '₹₹ Mid-range' }, { id: '3', label: '₹₹₹ Premium' }]} value={String(p.budget)} onChange={(v) => up({ budget: Number(v) as Budget })} /></div>
          <div className="field"><label>{t('climate')}</label>
            <Chips options={[{ id: 'hot-humid', label: '💧 Hot & humid' }, { id: 'hot-dry', label: '☀️ Hot & dry' }, { id: 'moderate', label: '🌤 Pleasant' }, { id: 'cold', label: '❄️ Cold' }]} value={p.climate} onChange={(v) => up({ climate: v as Climate })} /></div>
          <button className="btn primary block" disabled={!canNext} onClick={next}>{t('continue')}</button>
        </div>
      )}

      {step === 8 && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="eyebrow">{p.name || 'You'}</div>
          <h1 className="display">{t('yourStyleDna')} <span className="goldtext italic">✦</span></h1>
          <div className="hero stack">
            <div className="small dim">{pal.summary}</div>
            <div className="eyebrow">{t('bestColours')}</div>
            <div className="swatches">{pal.best.slice(0, 10).map((c) => <Sw key={c.hex} s={c} />)}</div>
            <div className="eyebrow">{t('avoid')}</div>
            <div className="swatches">{pal.avoid.slice(0, 5).map((c) => <Sw key={c.hex} s={c} />)}</div>
            <div className="row between small"><span className="dim">{t('metal')}</span><span>{pal.metal}</span></div>
            <div className="row between small"><span className="dim">{t('faceShape')}</span><span style={{ textTransform: 'capitalize' }}>{p.face}</span></div>
            <div className="row between small"><span className="dim">{t('bodyShape')}</span><span style={{ textTransform: 'capitalize' }}>{p.bodyType}</span></div>
          </div>
          <button className="btn primary block" onClick={finish}>{editing ? t('save') : 'Show me my looks'}</button>
        </div>
      )}
    </div>
  );
}

function BodyIcon({ id }: { id: BodyType }) {
  const shapes: Record<BodyType, string> = {
    slim: 'M42 10 h16 l2 18 l-2 34 l2 28 h-18 l2 -28 l-2 -34 z',
    athletic: 'M30 12 h40 l-6 30 l-4 20 l2 28 h-24 l2 -28 l-4 -20 z',
    average: 'M36 12 h28 l2 30 l-2 20 l2 28 h-32 l2 -28 l-2 -20 z',
    broad: 'M28 12 h44 l2 30 l-4 20 l2 28 h-40 l2 -28 l-4 -20 z',
    heavy: 'M36 12 h28 q12 30 4 50 l2 28 h-40 l2 -28 q-8 -20 4 -50 z',
    hourglass: 'M32 12 h36 q-12 26 0 50 q6 14 -2 28 h-32 q-8 -14 -2 -28 q12 -24 0 -50 z',
    pear: 'M40 12 h20 q-4 24 6 50 q6 14 -2 28 h-28 q-8 -14 -2 -28 q10 -26 6 -50 z',
    apple: 'M36 12 h28 q14 26 2 50 l0 28 h-32 l0 -28 q-12 -24 2 -50 z',
    rectangle: 'M37 12 h26 l2 50 l0 28 h-30 l0 -28 z',
    inverted: 'M28 12 h44 q-12 26 -8 50 l0 28 h-28 l0 -28 q4 -24 -8 -50 z',
  };
  return <svg viewBox="0 0 100 100" width={44} height={44}><path d={shapes[id]} fill="none" stroke="var(--gold)" strokeWidth={2.4} strokeLinejoin="round" /></svg>;
}

function FaceIcon({ id }: { id: FaceShape }) {
  const d: Record<FaceShape, string> = {
    oval: 'M50 12 C74 12 78 40 76 56 C73 78 62 90 50 90 C38 90 27 78 24 56 C22 40 26 12 50 12 Z',
    round: 'M50 14 C76 14 82 36 82 52 C82 72 68 88 50 88 C32 88 18 72 18 52 C18 36 24 14 50 14 Z',
    square: 'M24 16 L76 16 L78 70 Q76 88 50 88 Q24 88 22 70 Z',
    heart: 'M22 18 Q50 10 78 18 Q80 50 64 74 Q56 88 50 90 Q44 88 36 74 Q20 50 22 18 Z',
    oblong: 'M30 8 L70 8 Q74 10 74 30 L74 72 Q72 92 50 92 Q28 92 26 72 L26 30 Q26 10 30 8 Z',
    diamond: 'M50 10 Q62 14 78 46 Q66 80 50 90 Q34 80 22 46 Q38 14 50 10 Z',
  };
  return <svg viewBox="0 0 100 100" width={40} height={40}><path d={d[id]} fill="none" stroke="var(--gold)" strokeWidth={3} /></svg>;
}
