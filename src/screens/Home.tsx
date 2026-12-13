import React, { useState } from 'react';
import { ChevronRight, MessageCircle, ScanFace } from 'lucide-react';
import { paletteFor } from '../data/colors';
import { questionPrompt } from '../lib/ai';
import { full } from '../lib/profile';
import { usePhoto, useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import { AskAiSheet } from '../components/AskAi';
import { coverPhoto } from '../components/Photo';
import { Sw } from '../components/ui';

export function Home({ go }: { go: (section: string) => void }) {
  const s = useStore();
  const t = useT();
  const p = s.profile!;
  const photo = usePhoto(p.photo);
  const [q, setQ] = useState('');
  const [ask, setAsk] = useState(false);
  const g = p.gender;
  const a = p.analysis;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const fp = full(p);
  const pal = paletteFor(fp.skin, fp.undertone, fp.avoidColors);
  const sections = [
    { id: 'hair', title: t('hairstyle'), sub: 'Cuts & occasion styles', img: coverPhoto(`cover-hair-${g}`) },
    { id: 'clothing', title: s.lang === 'en' ? 'Clothing' : t('outfit'), sub: 'Outfits & colour combos', img: coverPhoto(`cover-clothes-${g}`) },
    { id: 'jewellery', title: g === 'woman' ? t('jewellery').split(' &')[0] : t('accessories'), sub: g === 'woman' ? 'Earrings, bangles, more' : 'Watch, kada, chain', img: coverPhoto(`cover-jewellery-${g}`) },
    { id: 'shoes', title: t('shoes'), sub: 'Type & colour', img: coverPhoto(`cover-shoes-${g}`) },
  ];

  return (
    <div className="screen">
      <div className="topbar">
        <div className="grow"><div className="small mute">{greet}{p.name ? ',' : ''}</div><h1 className="h1">{p.name || 'Welcome'}</h1></div>
        <button className="avatar" onClick={() => go('me')} aria-label="Profile">{photo ? <img src={photo} alt="" /> : (p.name.charAt(0) || '☺')}</button>
      </div>

      {a ? (
        <button className="card row" style={{ width: '100%', textAlign: 'left', gap: 14 }} onClick={() => go('face')}>
          <div className="avatar" style={{ width: 56, height: 56 }}>{photo ? <img src={photo} alt="" /> : null}</div>
          <div className="grow">
            <div className="eyebrow">Your style profile</div>
            <div style={{ fontWeight: 750, textTransform: 'capitalize' }}>{fp.face} face · {fp.skin}, {fp.undertone}</div>
            <div className="row" style={{ gap: 4, marginTop: 6 }}>{pal.best.slice(0, 7).map((c) => <span key={c.hex} className="sw" style={{ width: 16, height: 16, background: c.hex, borderWidth: 1 }} />)}</div>
          </div>
          <ChevronRight size={18} color="var(--mute)" />
        </button>
      ) : (
        <button className="pcard" style={{ aspectRatio: '16/9' }} onClick={() => go('face')}>
          <img src={coverPhoto(`cover-face-${g}`)} alt="" />
          <span className="pill dark tl"><ScanFace size={12} />Start here</span>
          <div className="shade"><div className="t">Analyse my face & skin</div><div className="d">One selfie → face shape, skin tone, undertone, hair type & length</div></div>
        </button>
      )}

      <div className="section">
        <div className="section-head"><h2 className="h2">What shall we style?</h2></div>
        <div className="grid2">
          {sections.map((x) => (
            <button key={x.id} className="pcard" style={{ aspectRatio: '3/4' }} onClick={() => go(x.id)}>
              <img src={x.img} alt="" loading="lazy" />
              <div className="shade"><div className="t">{x.title}</div><div className="d">{x.sub}</div></div>
            </button>
          ))}
        </div>
      </div>

      <div className="section grid2">
        <button className="pcard" style={{ aspectRatio: '1' }} onClick={() => go('tryon')}><img src={coverPhoto(`cover-tryon-${g}`)} alt="" loading="lazy" /><div className="shade"><div className="t">{t('tryOnMe')}</div><div className="d">Gemini Nano Banana</div></div></button>
        <button className="pcard" style={{ aspectRatio: '1' }} onClick={() => go('wardrobe')}><img src={coverPhoto('cover-wardrobe')} alt="" loading="lazy" /><div className="shade"><div className="t">{t('tabWardrobe')}</div><div className="d">{s.wardrobe.length ? `${s.wardrobe.length} pieces` : 'Add what you own'}</div></div></button>
      </div>

      {a && (
        <div className="section">
          <div className="section-head"><h2 className="h2">{t('bestColours')}</h2><button className="link" onClick={() => go('face')}>Details</button></div>
          <div className="card flat"><div className="swatches">{pal.best.slice(0, 12).map((c) => <Sw key={c.hex} s={c} />)}</div><div className="tiny mute" style={{ marginTop: 10 }}>{pal.metal}</div></div>
        </div>
      )}

      <div className="section">
        <div className="card stack">
          <div className="row"><MessageCircle size={18} color="var(--accent)" /><h3 className="h3">Ask your stylist anything</h3></div>
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (q.trim()) setAsk(true); }}>
            <input className="input grow" placeholder="What shoes go with a maroon kurta?" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn primary sm" style={{ height: 52 }} disabled={!q.trim()}>Ask</button>
          </form>
        </div>
      </div>
      <AskAiSheet open={ask} onClose={() => setAsk(false)} prompt={questionPrompt(fp, q, s.aiLang)} title="Ask your stylist" />
    </div>
  );
}
