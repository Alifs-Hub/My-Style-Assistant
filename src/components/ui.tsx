import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, ChevronLeft, ImagePlus, X } from 'lucide-react';
import { shrink } from '../lib/vision';
import type { Swatch } from '../lib/types';

/* ------------------------------------------------------------ toast */
const ToastCtx = createContext<(msg: string) => void>(() => {});
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number>(0);
  const show = useCallback((m: string) => { setMsg(m); clearTimeout(timer.current); timer.current = window.setTimeout(() => setMsg(null), 2600); }, []);
  return <ToastCtx.Provider value={show}>{children}{msg && createPortal(<div className="toast" role="status">{msg}</div>, document.body)}</ToastCtx.Provider>;
}
export const useToast = () => useContext(ToastCtx);

/* ------------------------------------------------------------ sheet */
export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: React.ReactNode; title?: string }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true">
        <div className="grab" />
        {title && <div className="row between" style={{ marginBottom: 12 }}><h2 className="display">{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>}
        {children}
      </div>
    </>,
    document.body,
  );
}

export function TopBar({ title, onBack, right, eyebrow }: { title?: React.ReactNode; onBack?: () => void; right?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="topbar">
      {onBack ? <button className="iconbtn" onClick={onBack} aria-label="Back"><ChevronLeft size={20} /></button> : null}
      <div className="grow" style={{ textAlign: onBack ? 'center' : 'left' }}>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        {title && <h1 className="display" style={{ fontSize: onBack ? 24 : 34 }}>{title}</h1>}
      </div>
      {right ?? (onBack ? <div style={{ width: 42 }} /> : null)}
    </div>
  );
}

export function Stepper({ value, onChange, min, max, step = 1, format }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; format?: (v: number) => string }) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(Math.max(min, value - step))} aria-label="Less">−</button>
      <span className="v">{format ? format(value) : value}</span>
      <button onClick={() => onChange(Math.min(max, value + step))} aria-label="More">+</button>
    </div>
  );
}

export function Sw({ s, size, sel, onClick }: { s: Swatch; size?: 'lg'; sel?: boolean; onClick?: () => void }) {
  const El = onClick ? 'button' : 'div';
  return <El className={`sw ${size ?? ''} ${sel ? 'sel' : ''}`} style={{ background: s.hex }} title={s.name} onClick={onClick} aria-label={s.name} />;
}

