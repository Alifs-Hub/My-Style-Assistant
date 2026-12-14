import React, { useRef, useState } from 'react';
import { Share, Bookmark, ChevronRight, Download, Globe, KeyRound, PlayCircle, RotateCcw, Smartphone, Upload, UserRound } from 'lucide-react';
import { paletteFor } from '../data/colors';
import { ANSWER_LANGUAGES, PROVIDERS } from '../lib/ai';
import { testKey } from '../lib/gemini';
import { LANGS, useT } from '../lib/i18n';
import { makeBackup, restoreBackup, usePhoto, useStore } from '../lib/store';
import type { Look } from '../lib/types';
import { LookCard } from '../components/Look';
import { Sheet, useToast } from '../components/ui';
import { full } from '../lib/profile';
import { BODY_TYPES } from '../data/rules';
import type { BodyType, StyleTag } from '../lib/types';
import { STYLE_OPTIONS } from './options';
import { Stepper } from '../components/ui';

const ftIn = (cm: number) => { const t = Math.round(cm / 2.54); return `${Math.floor(t / 12)}′${t % 12}″`; };
import { openExternal } from '../lib/shop';

export function Me({ openLook, replayIntro, go }: { openLook: (l: Look) => void; replayIntro: () => void; go: (s: string) => void }) {
  const s = useStore(); const t = useT(); const toast = useToast();
  const p = s.profile!;
  const photo = usePhoto(p.photo);
  const fp = full(p);
  const pal = paletteFor(fp.skin, fp.undertone, fp.avoidColors);
  const [sheet, setSheet] = useState<null | 'ai' | 'lang' | 'install' | 'saved' | 'profile'>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const backup = async () => {
    const blob = await makeBackup(s);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `my-style-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove(); toast('Backup saved to your Files');
  };
  const restore = async (f?: File) => {
    if (!f) return;
    try { s.set(await restoreBackup(await f.text())); toast('Restored ✨'); } catch (e) { toast(e instanceof Error ? e.message : 'Could not restore'); }
  };
  const row = (icon: React.ReactNode, label: string, value: string | null, onClick: () => void) => (
    <button className="row" style={{ width: '100%', padding: '14px 4px', borderBottom: '1px solid var(--line)' }} onClick={onClick}>
      {icon}<span className="grow" style={{ textAlign: 'left', fontWeight: 600 }}>{label}</span>{value && <span className="small mute">{value}</span>}<ChevronRight size={16} color="var(--mute)" />
    </button>
  );

  return (
    <div className="screen">
      <div className="card row" style={{ gap: 14 }}>
        <div className="avatar" style={{ width: 72, height: 72, fontSize: 26 }}>{photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : p.name.charAt(0)}</div>
        <div className="grow">
          <h2 className="h2">{p.name || 'My profile'}</h2>
          <div className="small dim" style={{ textTransform: 'capitalize' }}>{[p.age && `${p.age} yrs`, p.heightCm && ftIn(p.heightCm), p.bodyType, p.face && `${p.face} face`, p.skin].filter(Boolean).join(' · ') || 'Answer a few questions in any section'}</div>
          <div className="row" style={{ gap: 4, marginTop: 6 }}>{pal.best.slice(0, 6).map((c) => <span key={c.hex} className="sw" style={{ width: 16, height: 16, background: c.hex, borderWidth: 1 }} />)}</div>
        </div>
      </div>

      <div className="section card flat" style={{ padding: '4px 14px' }}>
        {row(<UserRound size={19} color="var(--accent)" />, 'My details', null, () => setSheet('profile'))}
        {row(<UserRound size={19} color="var(--accent)" />, 'Face & skin analysis', p.analysis ? 'Done' : 'Not yet', () => go('face'))}
        {row(<Bookmark size={19} color="var(--accent)" />, 'Saved looks', String(s.saved.length), () => setSheet('saved'))}
        {row(<KeyRound size={19} color="var(--accent)" />, t('aiSetup'), s.aiKey ? 'Google key ✓' : PROVIDERS.find((x) => x.id === s.aiProvider)?.name ?? '', () => setSheet('ai'))}
        {row(<Globe size={19} color="var(--accent)" />, t('language'), LANGS.find((l) => l.code === s.lang)?.native ?? '', () => setSheet('lang'))}
        {row(<Smartphone size={19} color="var(--accent)" />, t('install'), null, () => setSheet('install'))}
      </div>

      <div className="section card flat" style={{ padding: '4px 14px' }}>
        {row(<PlayCircle size={19} color="var(--accent)" />, 'Replay opening', null, replayIntro)}
        {row(<Download size={19} color="var(--accent)" />, t('backup'), null, backup)}
        {row(<Upload size={19} color="var(--accent)" />, t('restore'), null, () => fileRef.current?.click())}
        {row(<RotateCcw size={19} color="var(--warn)" />, t('startOver'), null, () => { if (confirm('Delete your profile, wardrobe and saved looks from this phone?')) s.reset(); })}
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => restore(e.target.files?.[0])} />
      </div>

      <div className="section" style={{ textAlign: 'center', paddingTop: 10 }}>
        <img src={new URL('brand/alif-seal-gold.svg', document.baseURI).href} alt="ALIF" style={{ width: 92, height: 92, margin: '0 auto', borderRadius: '50%', background: '#0B0B0D' }} />
        <div className="eyebrow" style={{ marginTop: 10, letterSpacing: '.32em' }}>{t('developedBy')}</div>
        <div className="tiny mute" style={{ marginTop: 4 }}>My Style Assistant · v1.0 · iPhone</div>
      </div>

      <AiSetup open={sheet === 'ai'} onClose={() => setSheet(null)} />
      <Sheet open={sheet === 'lang'} onClose={() => setSheet(null)} title={t('language')}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>App</div>
        <div className="grid3">{LANGS.map((l) => <button key={l.code} className={`chip ${s.lang === l.code ? 'on' : ''}`} style={{ justifyContent: 'center' }} onClick={() => s.set({ lang: l.code, aiLang: l.ai })}>{l.native}</button>)}</div>
        <div className="eyebrow" style={{ margin: '16px 0 8px' }}>{t('answerLanguage')}</div>
        <div className="row wrap">{ANSWER_LANGUAGES.map((l) => <button key={l} className={`chip sm ${s.aiLang === l ? 'on' : ''}`} onClick={() => s.set({ aiLang: l })}>{l}</button>)}</div>
      </Sheet>
      <InstallSheet open={sheet === 'install'} onClose={() => setSheet(null)} />
      <ProfileSheet open={sheet === 'profile'} onClose={() => setSheet(null)} />
      <Sheet open={sheet === 'saved'} onClose={() => setSheet(null)} title="Saved looks">
        {s.saved.length ? <div className="stack">{s.saved.map((l) => <LookCard key={l.id} look={l} onOpen={() => { setSheet(null); openLook(l); }} />)}</div> : <div className="empty">Tap the bookmark on any look to save it here.</div>}
      </Sheet>
    </div>
  );
}

function AiSetup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore(); const toast = useToast();
  const [key, setKey] = useState(s.aiKey ?? '');
  const [state, setState] = useState<'idle' | 'testing' | 'ok' | 'fail'>(s.aiKey ? 'ok' : 'idle');
  const [msg, setMsg] = useState('');
  const save = async () => {
    const k = key.trim();
    if (!k) { s.set({ aiKey: null, aiImages: null }); setState('idle'); setMsg('Key removed.'); return; }
    setState('testing'); setMsg('');
    try {
      const m = await testKey(k);
      s.set({ aiKey: k, aiImages: m.imageOk }); setState('ok');
      setMsg(m.imageOk
        ? `Working! Answers with Google Search, and photo try-on right inside the app.`
        : `Working! Answers with Google Search are on. Photo try-on: Google does not let free keys create photos, so try-ons open in the free Gemini app instead.`);
    } catch (e) { setState('fail'); setMsg(e instanceof Error ? e.message : 'That key did not work.'); }
  };
  return (
    <Sheet open={open} onClose={onClose} title="AI setup">
      <div className="stack" style={{ gap: 16 }}>
        <p className="small dim" style={{ margin: 0 }}>The app never pays for AI. Pick the app you already use, and optionally add a free Google key for answers and photo try-on right inside the app.</p>
        <div className="card flat stack">
          <h3>1 · Your AI app</h3>
          <div className="row wrap">{PROVIDERS.map((p) => <button key={p.id} className={`chip sm ${s.aiProvider === p.id ? 'on' : ''}`} onClick={() => s.set({ aiProvider: p.id })}><span style={{ width: 9, height: 9, borderRadius: 3, background: p.color }} />{p.name}</button>)}</div>
          <div className="tiny mute">Questions and photos are shared into this app. Free and paid plans both work.</div>
          <input className="input" placeholder="Optional: link to your own saved chat / Gem / GPT" value={s.aiLinks[s.aiProvider] ?? ''} onChange={(e) => s.set({ aiLinks: { ...s.aiLinks, [s.aiProvider]: e.target.value.trim() || undefined } })} />
        </div>
        <div className="card flat stack">
          <div className="row between"><h3>2 · Free Google AI key</h3>{state === 'ok' && <span className="pill ok">Connected</span>}</div>
          <ol className="small dim" style={{ margin: 0, paddingLeft: 18 }}>
            <li>Open Google AI Studio and sign in with any Google account.</li>
            <li>Tap <b>Create API key</b> and copy it.</li>
            <li>Paste it below and tap Save.</li>
          </ol>
          <button className="btn ghost" onClick={() => openExternal('https://aistudio.google.com/apikey')}>Open Google AI Studio</button>
          <input className="input" placeholder="Paste your key (starts with AIza…)" value={key} onChange={(e) => setKey(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          <button className="btn primary" onClick={save} disabled={state === 'testing'}>{state === 'testing' ? <span className="spinner" /> : 'Save & test'}</button>
          {msg && <div className={`small ${state === 'fail' ? '' : 'dim'}`} style={{ color: state === 'fail' ? '#ff8a98' : undefined }}>{msg}</div>}
          <div className="tiny mute">Your key stays on this phone only, and is never put in backups.</div>
        </div>
        <button className="btn ghost" onClick={() => { onClose(); toast('Saved'); }}>Done</button>
      </div>
    </Sheet>
  );
}

export function InstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
  return (
    <Sheet open={open} onClose={onClose} title="Install on iPhone">
      {standalone ? <div className="card flat">✅ You are using the installed app.</div> : (
        <div className="stack" style={{ gap: 12 }}>
          <div className="card flat stack" style={{ gap: 10 }}>
            <div className="row"><span className="pill">1</span><span>Open this page in <b>Safari</b>.</span></div>
            <div className="row"><span className="pill">2</span><span>Tap the <b>Share</b> button <Share size={16} style={{ verticalAlign: -3, color: 'var(--accent)' }} /> at the bottom.</span></div>
            <div className="row"><span className="pill">3</span><span>Scroll and tap <b>Add to Home Screen</b>.</span></div>
            <div className="row"><span className="pill">4</span><span>Tap <b>Add</b>. Open <b>My Style</b> from your home screen.</span></div>
          </div>
          <div className="tiny mute">It runs full-screen with its own icon, works offline, and keeps your data on the phone. To update, just close and reopen it — never delete the icon (that deletes your data; make a Backup first).</div>
        </div>
      )}
    </Sheet>
  );
}

function ProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore();
  const p = s.profile!;
  const set = (x: Partial<typeof p>) => s.set({ profile: { ...p, ...x } });
  return (
    <Sheet open={open} onClose={onClose} title="My details">
      <div className="stack" style={{ gap: 16 }}>
        <div className="field"><label>Name</label><input className="input" value={p.name} onChange={(e) => set({ name: e.target.value })} /></div>
        <div className="field"><label>Styling for</label><div className="row">{(['woman', 'man'] as const).map((g) => <button key={g} className={`chip ${p.gender === g ? 'on' : ''}`} onClick={() => set({ gender: g, bodyType: undefined })}>{g === 'woman' ? 'Women' : 'Men'}</button>)}</div></div>
        <div className="field"><label>Age</label><Stepper value={p.age ?? 27} min={12} max={85} onChange={(v) => set({ age: v })} format={(v) => `${v} years`} /></div>
        <div className="field"><label>Height</label><Stepper value={p.heightCm ?? 165} min={120} max={215} step={2.54} onChange={(v) => set({ heightCm: Math.round(v) })} format={(v) => `${ftIn(v)} · ${Math.round(v)} cm`} /></div>
        <div className="field"><label>Body shape</label><div className="row wrap">{BODY_TYPES[p.gender].map((b) => <button key={b.id} className={`chip sm ${p.bodyType === b.id ? 'on' : ''}`} onClick={() => set({ bodyType: b.id as BodyType })}>{b.name}</button>)}</div></div>
        <div className="field"><label>Style likes</label><div className="row wrap">{STYLE_OPTIONS.map((o) => <button key={o.id} className={`chip sm ${p.styles?.includes(o.id) ? 'on' : ''}`} onClick={() => set({ styles: p.styles?.includes(o.id) ? p.styles.filter((x) => x !== o.id) : [...(p.styles ?? []), o.id as StyleTag] })}>{o.label}</button>)}</div></div>
        <div className="field"><label>Budget</label><div className="row">{[1, 2, 3].map((b) => <button key={b} className={`chip ${p.budget === b ? 'on' : ''}`} onClick={() => set({ budget: b as 1 | 2 | 3 })}>{'₹'.repeat(b)}</button>)}</div></div>
        <div className="field"><label>Weather where you live</label><div className="row wrap">{([['hot-humid', 'Hot & humid'], ['hot-dry', 'Hot & dry'], ['moderate', 'Pleasant'], ['cold', 'Cold']] as const).map(([id, l]) => <button key={id} className={`chip sm ${p.climate === id ? 'on' : ''}`} onClick={() => set({ climate: id })}>{l}</button>)}</div></div>
        <button className="btn primary block" onClick={onClose}>Done</button>
      </div>
    </Sheet>
  );
}
