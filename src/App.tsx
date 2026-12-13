import React, { useEffect, useState } from 'react';
import { Bookmark, Home as HomeIcon, Shirt, UserRound, Wand2 } from 'lucide-react';
import { StoreProvider, useStore } from './lib/store';
import { useT } from './lib/i18n';
import type { Look } from './lib/types';
import { Intro } from './components/Intro';
import { LookCard, LookDetail } from './components/Look';
import { ToastProvider } from './components/ui';
import { Welcome } from './screens/Welcome';
import { Home } from './screens/Home';
import { FaceSection } from './screens/FaceSection';
import { HairSection } from './screens/HairSection';
import { ClothingSection } from './screens/ClothingSection';
import { AccessorySection } from './screens/AccessorySection';
import { TryOn, type TryTarget } from './screens/TryOn';
import { Wardrobe } from './screens/Wardrobe';
import { Me, InstallSheet } from './screens/Me';
import { HAIRSTYLES } from './data/hair';

const HAIR_IDS: Record<string, string> = Object.fromEntries(HAIRSTYLES.map((h) => [h.name, h.id]));

type Tab = 'home' | 'wardrobe' | 'tryon' | 'saved' | 'me';
type Section = 'face' | 'hair' | 'clothing' | 'jewellery' | 'shoes' | null;

export function App() {
  return <StoreProvider><ToastProvider><Shell /></ToastProvider></StoreProvider>;
}

function Shell() {
  const s = useStore();
  const t = useT();
  const [intro, setIntro] = useState(true);
  const [tab, setTab] = useState<Tab>('home');
  const [section, setSection] = useState<Section>(null);
  const [look, setLook] = useState<Look | null>(null);
  const [target, setTarget] = useState<TryTarget>(null);
  const [installHint, setInstallHint] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [tab, section]);
  useEffect(() => {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const standalone = (navigator as Navigator & { standalone?: boolean }).standalone || window.matchMedia?.('(display-mode: standalone)').matches;
    const framed = window.self !== window.top;
    if (ios && !standalone && !framed && s.profile && !localStorage.getItem('msa-install-hint')) { localStorage.setItem('msa-install-hint', '1'); setTimeout(() => setInstallHint(true), 1500); }
  }, [s.profile]);

  if (intro) return <div className="app"><Intro onDone={() => setIntro(false)} /></div>;
  if (!s.profile) return <div className="app"><Welcome /></div>;

  const go = (x: string) => {
    if (['face', 'hair', 'clothing', 'jewellery', 'shoes'].includes(x)) { setSection(x as Section); return; }
    setSection(null); setTab(x as Tab);
  };
  const toTryOn = (t: TryTarget) => { setLook(null); setSection(null); setTarget(t); setTab('tryon'); };

  let page: React.ReactNode;
  if (section === 'face') page = <FaceSection onBack={() => setSection(null)} go={go} />;
  else if (section === 'hair') page = <HairSection onBack={() => setSection(null)} go={go} tryHair={(name) => toTryOn({ type: 'hair', name, id: HAIR_IDS[name] })} />;
  else if (section === 'clothing') page = <ClothingSection onBack={() => setSection(null)} openLook={setLook} tryPiece={(image, note) => toTryOn({ type: 'inspo', image, what: 'outfit', note })} />;
  else if (section === 'jewellery' || section === 'shoes') page = <AccessorySection kind={section} onBack={() => setSection(null)} />;
  else if (tab === 'home') page = <Home go={go} />;
  else if (tab === 'wardrobe') page = <Wardrobe />;
  else if (tab === 'tryon') page = <TryOn target={target} setTarget={setTarget} />;
  else if (tab === 'saved') page = <Saved openLook={setLook} />;
  else page = <Me openLook={setLook} replayIntro={() => setIntro(true)} go={go} />;

  const nav = (k: Tab, label: string, icon: React.ReactNode) => <button className={!section && tab === k ? 'on' : ''} onClick={() => go(k)}>{icon}{label}</button>;
  return (
    <div className="app">
      {page}
      <nav className="nav" aria-label="Main">
        {nav('home', t('tabHome'), <HomeIcon size={21} />)}
        {nav('wardrobe', t('tabWardrobe'), <Shirt size={21} />)}
        <button className={!section && tab === 'tryon' ? 'on' : ''} onClick={() => go('tryon')}><span className="fab"><Wand2 size={22} /></span></button>
        {nav('saved', t('saved'), <Bookmark size={21} />)}
        {nav('me', t('tabMe'), <UserRound size={21} />)}
      </nav>
      <LookDetail look={look} onClose={() => setLook(null)} onTryOn={(l) => toTryOn({ type: 'look', look: l })} />
      <InstallSheet open={installHint} onClose={() => setInstallHint(false)} />
    </div>
  );
}

function Saved({ openLook }: { openLook: (l: Look) => void }) {
  const s = useStore();
  return (
    <div className="screen">
      <div className="topbar"><div className="grow"><div className="eyebrow">{s.saved.length} looks</div><h1 className="h1">Saved</h1></div></div>
      {s.saved.length ? <div className="stack" style={{ gap: 22 }}>{s.saved.map((l) => <LookCard key={l.id} look={l} onOpen={() => openLook(l)} />)}</div>
        : <div className="card flat empty">Tap the bookmark on any look to keep it here.</div>}
    </div>
  );
}
