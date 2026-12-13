import React, { useState } from 'react';
import { Bookmark, BookmarkCheck, Check, ExternalLink, Image as ImageIcon, MessageCircle, ShoppingBag, Sparkles, Wand2 } from 'lucide-react';
import { lookExplainPrompt } from '../lib/ai';
import { hairById } from '../data/hair';
import { ETHNIC_OCCASIONS } from '../data/rules';
import { imagesUrl, openExternal, pieceQuery, pinterestUrl, storesFor } from '../lib/shop';
import { useStore } from '../lib/store';
import { full } from '../lib/profile';
import type { Look, LookPiece } from '../lib/types';
import { AskAiSheet } from './AskAi';
import { hairPhoto, ProductPhoto } from './Photo';
import { Sheet, Sw, useToast } from './ui';

/** Flat-lay board of real product photos in the suggested colours. */
export function LookBoard({ look, compact }: { look: Look; compact?: boolean }) {
  const main = look.pieces.find((p) => p.slot === 'one') ?? look.pieces.find((p) => p.slot === 'top') ?? look.pieces[0];
  const others = look.pieces.filter((p) => p !== main && p.slot !== 'acc').slice(0, 2);
  const acc = look.pieces.filter((p) => p.slot === 'acc').slice(0, compact ? 3 : 4);
  return (
    <div className="board">
      <div className="main" style={{ minHeight: compact ? 170 : 220 }}>
        <ProductPhoto kind={main.kind} color={main.color.hex} />
        {main.owned && <span className="pill tl" style={{ position: 'absolute' }}><Check size={11} />Yours</span>}
      </div>
      {[0, 1].map((i) => (
        <div className="cell" key={i}>
          {others[i] ? <ProductPhoto kind={others[i].kind} color={others[i].color.hex} /> : <img src={hairPhoto(look.hair.id)} alt="" style={{ objectFit: 'cover' }} />}
          {others[i]?.owned && <span className="pill" style={{ position: 'absolute', top: 6, left: 6 }}><Check size={11} /></span>}
        </div>
      ))}
      {acc.length > 0 && <div className="accs">{acc.map((p, i) => <div key={i}><ProductPhoto kind={p.kind} color={p.color.hex} /></div>)}{others.length >= 2 && <div><img src={hairPhoto(look.hair.id)} alt="" style={{ objectFit: 'cover' }} /></div>}</div>}
    </div>
  );
}

export function LookCard({ look, onOpen, width }: { look: Look; onOpen: () => void; width?: number }) {
  return (
    <button onClick={onOpen} style={{ width: width ?? '100%', textAlign: 'left' }} className="stack">
      <LookBoard look={look} compact />
      <div className="row between" style={{ padding: '0 4px', gap: 8 }}>
        <div className="grow">
          <div style={{ fontWeight: 750 }}>{look.title}</div>
          <div className="tiny mute">{look.vibe} · {look.occasionLabel}</div>
        </div>
        <div className="row" style={{ gap: 3 }}>{look.palette.slice(0, 3).map((s) => <span key={s.hex} className="sw" style={{ width: 16, height: 16, background: s.hex, borderWidth: 1 }} />)}</div>
      </div>
    </button>
  );
}

export function ShopSheet({ piece, onClose, ethnic }: { piece: LookPiece | null; onClose: () => void; ethnic?: boolean }) {
  const { profile } = useStore();
  if (!piece || !profile) return null;
  const q = pieceQuery(profile.gender, piece.label);
  return (
    <Sheet open={!!piece} onClose={onClose} title="Shop this">
      <div className="item" style={{ marginBottom: 14 }}>
        <div className="thumb"><ProductPhoto kind={piece.kind} color={piece.color.hex} /></div>
        <div><div className="lbl">{piece.label}</div><div className="note">Searching “{q}”</div></div>
      </div>
      <div className="grid2">
        {storesFor(full(profile).budget, !!ethnic).map((st) => (
          <button key={st.id} className="btn ghost" style={{ justifyContent: 'flex-start' }} onClick={() => openExternal(st.url(q))}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: st.color }} />{st.name}<ExternalLink size={14} style={{ marginLeft: 'auto', opacity: .4 }} />
          </button>
        ))}
      </div>
      <div className="grid2" style={{ marginTop: 10 }}>
        <button className="btn soft" onClick={() => openExternal(imagesUrl(q))}><ImageIcon size={16} />Photos</button>
        <button className="btn soft" onClick={() => openExternal(pinterestUrl(q))}><ImageIcon size={16} />Pinterest</button>
      </div>
      <p className="tiny mute" style={{ marginTop: 12 }}>If the shopping app is on your phone, it opens straight in the app.</p>
    </Sheet>
  );
}

