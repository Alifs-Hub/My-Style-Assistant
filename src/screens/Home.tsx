import React, { useMemo, useState } from 'react';
import { MessageCircle, RefreshCw, Scissors, Shirt, Sparkles, Wand2 } from 'lucide-react';
import { OCCASIONS } from '../data/outfits';
import { paletteFor } from '../data/colors';
import { generateLooks, rankHair } from '../lib/engine';
import { lookPrompt, questionPrompt } from '../lib/ai';
import { usePhoto, useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import type { Look, Occasion } from '../lib/types';
import { LookBoard, LookCard, skinHex } from '../components/Look';
import { AskAiSheet } from '../components/AskAi';
import { HairArt } from '../components/HairArt';
import { Sw } from '../components/ui';

export function Home({ openLook, go }: { openLook: (l: Look) => void; go: (tab: string, sub?: string) => void }) {
  const s = useStore();
  const t = useT();
  const p = s.profile!;
  const photo = usePhoto(p.photo);
  const [occ, setOcc] = useState<Occasion>(() => defaultOccasion());
  const [custom, setCustom] = useState('');
  const [customDraft, setCustomDraft] = useState('');
  const [seed, setSeed] = useState(0);
  const [ask, setAsk] = useState<null | 'look' | 'q'>(null);
  const [q, setQ] = useState('');
  const looks = useMemo(() => generateLooks(p, occ, { count: 5, seed: seed || undefined, customLabel: custom, wardrobe: s.wardrobe }), [p, occ, seed, custom, s.wardrobe]);
  const hero = looks[0];
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const topHair = rankHair(p, 'cut').slice(0, 3);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const occLabel = occ === 'custom' ? custom : OCCASIONS.find((o) => o.id === occ)?.label ?? '';

  return (
    <div className="screen">
      <div className="topbar">
        <div className="grow">
          <div className="eyebrow">{greet}</div>
          <h1 className="display">{p.name.split(' ')[0]} <span className="goldtext italic">✦</span></h1>
        </div>
        <button className="avatar" onClick={() => go('me')} aria-label="Profile">{photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : p.name.charAt(0)}</button>
      </div>

      <div className="eyebrow" style={{ margin: '4px 0 10px' }}>{t('occasion')}</div>
      <div className="hscroll">
        {OCCASIONS.map((o) => <button key={o.id} className={`chip ${occ === o.id ? 'on' : ''}`} onClick={() => { setOcc(o.id); setSeed(0); }}>{o.emoji} {o.label}</button>)}
        <button className={`chip ${occ === 'custom' ? 'on' : ''}`} onClick={() => setOcc('custom')}>✏️ {t('otherOccasion')}</button>
      </div>
      {occ === 'custom' && (
        <form className="row" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); setCustom(customDraft.trim()); }}>
          <input className="input grow" placeholder={t('typeOccasion')} value={customDraft} onChange={(e) => setCustomDraft(e.target.value)} />
          <button className="btn primary sm" style={{ height: 52 }}>Style me</button>
        </form>
      )}

      {hero && (occ !== 'custom' || custom) ? (
        <div className="section" style={{ marginTop: 16 }}>
          <div className="card gold" style={{ padding: 12 }}>
            <div className="row between" style={{ padding: '4px 4px 10px' }}>
              <div>
                <div className="eyebrow">{t('todaysLook')} · {occLabel}</div>
                <div style={{ fontWeight: 800, fontSize: 18, marginTop: 2 }}>{hero.title}</div>
              </div>
              <span className="pill">{hero.score}% match</span>
            </div>
            <button style={{ width: '100%' }} onClick={() => openLook(hero)}><LookBoard look={hero} /></button>
            <div className="grid2" style={{ marginTop: 10 }}>
              <button className="btn primary" onClick={() => openLook(hero)}><Sparkles size={17} />{t('completeLook')}</button>
              <button className="btn ghost" onClick={() => setSeed(Date.now() % 100000)}><RefreshCw size={17} />Shuffle</button>
            </div>
          </div>
        </div>
      ) : occ === 'custom' ? <div className="card flat dim small" style={{ marginTop: 14 }}>Type any occasion — “office Diwali party”, “Goa trip with friends”, “cousin’s haldi” — and tap Style me.</div> : null}

      {(occ !== 'custom' || custom) && looks.length > 1 && (
        <div className="section">
          <div className="section-head"><h2 className="display">{t('moreLooks')}</h2><button className="small goldtext" style={{ fontWeight: 700 }} onClick={() => setAsk('look')}>{t('askAi')} ›</button></div>
          <div className="hscroll">{looks.slice(1).map((l) => <LookCard key={l.id} look={l} width={248} onOpen={() => openLook(l)} />)}</div>
        </div>
      )}

      <div className="section">
        <div className="grid2">
          <button className="card flat stack" style={{ textAlign: 'left', gap: 6 }} onClick={() => go('tryon')}><Wand2 color="var(--gold)" /><b>{t('tryOnMe')}</b><span className="tiny mute">Hairstyles, outfits & colours on your photo or live camera</span></button>
          <button className="card flat stack" style={{ textAlign: 'left', gap: 6 }} onClick={() => go('wardrobe')}><Shirt color="var(--gold)" /><b>{t('styleMyWardrobe')}</b><span className="tiny mute">{s.wardrobe.length ? `${s.wardrobe.length} items saved` : 'Add what you own'}</span></button>
        </div>
      </div>

      <div className="section">
        <div className="section-head"><h2 className="display">Hair for you</h2><button className="small goldtext" style={{ fontWeight: 700 }} onClick={() => go('studio', 'hair')}>All ›</button></div>
        <div className="hscroll">
          {topHair.map((h) => (
            <button key={h.style.id} className="card flat" style={{ width: 150, textAlign: 'left', padding: 12 }} onClick={() => go('studio', `hair:${h.style.id}`)}>
              <div style={{ background: 'var(--card2)', borderRadius: 14, display: 'grid', placeItems: 'center', padding: 6 }}><HairArt art={h.style.art} skin={skinHex(p.skin)} size={96} /></div>
              <div style={{ fontWeight: 700, marginTop: 8, fontSize: 14 }}>{h.style.name}</div>
              <div className="tiny mute">{h.reasons[0]}</div>
            </button>
          ))}
          <button className="card flat" style={{ width: 150, display: 'grid', placeItems: 'center', gap: 6 }} onClick={() => go('studio', 'hair')}><Scissors color="var(--gold)" /><span className="small">See all</span></button>
        </div>
      </div>

      <div className="section">
        <div className="section-head"><h2 className="display">{t('bestColours')}</h2><button className="small goldtext" style={{ fontWeight: 700 }} onClick={() => go('studio', 'colours')}>More ›</button></div>
        <div className="card flat"><div className="swatches">{pal.best.slice(0, 12).map((c) => <Sw key={c.hex} s={c} />)}</div><div className="tiny mute" style={{ marginTop: 10 }}>{pal.metal}</div></div>
      </div>

      <div className="section">
        <div className="card stack">
          <div className="row"><MessageCircle size={18} color="var(--gold)" /><h3>Ask your stylist anything</h3></div>
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (q.trim()) setAsk('q'); }}>
            <input className="input grow" placeholder="e.g. What shoes go with a maroon kurta?" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn primary sm" style={{ height: 52 }} disabled={!q.trim()}>Ask</button>
          </form>
        </div>
      </div>

      <AskAiSheet open={ask === 'look'} onClose={() => setAsk(null)} prompt={lookPrompt(p, occLabel, s.aiLang)} photo={photo} title={`Ask AI · ${occLabel}`} />
      <AskAiSheet open={ask === 'q'} onClose={() => setAsk(null)} prompt={questionPrompt(p, q, s.aiLang)} title="Ask your stylist" />
    </div>
  );
}

function defaultOccasion(): Occasion {
  const d = new Date(); const day = d.getDay(); const h = d.getHours();
  if (day === 0 || day === 6) return h >= 17 ? 'party' : 'everyday';
  return h < 17 ? 'office' : 'date';
}
