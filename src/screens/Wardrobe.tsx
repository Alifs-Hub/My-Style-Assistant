import React, { useMemo, useState } from 'react';
import { MessageCircle, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { ALL_SWATCHES, nearestName } from '../data/colors';
import { OCCASIONS } from '../data/outfits';
import { KIND_NAMES, WARDROBE_KINDS, kindName, shoppingGaps, styleWardrobe } from '../lib/engine';
import { wardrobePrompt } from '../lib/ai';
import { geminiGarment } from '../lib/gemini';
import { deletePhoto, savePhoto, usePhoto, useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import { full } from '../lib/profile';
import type { GarmentKind, LookPiece, Occasion, Swatch, WardrobeItem } from '../lib/types';
import { dominantColor } from '../lib/vision';
import { ProductPhoto } from '../components/Photo';
import { ShopSheet } from '../components/Look';
import { AskAiSheet } from '../components/AskAi';
import { PhotoButtons, Sheet, Sw, useToast } from '../components/ui';

function ItemThumb({ item, size = 96 }: { item: WardrobeItem; size?: number }) {
  const src = usePhoto(item.photo);
  return (
    <div style={{ width: '100%', aspectRatio: '1', borderRadius: 16, background: '#fff', border: '1px solid var(--line)', display: 'grid', placeItems: 'center', overflow: 'hidden', position: 'relative' }}>
      {src ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <ProductPhoto kind={item.kind} color={item.color.hex} />}
      <span className="sw" style={{ position: 'absolute', bottom: 6, right: 6, width: 18, height: 18, background: item.color.hex, borderWidth: 2 }} />
    </div>
  );
}

export function Wardrobe() {
  const s = useStore(); const t = useT(); const toast = useToast();
  const p = full(s.profile!);
  const [adding, setAdding] = useState(false);
  const [occ, setOcc] = useState<Occasion>('everyday');
  const [filter, setFilter] = useState('All');
  const [shop, setShop] = useState<LookPiece | null>(null);
  const [ask, setAsk] = useState(false);
  const [view, setView] = useState<WardrobeItem | null>(null);
  const outfits = useMemo(() => styleWardrobe(p, s.wardrobe, occ), [p, s.wardrobe, occ]);
  const gaps = useMemo(() => shoppingGaps(p, s.wardrobe), [p, s.wardrobe]);
  const groups = WARDROBE_KINDS[p.gender];
  const shown = filter === 'All' ? s.wardrobe : s.wardrobe.filter((w) => groups.find((g) => g.group === filter)?.kinds.includes(w.kind));

  const remove = (w: WardrobeItem) => { deletePhoto(w.photo); s.set({ wardrobe: s.wardrobe.filter((x) => x.id !== w.id) }); setView(null); toast('Removed'); };

  return (
    <div className="screen">
      <div className="topbar">
        <div className="grow"><div className="eyebrow">{s.wardrobe.length} pieces</div><h1 className="h1">My wardrobe</h1></div>
        <button className="btn primary sm" onClick={() => setAdding(true)}><Plus size={16} />{t('addItem')}</button>
      </div>

      {s.wardrobe.length === 0 ? (
        <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 26 }}>
          <div className="row" style={{ gap: 6 }}>{(['shirt', 'jeans', 'sneakers'] as GarmentKind[]).map((k, i) => <div key={k} className="thumb" style={{ width: 84 }}><ProductPhoto kind={p.gender === 'woman' && i === 0 ? 'kurti' : k} color={['#0E7C74', '#3E5C86', '#F7F7F4'][i]} /></div>)}</div>
          <p className="dim" style={{ margin: 0 }}>{t('wardrobeEmpty')}</p>
          <button className="btn primary" onClick={() => setAdding(true)}><Plus size={17} />{t('addItem')}</button>
        </div>
      ) : (
        <>
          <div className="hscroll" style={{ marginBottom: 10 }}>{['All', ...groups.map((g) => g.group)].map((g) => <button key={g} className={`chip sm ${filter === g ? 'on' : ''}`} onClick={() => setFilter(g)}>{g}</button>)}</div>
          <div className="grid3">{shown.map((w) => <button key={w.id} onClick={() => setView(w)} style={{ textAlign: 'left' }}><ItemThumb item={w} size={72} /><div className="tiny dim" style={{ marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.color.name} {kindName(w.kind)}</div></button>)}</div>
        </>
      )}

      <div className="section">
        <div className="section-head"><h2 className="h2">{t('styleMyWardrobe')}</h2><button className="link" onClick={() => setAsk(true)}>{t('askAi')} ›</button></div>
        <div className="hscroll">{OCCASIONS.map((o) => <button key={o.id} className={`chip sm ${occ === o.id ? 'on' : ''}`} onClick={() => setOcc(o.id)}>{o.emoji} {o.label}</button>)}</div>
        <div className="stack" style={{ marginTop: 10 }}>
          {outfits.length === 0 && <div className="card flat small dim">{s.wardrobe.length ? 'Add a few more tops, bottoms or ethnic sets that suit this occasion — or see “Buy next” below.' : 'Add your clothes first.'}</div>}
          {outfits.map((o, i) => (
            <div key={i} className="card flat">
              <div className="row between" style={{ marginBottom: 10 }}><b>Outfit {i + 1}</b><span className="pill">{o.note}</span></div>
              <div className="row" style={{ gap: 8, overflowX: 'auto' }}>
                {o.items.map((w) => <div key={w.id} style={{ width: 76, flex: 'none' }}><ItemThumb item={w} size={56} /></div>)}
                {o.buy.map((b, j) => (
                  <button key={j} style={{ width: 76, flex: 'none' }} onClick={() => setShop(b)}>
                    <div style={{ width: '100%', aspectRatio: '1', borderRadius: 16, border: '1.5px dashed var(--accent)', display: 'grid', placeItems: 'center', position: 'relative' }}>
                      <ProductPhoto kind={b.kind} color={b.color.hex} />
                      <span className="pill" style={{ position: 'absolute', bottom: 4, fontSize: 9, padding: '1px 6px' }}>BUY</span>
                    </div>
                  </button>
                ))}
              </div>
              {o.buy.length > 0 && <div className="tiny mute" style={{ marginTop: 8 }}>Complete it with: {o.buy.map((b) => b.label).join(', ')}</div>}
            </div>
          ))}
        </div>
      </div>

      {gaps.length > 0 && (
        <div className="section">
          <div className="section-head"><h2 className="h2">{t('buyNext')}</h2><span className="tiny mute">most outfits per rupee</span></div>
          <div className="stack" style={{ gap: 8 }}>
            {gaps.slice(0, 6).map((g, i) => (
              <div key={i} className="item">
                <div className="thumb"><ProductPhoto kind={g.kind} color={g.color.hex} /></div>
                <div className="grow"><div className="lbl">{g.label}</div><div className="note">Works with most of what you own</div></div>
                <button className="iconbtn" onClick={() => setShop(g)} aria-label="Shop"><ShoppingBag size={17} color="var(--accent)" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      <AddItem open={adding} onClose={() => setAdding(false)} />
      <ShopSheet piece={shop} onClose={() => setShop(null)} />
      <AskAiSheet open={ask} onClose={() => setAsk(false)} prompt={wardrobePrompt(p, s.wardrobe, OCCASIONS.find((o) => o.id === occ)?.label ?? occ, s.aiLang)} title="Ask AI · My wardrobe" />
      <Sheet open={!!view} onClose={() => setView(null)} title={view ? `${view.color.name} ${kindName(view.kind)}` : ''}>
        {view && <div className="stack"><ItemThumb item={view} size={160} />{view.note && <div className="dim small">{view.note}</div>}<button className="btn ghost block" onClick={() => remove(view)}><Trash2 size={16} />Remove</button></div>}
      </Sheet>
      <MessageCircle size={0} />
    </div>
  );
}

function AddItem({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore(); const t = useT(); const toast = useToast();
  const p = s.profile!;
  const [photo, setPhoto] = useState<string | null>(null);
  const [kind, setKind] = useState<GarmentKind | null>(null);
  const [color, setColor] = useState<Swatch | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const groups = WARDROBE_KINDS[p.gender];
  const reset = () => { setPhoto(null); setKind(null); setColor(null); setNote(''); };
  const onPhoto = async (d: string) => {
    setPhoto(d); setBusy(true);
    try { setColor(nearestName(await dominantColor(d))); } catch { /* ignore */ }
    if (s.aiKey) {
      try {
        const g = await geminiGarment(s.aiKey, d, groups.flatMap((x) => x.kinds));
        if (g.kind && groups.some((x) => x.kinds.includes(g.kind!))) setKind(g.kind);
        if (g.color && /^#[0-9a-f]{6}$/i.test(g.color)) setColor({ name: g.colorName ? cap(g.colorName) : nearestName(g.color).name, hex: g.color.toUpperCase() });
        if (g.note) setNote(g.note);
      } catch { /* manual pick */ }
    }
    setBusy(false);
  };
  const save = async () => {
    if (!kind || !color) return;
    const ref = photo ? await savePhoto(photo) : null;
    s.set({ wardrobe: [{ id: `w${Date.now().toString(36)}`, kind, color, photo: ref, note: note.trim() || undefined, addedAt: Date.now() }, ...s.wardrobe] });
    toast(`${color.name} ${kindName(kind)} added`);
    reset(); onClose();
  };
  return (
    <Sheet open={open} onClose={() => { reset(); onClose(); }} title={t('addItem')}>
      <div className="stack" style={{ gap: 16 }}>
        <div className="row" style={{ gap: 12 }}>
          <div style={{ width: 110, height: 110, borderRadius: 18, background: 'var(--surface2)', overflow: 'hidden', display: 'grid', placeItems: 'center', flex: 'none', position: 'relative' }}>
            {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : kind && color ? <ProductPhoto kind={kind} color={color.hex} /> : <Sparkles color="var(--accent)" />}
            {busy && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,.5)' }}><div className="spinner" /></div>}
          </div>
          <div className="grow stack" style={{ gap: 8 }}>
            <div className="small dim">Snap it on a plain surface — we pick the colour{s.aiKey ? ' and type' : ''} for you. Photo is optional.</div>
            <PhotoButtons small onPhoto={onPhoto} labels={{ camera: 'Camera', upload: 'Gallery' }} />
          </div>
        </div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>What is it?</div>
          {groups.map((g) => (
            <div key={g.group} style={{ marginBottom: 8 }}>
              <div className="tiny mute" style={{ marginBottom: 4 }}>{g.group}</div>
              <div className="row wrap" style={{ gap: 6 }}>{g.kinds.map((k) => <button key={k} className={`chip sm ${kind === k ? 'on' : ''}`} onClick={() => setKind(k)}>{cap(KIND_NAMES[k] ?? k.replace(/-/g, ' '))}</button>)}</div>
            </div>
          ))}
        </div>
        <div>
          <div className="row between" style={{ marginBottom: 8 }}><div className="eyebrow">Colour</div>{color && <span className="small"><span className="sw" style={{ width: 14, height: 14, background: color.hex, display: 'inline-block', verticalAlign: -2, marginRight: 6 }} />{color.name}</span>}</div>
          <div className="swatches">{ALL_SWATCHES.map((c) => <Sw key={c.hex} s={c} sel={color?.hex === c.hex} onClick={() => setColor(c)} />)}</div>
        </div>
        <input className="input" placeholder="Note (optional): fabric, brand, print…" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn primary block" disabled={!kind || !color || busy} onClick={save}>{t('save')}</button>
      </div>
    </Sheet>
  );
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
