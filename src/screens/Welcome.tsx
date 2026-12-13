import React, { useState } from 'react';
import { LANGS, useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { blankProfile } from '../lib/profile';
import type { Gender } from '../lib/types';
import { coverPhoto } from '../components/Photo';

/** Only three things up front: language, who we style, and a name. Everything else is asked inside each section. */
export function Welcome() {
  const s = useStore(); const t = useT();
  const [gender, setGender] = useState<Gender | null>(null);
  const [name, setName] = useState('');
  return (
    <div className="screen full">
      <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', aspectRatio: '5/4', marginTop: 4 }}>
        <img src={coverPhoto(gender === 'man' ? 'cover-clothes-man' : 'cover-clothes-woman')} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div className="pcard" style={{ position: 'absolute', inset: 0, background: 'none' }}><div className="shade" style={{ paddingTop: 80 }}><div className="eyebrow" style={{ color: '#9ff3e6' }}>My Style Assistant</div><div className="h1" style={{ color: '#fff', marginTop: 4 }}>Your personal stylist, hair to shoes.</div></div></div>
      </div>
      <div className="stack" style={{ gap: 18, marginTop: 22 }}>
        <div>
          <div className="h3" style={{ marginBottom: 10 }}>I'm styling for</div>
          <div className="grid2">
            {(['woman', 'man'] as Gender[]).map((g) => (
              <button key={g} className={`choice ${gender === g ? 'on' : ''}`} onClick={() => setGender(g)}>
                <div className="ph" style={{ aspectRatio: '1' }}><img src={coverPhoto(`cover-face-${g}`)} alt="" /></div>
                <div className="tx"><span className="t">{g === 'woman' ? 'Women' : 'Men'}</span></div>
              </button>
            ))}
          </div>
        </div>
        <div className="field"><label>Your name (optional)</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alif" autoComplete="given-name" /></div>
        <div className="field">
          <label>{t('language')}</label>
          <div className="hscroll">{LANGS.map((l) => <button key={l.code} className={`chip sm ${s.lang === l.code ? 'on' : ''}`} onClick={() => s.set({ lang: l.code, aiLang: l.ai })}>{l.native}</button>)}</div>
        </div>
        <button className="btn primary block" disabled={!gender} onClick={() => gender && s.set({ profile: blankProfile(gender, name.trim()) })}>Get started</button>
        <p className="tiny mute center" style={{ margin: 0 }}>No sign-up. Your photos and answers stay on this phone.</p>
      </div>
    </div>
  );
}