export function Chips<T extends string>({ options, value, onChange, multi }: { options: { id: T; label: string }[]; value: T | T[]; onChange: (v: T | T[]) => void; multi?: boolean }) {
  const on = (id: T) => (Array.isArray(value) ? value.includes(id) : value === id);
  return (
    <div className="row wrap">
      {options.map((o) => (
        <button key={o.id} className={`chip ${on(o.id) ? 'on' : ''}`} onClick={() => {
          if (multi && Array.isArray(value)) onChange(value.includes(o.id) ? value.filter((x) => x !== o.id) : [...value, o.id]);
          else onChange(o.id);
        }}>{o.label}</button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ photo picking: gallery, phone camera, in-app camera */

export function usePhotoPicker(onPhoto: (dataUrl: string) => void) {
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const [inApp, setInApp] = useState(false);
  const handle = async (f?: File | null) => { if (f) onPhoto(await shrink(f)); };
  const inputs = (
    <>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      <input ref={camRef} type="file" accept="image/*" capture="user" hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      {inApp && <CameraCapture onClose={() => setInApp(false)} onShot={(d) => { setInApp(false); onPhoto(d); }} />}
    </>
  );
  const touch = typeof window !== 'undefined' && (navigator.maxTouchPoints > 0);
  return {
    inputs,
    upload: () => fileRef.current?.click(),
    // Phones: the native camera app (best quality). Desktop: in-app webcam.
    camera: () => (touch ? camRef.current?.click() : setInApp(true)),
    liveCamera: () => setInApp(true),
  };
}

export function PhotoButtons({ onPhoto, labels, small }: { onPhoto: (d: string) => void; labels: { camera: string; upload: string }; small?: boolean }) {
  const p = usePhotoPicker(onPhoto);
  return (
    <div className={small ? 'stack' : 'grid2'} style={small ? { gap: 8 } : undefined}>
      {p.inputs}
      <button className={`btn primary ${small ? 'sm' : ''}`} onClick={p.camera}><Camera size={18} />{labels.camera}</button>
      <button className={`btn ghost ${small ? 'sm' : ''}`} onClick={p.upload}><ImagePlus size={18} />{labels.upload}</button>
    </div>
  );
}

export function CameraCapture({ onShot, onClose, facing = 'user' }: { onShot: (d: string) => void; onClose: () => void; facing?: 'user' | 'environment' }) {
  const vid = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState('');
  const [face, setFace] = useState(facing);
  useEffect(() => {
    let stream: MediaStream | null = null;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
        if (vid.current) { vid.current.srcObject = stream; await vid.current.play().catch(() => {}); }
      } catch { setErr('Camera not available. Allow camera access in your browser settings, or upload a photo instead.'); }
    })();
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, [face]);
  const shoot = async () => {
    const v = vid.current; if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    const ctx = c.getContext('2d')!;
    if (face === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(v, 0, 0);
    onShot(await shrink(c.toDataURL('image/jpeg', 0.92)));
  };
  return createPortal(
    <>
      <div className="scrim" />
      <div className="sheet" style={{ paddingTop: 16 }}>
        <div className="stage">
          <video ref={vid} playsInline muted className={face === 'user' ? 'mirror' : ''} />
          {err && <div className="empty" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{err}</div>}
          <div className="stage-ui row between">
            <button className="iconbtn" onClick={onClose} aria-label="Close"><X size={18} /></button>
            <button onClick={shoot} aria-label="Take photo" style={{ width: 72, height: 72, borderRadius: '50%', border: '4px solid #fff', background: 'var(--goldgrad)' }} />
            <button className="iconbtn" onClick={() => setFace(face === 'user' ? 'environment' : 'user')} aria-label="Flip camera">⟲</button>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}

/** Before/after slider. */
export function Compare({ before, after }: { before: string; after: string }) {
  const [x, setX] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const move = (clientX: number) => { const r = ref.current!.getBoundingClientRect(); setX(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100))); };
  return (
    <div className="compare" ref={ref} onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); move(e.clientX); }} onPointerMove={(e) => e.buttons && move(e.clientX)}>
      <img src={after} alt="After" />
      <img src={before} alt="Before" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <div className="knob" style={{ left: `${x}%` }} />
      <span className="tag" style={{ left: 12 }}>BEFORE</span>
      <span className="tag" style={{ right: 12, color: 'var(--gold-hi)' }}>AFTER</span>
    </div>
  );
}

/** Very small markdown renderer for AI answers. */
export function Md({ text }: { text: string }) {
  const lines = text.split('\n');
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) { out.push(<ul key={out.length}>{list.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>); list = []; } };
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p));
  for (const raw of lines) {
    const l = raw.trim();
    if (/^[-*•]\s+/.test(l)) { list.push(l.replace(/^[-*•]\s+/, '')); continue; }
    flush();
    if (!l) continue;
    if (/^#{1,4}\s/.test(l)) out.push(<h3 key={out.length} style={{ margin: '12px 0 6px', color: 'var(--gold-hi)' }}>{l.replace(/^#+\s/, '')}</h3>);
    else if (/^[A-Z][A-Z /&]{2,}:/.test(l)) { const [k, ...v] = l.split(':'); out.push(<p key={out.length}><strong>{k}:</strong>{inline(v.join(':'))}</p>); }
    else out.push(<p key={out.length}>{inline(l)}</p>);
  }
  flush();
  return <div className="md">{out}</div>;
}
