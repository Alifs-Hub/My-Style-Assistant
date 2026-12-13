import React, { useState } from 'react';
import { Bookmark, BookmarkCheck, Check, ExternalLink, Image as ImageIcon, MessageCircle, ShoppingBag, Sparkles, Wand2 } from 'lucide-react';
import { lookExplainPrompt } from '../lib/ai';
import { hairById } from '../data/hair';
import { SKIN_TONES } from '../data/rules';
import { ETHNIC_OCCASIONS } from '../data/rules';
import { imagesUrl, openExternal, pieceQuery, pinterestUrl, storesFor } from '../lib/shop';
import { useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import type { Look, LookPiece } from '../lib/types';
import { AskAiSheet } from './AskAi';
import { GarmentArt } from './GarmentArt';
import { HairArt } from './HairArt';
import { Sheet, Sw, useToast } from './ui';

export function skinHex(skin?: string) { return SKIN_TONES.find((x) => x.id === skin)?.hex ?? '#C89A74'; }

/** Flat-lay "mood board" of a look. */
export function LookBoard({ look, compact }: { look: Look; compact?: boolean }) {
  const { profile } = useStore();
  const main = look.pieces.find((p) => p.slot === 'one') ?? look.pieces.find((p) => p.slot === 'top') ?? look.pieces[0];
  const others = look.pieces.filter((p) => p !== main && p.slot !== 'acc').slice(0, 3);
  const acc = look.pieces.filter((p) => p.slot === 'acc').slice(0, compact ? 4 : 6);
  const hair = hairById(look.hair.id);
  const cellSize = compact ? 62 : 76;
  return (
    <div className="board">
      <div className="board-grid">
        <div className="board-main">
          <GarmentArt kind={main.kind} color={main.color.hex} size={compact ? 140 : 168} />
          {main.owned && <span className="pill ok owned-dot"><Check size={11} />Yours</span>}
        </div>
        {others.slice(0, 2).map((p, i) => (
          <div className="board-cell" key={i}>
            <GarmentArt kind={p.kind} color={p.color.hex} size={cellSize} />
            {p.owned && <span className="pill ok owned-dot"><Check size={11} /></span>}
          </div>
        ))}
        {others.length < 2 && hair && <div className="board-cell"><HairArt art={hair.art} skin={skinHex(profile?.skin)} size={cellSize} /></div>}
      </div>
      <div className="board-acc">
        {others[2] && <div><GarmentArt kind={others[2].kind} color={others[2].color.hex} size={42} /></div>}
        {acc.map((p, i) => <div key={i}><GarmentArt kind={p.kind} color={p.color.hex} size={40} /></div>)}
        {others.length >= 2 && hair && <div><HairArt art={hair.art} skin={skinHex(profile?.skin)} size={46} /></div>}
      </div>
    </div>
  );
}

export function LookCard({ look, onOpen, width }: { look: Look; onOpen: () => void; width?: number }) {
  return (
    <button onClick={onOpen} style={{ width: width ?? '100%', textAlign: 'left' }} className="stack">
      <LookBoard look={look} compact />
      <div className="row between" style={{ padding: '0 4px' }}>
        <div className="grow">
          <div style={{ fontWeight: 700 }}>{look.title}</div>
          <div className="tiny mute">{look.vibe} · {look.occasionLabel}</div>
        </div>
        <div className="row" style={{ gap: 4 }}>{look.palette.slice(0, 3).map((s) => <span key={s.hex} className="sw" style={{ width: 16, height: 16, background: s.hex, borderWidth: 1 }} />)}</div>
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
      <div className="row" style={{ marginBottom: 14 }}>
        <div className="piece grow" style={{ border: 0, padding: 0, background: 'none' }}>
          <div className="art"><GarmentArt kind={piece.kind} color={piece.color.hex} size={52} /></div>
          <div><div className="lbl">{piece.label}</div><div className="note">Searching: “{q}”</div></div>
        </div>
      </div>
      <div className="grid2">
        {storesFor(profile.budget, !!ethnic).map((st) => (
          <button key={st.id} className="btn ghost" style={{ justifyContent: 'flex-start' }} onClick={() => openExternal(st.url(q))}>
            <span style={{ width: 12, height: 12, borderRadius: 4, background: st.color }} />{st.name}<ExternalLink size={14} style={{ marginLeft: 'auto', opacity: .5 }} />
          </button>
        ))}
      </div>
      <div className="grid2" style={{ marginTop: 10 }}>
        <button className="btn outline" onClick={() => openExternal(imagesUrl(q))}><ImageIcon size={16} />Photos</button>
        <button className="btn outline" onClick={() => openExternal(pinterestUrl(q))}><ImageIcon size={16} />Pinterest</button>
      </div>
      <p className="tiny mute" style={{ marginTop: 12 }}>If the shopping app is installed on your phone, it opens straight in the app.</p>
    </Sheet>
  );
}

export function LookDetail({ look, onClose, onTryOn }: { look: Look | null; onClose: () => void; onTryOn: (look: Look) => void }) {
  const s = useStore();
  const t = useT();
  const toast = useToast();
  const [shop, setShop] = useState<LookPiece | null>(null);
  const [ask, setAsk] = useState(false);
  if (!look || !s.profile) return null;
  const isSaved = s.saved.some((x) => x.id === look.id);
  const toggleSave = () => {
    s.set({ saved: isSaved ? s.saved.filter((x) => x.id !== look.id) : [look, ...s.saved].slice(0, 60) });
    toast(isSaved ? 'Removed from saved' : 'Look saved ✨');
  };
  const groups: { title: string; items: LookPiece[] }[] = [
    { title: t('outfit'), items: look.pieces.filter((p) => ['top', 'bottom', 'one', 'layer'].includes(p.slot)) },
    { title: s.profile.gender === 'woman' ? t('jewellery') : t('accessories'), items: look.pieces.filter((p) => p.slot === 'acc') },
    { title: t('shoes'), items: look.pieces.filter((p) => p.slot === 'shoes') },
  ];
  const hair = hairById(look.hair.id);
  const ethnic = ETHNIC_OCCASIONS.includes(look.occasion);
  return (
    <>
      <Sheet open onClose={onClose}>
        <div className="eyebrow">{look.occasionLabel} · {look.vibe}</div>
        <div className="row between" style={{ margin: '4px 0 14px' }}>
          <h2 className="display">{look.title}</h2>
          <button className="iconbtn" onClick={toggleSave} aria-label={t('saveLook')}>{isSaved ? <BookmarkCheck size={19} color="var(--gold)" /> : <Bookmark size={19} />}</button>
        </div>
        <LookBoard look={look} />
        <div className="grid2" style={{ marginTop: 12 }}>
          <button className="btn primary" onClick={() => onTryOn(look)}><Wand2 size={18} />{t('tryOnMe')}</button>
          <button className="btn ghost" onClick={() => setAsk(true)}><MessageCircle size={18} />{t('askAi')}</button>
        </div>

        <div className="section">
          <div className="section-head"><h3>{t('colours')}</h3><span className="tiny mute">{look.metal.split(',')[0]}</span></div>
          <div className="row wrap">{look.palette.map((c) => <div key={c.hex} className="row" style={{ gap: 6 }}><Sw s={c} /><span className="small dim">{c.name}</span></div>)}</div>
        </div>

        {groups.map((g) => g.items.length ? (
          <div className="section" key={g.title}>
            <div className="section-head"><h3>{g.title}</h3></div>
            <div className="stack" style={{ gap: 8 }}>
              {g.items.map((p, i) => (
                <div className="piece" key={i}>
                  <div className="art"><GarmentArt kind={p.kind} color={p.color.hex} size={50} /></div>
                  <div className="grow">
                    <div className="lbl">{p.label}</div>
                    {p.owned ? <div className="note" style={{ color: '#8fe3b2' }}>✓ {t('youOwn')}</div> : p.note ? <div className="note">{p.note}</div> : null}
                  </div>
                  {!p.owned && <button className="iconbtn" onClick={() => setShop(p)} aria-label={t('shop')}><ShoppingBag size={17} color="var(--gold)" /></button>}
                </div>
              ))}
            </div>
          </div>
        ) : null)}

        <div className="section">
          <div className="section-head"><h3>{t('hairstyle')}</h3></div>
          <div className="piece">
            <div className="art">{hair && <HairArt art={hair.art} skin={skinHex(s.profile.skin)} size={54} />}</div>
            <div className="grow"><div className="lbl">{look.hair.name}</div><div className="note">{look.hair.how}</div></div>
          </div>
          <div className="card flat small dim" style={{ marginTop: 8 }}><Sparkles size={14} color="var(--gold)" style={{ verticalAlign: -2, marginRight: 6 }} />{look.grooming}</div>
        </div>

        <div className="section">
          <div className="section-head"><h3>{t('whyItWorks')}</h3></div>
          <div className="stack" style={{ gap: 8 }}>{look.why.map((w, i) => <div key={i} className="row small" style={{ alignItems: 'flex-start' }}><span className="goldtext" style={{ fontWeight: 800 }}>✦</span><span className="dim">{w}</span></div>)}</div>
        </div>
      </Sheet>
      <ShopSheet piece={shop} onClose={() => setShop(null)} ethnic={ethnic} />
      <AskAiSheet open={ask} onClose={() => setAsk(false)} prompt={lookExplainPrompt(s.profile, look, s.aiLang)} title="Ask AI about this look" />
    </>
  );
}
