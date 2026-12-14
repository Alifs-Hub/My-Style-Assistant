import React, { useMemo, useState } from 'react';
import { ChevronLeft, Copy, Image as ImageIcon, MapPin, PlayCircle, ScanFace, ShoppingBag, SlidersHorizontal, Wand2 } from 'lucide-react';
import { BEARDS, type Hairstyle } from '../data/hair';
import { FACE_SHAPES } from '../data/rules';
import { copyText } from '../lib/ai';
import { rankHair } from '../lib/engine';
import { full } from '../lib/profile';
import { imagesUrl, openExternal, pinterestUrl, salonUrl, STORES, youtubeUrl } from '../lib/shop';
import { useStore } from '../lib/store';
import type { HairLength, StyleTag } from '../lib/types';
import { hairPhoto } from '../components/Photo';
import { HairOnMeImg, HairOnMePanel } from '../components/HairOnMe';
import { QuestionFlow, type Answers, type Question } from '../components/Questions';
import { Sheet, useToast } from '../components/ui';

const ORDER: HairLength[] = ['buzz', 'short', 'medium', 'long', 'very-long'];
/** Typical finished length of each look. */
const RESULT_LEN: Record<string, HairLength | 'any'> = {
  buzz: 'buzz', crop: 'short', quiff: 'short', sidepart: 'short', slick: 'medium', fringe: 'short', curlytop: 'short', twoblock: 'medium', mullet: 'medium', 'long-m': 'long', 'bun-m': 'long',
  pixie: 'short', bob: 'short', lob: 'medium', layers: 'long', wolf: 'medium', curtain: 'long', 'curly-w': 'long', blunt: 'medium', waves: 'any', halfup: 'any', braid: 'any', 'bun-w': 'any', ponytail: 'any',
};
const VIBE_TAGS: Record<string, StyleTag[]> = { classic: ['classic', 'formal'], trendy: ['street', 'korean', 'party'], easy: ['minimal', 'sporty'], bold: ['party', 'street'], kstyle: ['korean'], traditional: ['ethnic'] };

export interface HairPrefs { goal: 'cut' | 'occasion' | 'both'; length: 'keep' | 'shorter' | 'much-shorter' | 'longer'; vibe: string[]; time: 'low' | 'medium' | 'high'; occasion?: string; concerns: string[] }