export function PieceRow({ p, onShop }: { p: LookPiece; onShop?: () => void }) {
  return (
    <div className="item">
      <div className="thumb"><ProductPhoto kind={p.kind} color={p.color.hex} /></div>
      <div className="grow">
        <div className="lbl">{p.label}</div>
        {p.owned ? <div className="note" style={{ color: 'var(--ok)' }}>✓ You own this</div> : p.note ? <div className="note">{p.note}</div> : <div className="row" style={{ gap: 6, marginTop: 4 }}><span className="sw" style={{ width: 14, height: 14, background: p.color.hex, borderWidth: 1 }} /><span className="tiny mute">{p.color.name}</span></div>}
      </div>
      {!p.owned && onShop && <button className="iconbtn" onClick={onShop} aria-label="Shop"><ShoppingBag size={17} /></button>}
    </div>
  );
}

export function LookDetail({ look, onClose, onTryOn }: { look: Look | null; onClose: () => void; onTryOn: (look: Look) => void }) {
  const s = useStore();
  const toast = useToast();
  const [shop, setShop] = useState<LookPiece | null>(null);
  const [ask, setAsk] = useState(false);
  if (!look || !s.profile) return null;
  const isSaved = s.saved.some((x) => x.id === look.id);
  const toggleSave = () => {
    s.set({ saved: isSaved ? s.saved.filter((x) => x.id !== look.id) : [look, ...s.saved].slice(0, 60) });
    toast(isSaved ? 'Removed from saved' : 'Look saved');
  };
  const woman = s.profile.gender === 'woman';
  const groups: { title: string; items: LookPiece[] }[] = [
    { title: 'Outfit', items: look.pieces.filter((p) => ['top', 'bottom', 'one', 'layer'].includes(p.slot)) },
    { title: 'Shoes', items: look.pieces.filter((p) => p.slot === 'shoes') },
    { title: woman ? 'Jewellery & bag' : 'Accessories', items: look.pieces.filter((p) => p.slot === 'acc') },
  ];
  const hair = hairById(look.hair.id);
  const ethnic = ETHNIC_OCCASIONS.includes(look.occasion);
  return (
    <>
      <Sheet open onClose={onClose}>
        <div className="eyebrow">{look.occasionLabel} · {look.vibe}</div>
        <div className="row between" style={{ margin: '4px 0 14px' }}>
          <h2 className="h2">{look.title}</h2>
          <button className="iconbtn" onClick={toggleSave} aria-label="Save look">{isSaved ? <BookmarkCheck size={19} color="var(--accent)" /> : <Bookmark size={19} />}</button>
        </div>
        <LookBoard look={look} />
        <div className="grid2" style={{ marginTop: 12 }}>
          <button className="btn primary" onClick={() => onTryOn(look)}><Wand2 size={18} />Try it on me</button>
          <button className="btn ghost" onClick={() => setAsk(true)}><MessageCircle size={18} />Ask AI</button>
        </div>
        <div className="section">
          <div className="section-head"><h3 className="h3">Colours</h3><span className="tiny mute">{look.metal.split(',')[0]}</span></div>
          <div className="row wrap">{look.palette.map((c) => <div key={c.hex} className="row" style={{ gap: 6 }}><Sw s={c} /><span className="small dim">{c.name}</span></div>)}</div>
        </div>
        {groups.map((g) => g.items.length ? (
          <div className="section" key={g.title}>
            <div className="section-head"><h3 className="h3">{g.title}</h3></div>
            <div className="stack" style={{ gap: 8 }}>{g.items.map((p, i) => <PieceRow key={i} p={p} onShop={() => setShop(p)} />)}</div>
          </div>
        ) : null)}
        <div className="section">
          <div className="section-head"><h3 className="h3">Hair & grooming</h3></div>
          <div className="item">
            <div className="thumb" style={{ width: 72, aspectRatio: '4/5' }}><img src={hairPhoto(look.hair.id)} alt="" style={{ objectFit: 'cover' }} /></div>
            <div className="grow"><div className="lbl">{hair?.name ?? look.hair.name}</div><div className="note">{look.hair.how}</div></div>
          </div>
          <div className="card flat small dim" style={{ marginTop: 8 }}><Sparkles size={14} color="var(--accent)" style={{ verticalAlign: -2, marginRight: 6 }} />{look.grooming}</div>
        </div>
        <div className="section">
          <div className="section-head"><h3 className="h3">Why it works for you</h3></div>
          <div className="stack" style={{ gap: 8 }}>{look.why.map((w, i) => <div key={i} className="row small" style={{ alignItems: 'flex-start' }}><span style={{ color: 'var(--accent)', fontWeight: 800 }}>•</span><span className="dim">{w}</span></div>)}</div>
        </div>
      </Sheet>
      <ShopSheet piece={shop} onClose={() => setShop(null)} ethnic={ethnic} />
      <AskAiSheet open={ask} onClose={() => setAsk(false)} prompt={lookExplainPrompt(full(s.profile), look, s.aiLang)} title="Ask AI about this look" />
    </>
  );
}
