import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';

const asset = (p: string) => new URL(p, document.baseURI).href;

/**
 * ALIF opening: the animated seal with the Royal Arabian music.
 * First launch: "Tap to begin" so the music can play (browsers only allow sound after a tap).
 * Later launches: plays straight away (with sound if the browser allows it, otherwise silent). Tap to skip.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const vid = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<'tap' | 'play'>(s.seenIntro ? 'play' : 'tap');
  const finished = useRef(false);
  const finish = () => { if (finished.current) return; finished.current = true; s.set({ seenIntro: true }); onDone(); };

  useEffect(() => {
    if (phase !== 'play') return;
    const v = vid.current; if (!v) return;
    v.muted = !s.introSound;
    v.play().catch(() => { v.muted = true; v.play().catch(finish); });
    const safety = window.setTimeout(finish, 7000);
    return () => clearTimeout(safety);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'tap') {
    return (
      <div className="intro" onClick={() => setPhase('play')}>
        <div className="tapstart">
          <img src={asset('brand/msa-icon.svg')} alt="My Style Assistant" />
          <div style={{ textAlign: 'center' }}>
            <div className="display goldtext" style={{ fontSize: 40 }}>My Style Assistant</div>
            <div className="dim" style={{ marginTop: 6 }}>Hair · Outfits · Jewellery · Shoes</div>
          </div>
          <button className="btn primary" style={{ minWidth: 200 }}>Tap to begin</button>
        </div>
      </div>
    );
  }
  return (
    <div className="intro" onClick={finish}>
      <video ref={vid} src={asset('brand/alif-intro.mp4')} playsInline preload="auto" onEnded={() => setTimeout(finish, 250)} />
      <button className="skip" onClick={finish}>Skip ›</button>
    </div>
  );
}