export function HairSection({ onBack, go, tryHair }: { onBack: () => void; go: (s: string) => void; tryHair: (name: string) => void }) {
  const s = useStore();
  const p = s.profile!;
  const prefs = s.hairPrefs;
  const [asking, setAsking] = useState(!prefs && !!p.analysis);
  const [open, setOpen] = useState<Hairstyle | null>(null);
  const [tab, setTab] = useState<'cut' | 'styling'>('cut');
  const needBasics = !p.face || !p.hairType || !p.hairLength;

  const questions: Question[] = [
    ...(needBasics ? [
      { id: 'face', kind: 'single', title: "What's your face shape?", sub: 'Not sure? Go back and use Face analysis — one selfie tells us.', layout: 'list', options: FACE_SHAPES.map((f) => ({ id: f.id, label: f.name, desc: f.desc })) } as Question,
      { id: 'hairType', kind: 'single', title: 'Your hair type', layout: 'grid', options: [{ id: 'straight', label: 'Straight', img: hairPhoto(p.gender === 'man' ? 'm-side-part' : 'w-blunt') }, { id: 'wavy', label: 'Wavy', img: hairPhoto(p.gender === 'man' ? 'm-long-flow' : 'w-lob') }, { id: 'curly', label: 'Curly', img: hairPhoto(p.gender === 'man' ? 'm-curly-fade' : 'w-curly') }, { id: 'coily', label: 'Very curly / coily', img: hairPhoto(p.gender === 'man' ? 'm-curly-fade' : 'w-curly') }] } as Question,
      { id: 'hairLength', kind: 'single', title: 'Your hair length now', layout: 'list', options: [{ id: 'buzz', label: 'Very short' }, { id: 'short', label: 'Short', desc: 'Above the ears / jaw' }, { id: 'medium', label: 'Medium', desc: 'Jaw to shoulders' }, { id: 'long', label: 'Long', desc: 'Past the shoulders' }, { id: 'very-long', label: 'Very long', desc: 'Mid-back or longer' }] } as Question,
    ] : []),
    { id: 'goal', kind: 'single', title: 'What are you looking for?', layout: 'grid', options: [
      { id: 'cut', label: 'A new haircut', desc: 'Something to ask my barber / stylist for', img: hairPhoto(p.gender === 'man' ? 'm-textured-crop' : 'w-butterfly') },
      { id: 'occasion', label: 'Hairstyle for an occasion', desc: 'Wedding, party, office…', img: hairPhoto(p.gender === 'man' ? 'm-wet-look' : 'w-half-up') },
      { id: 'both', label: 'Show me both', img: hairPhoto(p.gender === 'man' ? 'm-quiff' : 'w-curtain-bangs') },
    ] },
    { id: 'length', kind: 'single', title: 'How much length do you want to change?', layout: 'list', options: [
      { id: 'keep', label: 'Keep my length', desc: 'Just a better shape' }, { id: 'shorter', label: 'A little shorter' }, { id: 'much-shorter', label: 'Go much shorter', desc: 'A bold change' }, { id: 'longer', label: "I'm growing it longer", desc: 'Show styles to grow into' },
    ] },
    { id: 'vibe', kind: 'multi', title: 'Pick the vibe you like', sub: 'Choose one or more', layout: 'chips', options: [{ id: 'classic', label: 'Classic & neat' }, { id: 'trendy', label: 'Trendy' }, { id: 'easy', label: 'Low-effort' }, { id: 'bold', label: 'Bold statement' }, { id: 'kstyle', label: 'K-style' }, { id: 'traditional', label: 'Traditional' }] },
    { id: 'time', kind: 'single', title: 'Time you spend on hair daily', layout: 'list', options: [{ id: 'low', label: '2 minutes', desc: 'Wash and go' }, { id: 'medium', label: '5–10 minutes', desc: 'A little product, a quick blow-dry' }, { id: 'high', label: 'I enjoy styling', desc: 'Tools and products are fine' }] },
    { id: 'concerns', kind: 'multi', title: 'Any hair concerns?', sub: 'Optional — helps us pick cuts that work with them', layout: 'chips', min: 0, options: [{ id: 'frizz', label: 'Frizz' }, { id: 'thinning', label: 'Thinning / hair fall' }, { id: 'oily', label: 'Oily scalp' }, { id: 'dandruff', label: 'Dandruff' }, { id: 'grey', label: 'Greying' }, { id: 'dry', label: 'Dry / damaged' }] },
  ];

  const done = (a: Answers) => {
    const np = { ...p, ...(a.face ? { face: a.face as typeof p.face } : {}), ...(a.hairType ? { hairType: a.hairType as typeof p.hairType } : {}), ...(a.hairLength ? { hairLength: a.hairLength as HairLength } : {}), maintenance: a.time as typeof p.maintenance, hairConcerns: (a.concerns as string[]) ?? [] };
    s.set({ profile: np, hairPrefs: { goal: a.goal as HairPrefs['goal'], length: a.length as HairPrefs['length'], vibe: (a.vibe as string[]) ?? [], time: a.time as HairPrefs['time'], concerns: (a.concerns as string[]) ?? [] } });
    setTab(a.goal === 'occasion' ? 'styling' : 'cut');
    setAsking(false);
  };

  const fp = full(p);
  const ranked = useMemo(() => {
    if (!prefs) return [];
    const cur = ORDER.indexOf(fp.hairLength);
    return rankHair(fp, tab).map((r) => {
      let score = r.score;
      const res = RESULT_LEN[r.style.art] ?? 'any';
      if (res !== 'any' && tab === 'cut') {
        const ri = ORDER.indexOf(res);
        if (prefs.length === 'keep') score += ri === cur ? 18 : ri === cur - 1 ? 6 : ri > cur ? -40 : -14;
        if (prefs.length === 'shorter') score += ri === cur - 1 ? 18 : ri === cur ? 6 : ri > cur ? -40 : -6;
        if (prefs.length === 'much-shorter') score += ri <= cur - 2 ? 20 : ri === cur - 1 ? 8 : -20;
        if (prefs.length === 'longer') score += ri >= cur ? 16 : -20;
      }
      for (const v of prefs.vibe) if (VIBE_TAGS[v]?.some((t) => r.style.vibes.includes(t))) score += 8;
      return { ...r, score: Math.max(30, Math.min(98, Math.round(score))) };
    }).sort((a, b) => b.score - a.score);
  }, [prefs, fp, tab]);

  return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={onBack} aria-label="Back"><ChevronLeft size={20} /></button>
        <div className="grow"><div className="eyebrow">Hair</div><h1 className="h2">Hairstyles for you</h1></div>
        {prefs && <button className="iconbtn" onClick={() => setAsking(true)} aria-label="Change answers"><SlidersHorizontal size={18} /></button>}
      </div>
      {!p.analysis && prefs && (
        <button className="card tint row" style={{ width: '100%', textAlign: 'left', marginBottom: 14 }} onClick={() => go('face')}>
          <ScanFace size={26} color="var(--accent-ink)" /><div className="grow"><b>Get better matches</b><div className="small dim">Analyse a selfie — we detect face shape, hair type and length.</div></div>
        </button>
      )}
      {!prefs && !asking && (
        <div className="stack" style={{ gap: 12 }}>
          <div className="pcard" style={{ aspectRatio: '16/10' }}><img src={hairPhoto(p.gender === 'man' ? 'm-quiff' : 'w-butterfly')} alt="" /><div className="shade"><div className="t">Let's find your best hairstyle</div><div className="d">We match cuts to your face shape, hair type and the length you want</div></div></div>
          <button className="btn primary block" onClick={() => go('face')}><ScanFace size={18} />Use a selfie (recommended)</button>
          <button className="btn ghost block" onClick={() => setAsking(true)}>Answer a few questions instead</button>
        </div>
      )}
      {prefs && (
        <>
          <div className="row wrap small dim" style={{ marginBottom: 12 }}>
            <span className="pill">{fp.face} face</span><span className="pill">{fp.hairType}</span><span className="pill">{fp.hairLength.replace('-', ' ')} now</span>
            <span className="pill">{{ keep: 'keep length', shorter: 'a little shorter', 'much-shorter': 'much shorter', longer: 'growing longer' }[prefs.length]}</span>
          </div>
          <div className="row" style={{ marginBottom: 14 }}>
            <button className={`chip ${tab === 'cut' ? 'on' : ''}`} onClick={() => setTab('cut')}>Haircuts</button>
            <button className={`chip ${tab === 'styling' ? 'on' : ''}`} onClick={() => setTab('styling')}>Occasion styles</button>
          </div>
          <HairOnMePanel styles={ranked.map((r) => r.style)} go={go} />
          <div className="grid2">
            {ranked.map((r) => (
              <button key={r.style.id} className="pcard" style={{ aspectRatio: '4/5' }} onClick={() => setOpen(r.style)}>
                <HairOnMeImg id={r.style.id} fallback={hairPhoto(r.style.id)} alt={r.style.name} />
                <span className="pill dark tr">{r.score}% match</span>
                <div className="shade"><div className="t">{r.style.name}</div><div className="d">{r.growNeeded ? 'Grow out first' : r.reasons[0]}</div></div>
              </button>
            ))}
          </div>
          {p.gender === 'man' && (
            <div className="section">
              <div className="section-head"><h3 className="h3">Beard for your face</h3></div>
              <div className="stack" style={{ gap: 8 }}>{BEARDS.filter((b) => b.faces.includes(fp.face)).map((b) => <div key={b.id} className="item"><div className="grow"><div className="lbl">{b.name}</div><div className="note">{b.desc}</div></div></div>)}</div>
            </div>
          )}
          <button className="btn ghost block" style={{ marginTop: 18 }} onClick={() => openExternal(salonUrl(p.gender))}><MapPin size={16} />Find a salon near me</button>
        </>
      )}
      {asking && <QuestionFlow title="Hair" questions={questions} initial={prefs ? { ...prefs } : {}} onClose={() => setAsking(false)} onDone={done} />}
      <HairDetail h={open} onClose={() => setOpen(null)} onTry={(h) => { setOpen(null); tryHair(h.name); }} />
    </div>
  );
}

