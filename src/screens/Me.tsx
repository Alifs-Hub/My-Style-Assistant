import React, { useRef, useState } from 'react';
import { Share, Bookmark, ChevronRight, Download, Globe, KeyRound, Music, PlayCircle, RotateCcw, Smartphone, Upload, UserRound } from 'lucide-react';
import { paletteFor } from '../data/colors';
import { ANSWER_LANGUAGES, PROVIDERS } from '../lib/ai';
import { testKey } from '../lib/gemini';
import { LANGS, useT } from '../lib/i18n';
import { makeBackup, restoreBackup, usePhoto, useStore } from '../lib/store';
import type { Look } from '../lib/types';
import { LookCard } from '../components/Look';
import { Sheet, useToast } from '../components/ui';
import { ftIn } from './Onboarding';
import { openExternal } from '../lib/shop';

export function Me({ onEdit, openLook, replayIntro }: { onEdit: () => void; openLook: (l: Look) => void; replayIntro: () => void }) {
  const s = useStore(); const t = useT(); const toast = useToast();
  const p = s.profile!;
  const photo = usePhoto(p.photo);
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const [sheet, setSheet] = useState<null | 'ai' | 'lang' | 'install' | 'saved'>(null);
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
      <div className="hero row" style={{ gap: 14 }}>
        <div className="avatar" style={{ width: 72, height: 72, fontSize: 26 }}>{photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : p.name.charAt(0)}</div>
        <div className="grow">
          <h2 className="display">{p.name}</h2>
          <div className="small dim" style={{ textTransform: 'capitalize' }}>{p.age} · {ftIn(p.heightCm)} · {p.bodyType} · {p.face} face</div>
          <div className="row" style={{ gap: 4, marginTop: 6 }}>{pal.best.slice(0, 6).map((c) => <span key={c.hex} className="sw" style={{ width: 16, height: 16, background: c.hex, borderWidth: 1 }} />)}</div>
        </div>
      </div>

      <div className="section card flat" style={{ padding: '4px 14px' }}>
        {row(<UserRound size={19} color="var(--gold)" />, t('editProfile'), null, onEdit)}
        {row(<Bookmark size={19} color="var(--gold)" />, 'Saved looks', String(s.saved.length), () => setSheet('saved'))}
        {row(<KeyRound size={19} color="var(--gold)" />, t('aiSetup'), s.aiKey ? 'Google key ✓' : PROVIDERS.find((x) => x.id === s.aiProvider)?.name ?? '', () => setSheet('ai'))}
        {row(<Globe size={19} color="var(--gold)" />, t('language'), LANGS.find((l) => l.code === s.lang)?.native ?? '', () => setSheet('lang'))}
        {row(<Smartphone size={19} color="var(--gold)" />, t('install'), null, () => setSheet('install'))}
      </div>

      <div className="section card flat" style={{ padding: '4px 14px' }}>
        {row(<Music size={19} color="var(--gold)" />, t('openingMusic'), s.introSound ? 'On' : 'Off', () => s.set({ introSound: !s.introSound }))}
        {row(<PlayCircle size={19} color="var(--gold)" />, 'Replay opening', null, replayIntro)}
        {row(<Download size={19} color="var(--gold)" />, t('backup'), null, backup)}
        {row(<Upload size={19} color="var(--gold)" />, t('restore'), null, () => fileRef.current?.click())}
        {row(<RotateCcw size={19} color="var(--ruby)" />, t('startOver'), null, () => { if (confirm('Delete your profile, wardrobe and saved looks from this phone?')) s.reset(); })}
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
    if (!k) { s.set({ aiKey: null }); setState('idle'); setMsg('Key removed.'); return; }
    setState('testing'); setMsg('');
    try {
      const m = await testKey(k);
      s.set({ aiKey: k }); setState('ok');
      setMsg(`Working! Answers: ${m.text}. Photo try-on: ${m.image ?? 'not available on this key yet — your AI app will be used'}.`);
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
            <div className="row"><span className="pill">2</span><span>Tap the <b>Share</b> button <Share size={16} style={{ verticalAlign: -3, color: 'var(--gold)' }} /> at the bottom.</span></div>
            <div className="row"><span className="pill">3</span><span>Scroll and tap <b>Add to Home Screen</b>.</span></div>
            <div className="row"><span className="pill">4</span><span>Tap <b>Add</b>. Open <b>My Style</b> from your home screen.</span></div>
          </div>
          <div className="tiny mute">It runs full-screen with its own icon, works offline, and keeps your data on the phone. To update, just close and reopen it — never delete the icon (that deletes your data; make a Backup first).</div>
        </div>
      )}
    </Sheet>
  );
}
