import React, { useEffect, useState } from 'react';
import { Home as HomeIcon, Shirt, Sparkles, UserRound, Wand2 } from 'lucide-react';
import { StoreProvider, useStore } from './lib/store';
import { useT } from './lib/i18n';
import type { Look } from './lib/types';
import type { Hairstyle } from './data/hair';
import { Intro } from './components/Intro';
import { LookDetail } from './components/Look';
import { ToastProvider } from './components/ui';
import { Onboarding } from './screens/Onboarding';
import { Home } from './screens/Home';
import { Studio } from './screens/Studio';
import { TryOn, type TryTarget } from './screens/TryOn';
import { Wardrobe } from './screens/Wardrobe';
import { Me, InstallSheet } from './screens/Me';

type Tab = 'home' | 'studio' | 'tryon' | 'wardrobe' | 'me';

export function App() {
  return <StoreProvider><ToastProvider><Shell /></ToastProvider></StoreProvider>;
}

function Shell() {
  const s = useStore();
  const t = useT();
  const [intro, setIntro] = useState(true);
  const [tab, setTab] = useState<Tab>('home');
  const [sub, setSub] = useState<string | undefined>();
  const [look, setLook] = useState<Look | null>(null);
  const [editing, setEditing] = useState(false);
  const [target, setTarget] = useState<TryTarget>(null);
  const [installHint, setInstallHint] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [tab]);
  useEffect(() => {
    // iPhone Safari (not yet installed): offer the Add-to-Home-Screen guide once
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const standalone = (navigator as Navigator & { standalone?: boolean }).standalone || window.matchMedia?.('(display-mode: standalone)').matches;
    if (ios && !standalone && s.profile && !localStorage.getItem('msa-install-hint')) { localStorage.setItem('msa-install-hint', '1'); setTimeout(() => setInstallHint(true), 1500); }
  }, [s.profile]);

  if (intro) return <div className="app"><Intro onDone={() => setIntro(false)} /></div>;
  if (!s.profile || editing) return <div className="app"><Onboarding editing={editing} onDone={() => { setEditing(false); setTab('home'); }} /></div>;

  const go = (tb: string, sb?: string) => { setTab(tb as Tab); setSub(sb); };
  const tryLook = (l: Look) => { setLook(null); setTarget({ type: 'look', look: l }); setTab('tryon'); };
  const tryHair = (h: Hairstyle) => { setTarget({ type: 'hair', name: h.name }); setTab('tryon'); };

  return (
    <div className="app">
      {tab === 'home' && <Home openLook={setLook} go={go} />}
      {tab === 'studio' && <Studio sub={sub} openLook={setLook} tryHair={tryHair} />}
      {tab === 'tryon' && <TryOn target={target} setTarget={setTarget} />}
      {tab === 'wardrobe' && <Wardrobe />}
      {tab === 'me' && <Me onEdit={() => setEditing(true)} openLook={setLook} replayIntro={() => setIntro(true)} />}

      <nav className="nav" aria-label="Main">
        <button className={tab === 'home' ? 'on' : ''} onClick={() => go('home')}><HomeIcon size={21} />{t('tabHome')}</button>
        <button className={tab === 'studio' ? 'on' : ''} onClick={() => go('studio')}><Sparkles size={21} />{t('tabStudio')}</button>
        <button className={`center ${tab === 'tryon' ? 'on' : ''}`} onClick={() => go('tryon')}><span className="bubble"><Wand2 size={24} /></span>{t('tabTryOn')}</button>
        <button className={tab === 'wardrobe' ? 'on' : ''} onClick={() => go('wardrobe')}><Shirt size={21} />{t('tabWardrobe')}</button>
        <button className={tab === 'me' ? 'on' : ''} onClick={() => go('me')}><UserRound size={21} />{t('tabMe')}</button>
      </nav>

      <LookDetail look={look} onClose={() => setLook(null)} onTryOn={tryLook} />
      <InstallSheet open={installHint} onClose={() => setInstallHint(false)} />
    </div>
  );
}
