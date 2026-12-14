import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';

const asset = (p: string) => new URL(p, document.baseURI).href;

/** The app's name card: ALIF seal, "My Style Assistant", "by ALIF". */
function Title({ seal, ready }: { seal: React.ReactNode; ready: boolean }) {
  return (
    <div className={`brandcard${ready ? ' in' : ''}`}>
      <div className="bc-seal">{seal}</div>
      <div className="bc-name">
        <span className="w w1">My</span> <span className="w w2">Style</span> <span className="w w3">Assistant</span>
      </div>
      <div className="bc-by"><i />by ALIF<i /></div>
      <div className="bc-tag">Hair · Outfits · Jewellery · Shoes</div>
    </div>
  );
}

const SealImg = () => <img src={asset('brand/alif-seal-gold-on-black-1024.png')} alt="ALIF" />;

/**
 * Opening: the ALIF seal animation with the Royal Arabian music, then the seal rises
 * and the app name reveals under it ("My Style Assistant · by ALIF").
 * First launch shows the name card with "Tap to begin" (browsers only allow sound after a tap).
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const vid = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<'tap' | 'play' | 'title'>(s.seenIntro ? 'play' : 'tap');
  const [videoOk, setVideoOk] = useState(true);
  const [shown, setShown] = useState(false);
  const finished = useRef(false);
  const finish = () => { if (finished.current) return; finished.current = true; s.set({ seenIntro: true }); onDone(); };
  const toTitle = () => setPhase((p) => (p === 'title' ? p : 'title'));

  useEffect(() => { const t = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(t); }, []);

  useEffect(() => {
    if (phase === 'play') {
      const v = vid.current; if (!v) { toTitle(); return; }
      v.muted = !s.introSound;
      v.play().catch(() => { v.muted = true; v.play().catch(() => { setVideoOk(false); toTitle(); }); });
      const safety = window.setTimeout(toTitle, 6000);
      return () => clearTimeout(safety);
    }
    if (phase === 'title') {
      const t = window.setTimeout(finish, 2600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'tap') {
    return (
      <div className="intro" onClick={() => setPhase('play')}>
        <div className="intro-glow" />
        <Title seal={<SealImg />} ready={shown} />
        <button className="begin">Tap to begin</button>
      </div>
    );
  }

  return (
    <div className={`intro ${phase}`} onClick={phase === 'title' ? finish : toTitle}>
      <div className="intro-glow" />
      <div className="intro-stage">
        {videoOk
          ? <video ref={vid} src={asset('brand/alif-intro.mp4')} playsInline preload="auto"
              onEnded={toTitle} onError={() => { setVideoOk(false); toTitle(); }} />
          : <SealImg />}
      </div>
      <Title seal={null} ready={phase === 'title'} />
      {phase === 'play' && <button className="skip" onClick={(e) => { e.stopPropagation(); toTitle(); }}>Skip ›</button>}
    </div>
  );
}