function HairDetail({ h, onClose, onTry }: { h: Hairstyle | null; onClose: () => void; onTry: (h: Hairstyle) => void }) {
  const s = useStore(); const toast = useToast();
  if (!h || !s.profile) return null;
  const p = full(s.profile);
  const r = rankHair(p).find((x) => x.style.id === h.id);
  const q = `${h.name} ${p.gender === 'man' ? 'men' : 'women'} hairstyle indian`;
  return (
    <Sheet open onClose={onClose}>
      <div className="pcard" style={{ aspectRatio: '4/5', maxHeight: '52vh' }}><HairOnMeImg id={h.id} fallback={hairPhoto(h.id)} alt={h.name} /><div className="shade"><div className="t" style={{ fontSize: 22 }}>{h.name}</div><div className="d">{h.kind === 'cut' ? 'Haircut' : 'Occasion styling'} · {h.maintenance} effort{h.trimWeeks ? ` · trim every ${h.trimWeeks} weeks` : ''}</div></div></div>
      <p className="dim">{h.desc}</p>
      {r && <div className="stack" style={{ gap: 6 }}>{r.reasons.map((x) => <div key={x} className="small"><span style={{ color: 'var(--accent)' }}>•</span> {x}</div>)}</div>}
      <div className="grid2" style={{ marginTop: 14 }}>
        <button className="btn primary" onClick={() => onTry(h)}><Wand2 size={17} />Try it on me</button>
        <button className="btn ghost" onClick={() => openExternal(imagesUrl(q))}><ImageIcon size={17} />More photos</button>
      </div>
      {h.ask !== '—' && (
        <div className="section">
          <div className="section-head"><h3 className="h3">{p.gender === 'man' ? 'Tell your barber' : 'Tell your stylist'}</h3><button className="btn sm ghost" onClick={async () => toast((await copyText(h.ask)) ? 'Copied' : 'Could not copy')}><Copy size={14} />Copy</button></div>
          <div className="card flat small" style={{ fontStyle: 'italic' }}>“{h.ask}”</div>
        </div>
      )}
      <div className="section"><div className="section-head"><h3 className="h3">Daily styling</h3></div><div className="card flat small dim">{h.style}</div></div>
      <div className="section"><div className="section-head"><h3 className="h3">Products</h3></div>
        <div className="row wrap">{h.products.map((x) => <button key={x} className="chip sm" onClick={() => openExternal(STORES.find((st) => st.id === 'amazon')!.url(x + (p.gender === 'man' ? ' men' : '')))}><ShoppingBag size={12} />{x}</button>)}</div>
      </div>
      <div className="grid2" style={{ marginTop: 16 }}>
        <button className="btn soft" onClick={() => openExternal(youtubeUrl(`${h.name} tutorial ${p.gender === 'man' ? 'men' : 'women'}`))}><PlayCircle size={16} />Tutorial</button>
        <button className="btn soft" onClick={() => openExternal(pinterestUrl(q))}><ImageIcon size={16} />Pinterest</button>
      </div>
    </Sheet>
  );
}

