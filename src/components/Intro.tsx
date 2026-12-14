import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';

const asset = (p: string) => new URL(p, document.baseURI).href;

/**
 * Opening: one ALIF seal, the app name and "Developed by ALIF". No video.
 * Opens the app by itself after a moment; a tap skips ahead.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const [shown, setShown] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return; finished.current = true;
    setLeaving(true);
    window.setTimeout(() => { s.set({ seenIntro: true }); onDone(); }, 380);
  };

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    const t = window.setTimeout(finish, 2900);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`intro${leaving ? ' leaving' : ''}`} onClick={finish}>
      <div className="intro-glow" />
      <div className={`brandcard${shown ? ' in' : ''}`}>
        <div className="bc-seal"><img src={asset('brand/alif-seal-gold-on-black-1024.png')} alt="ALIF" /></div>
        <div className="bc-name">
          <span className="w w1">My</span> <span className="w w2">Style</span> <span className="w w3">Assistant</span>
        </div>
        <div className="bc-tag">Hair · Outfits · Jewellery · Shoes</div>
      </div>
      <div className={`bc-dev${shown ? ' in' : ''}`}><span>Developed by</span><b>ALIF</b></div>
    </div>
  );
}
