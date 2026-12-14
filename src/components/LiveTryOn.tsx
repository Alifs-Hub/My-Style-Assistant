import React, { useEffect, useRef, useState } from 'react';
import { Camera, Download, RefreshCcw } from 'lucide-react';
import type { FaceLandmarker, ImageSegmenter, NormalizedLandmark } from '@mediapipe/tasks-vision';
import { C, hexToRgb, paletteFor } from '../data/colors';
import { faceLandmarker, SEG, segmenter } from '../lib/vision';
import { useStore } from '../lib/store';
import { full } from '../lib/profile';
import type { Swatch } from '../lib/types';
import { Sw, useToast } from './ui';

type LiveMode = 'hair' | 'clothes' | 'jewellery' | 'glasses';
type Earring = 'jhumka' | 'hoop' | 'stud' | 'dangler' | 'none';

const HAIR_COLOURS: Swatch[] = [
  { name: 'Natural black', hex: '#1A1412' }, { name: 'Dark brown', hex: '#4A2C1D' }, { name: 'Chocolate', hex: '#6B3E26' }, { name: 'Burgundy', hex: '#6D1A36' },
  { name: 'Copper', hex: '#B5562B' }, { name: 'Caramel', hex: '#A9713A' }, { name: 'Honey blonde', hex: '#C9A06A' }, { name: 'Ash grey', hex: '#9EA3A8' }, { name: 'Blue black', hex: '#1B2340' }, { name: 'Rose pink', hex: '#C06C84' },
];

/**
 * Live camera try-on, all on the phone (no internet needed after first load):
 *  hair colour · clothes colour (real fabric folds kept) · earrings / bindi / nose pin / necklace · sunglasses.
 */
export function LiveTryOn() {
  const s = useStore(); const toast = useToast();
  const p = full(s.profile!);
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<LiveMode>('clothes');
  const [colour, setColour] = useState<Swatch>(pal.best[0]);
  const [hairColour, setHairColour] = useState<Swatch>(HAIR_COLOURS[3]);
  const [ear, setEar] = useState<Earring>(p.gender === 'woman' ? 'jhumka' : 'none');
  const [extras, setExtras] = useState({ bindi: false, nosepin: false, necklace: p.gender === 'woman', chain: p.gender === 'man' });
  const [metal, setMetal] = useState<Swatch>(pal.metalKey === 'silver' ? C.silver : C.gold);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [status, setStatus] = useState<'idle' | 'loading' | 'on' | 'error'>('idle');
  const [err, setErr] = useState('');
  const state = useRef({ mode, colour, hairColour, ear, extras, metal, facing });
  state.current = { mode, colour, hairColour, ear, extras, metal, facing };

  const start = async () => {
    setStatus('loading'); setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 720 }, height: { ideal: 960 } }, audio: false });
      const v = video.current!;
      v.srcObject = stream; await v.play();
      setStatus('on');
    } catch {
      setStatus('error'); setErr('Camera blocked. On iPhone: Settings → Safari → Camera → Allow, then reopen the app.');
    }
  };
  const stop = () => { const v = video.current; (v?.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop()); if (v) v.srcObject = null; };
  useEffect(() => () => stop(), []);
  useEffect(() => { if (status === 'on') { stop(); start(); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [facing]);

  // processing loop
  useEffect(() => {
    if (status !== 'on') return;
    let raf = 0, alive = true;
    let seg: ImageSegmenter | null = null, face: FaceLandmarker | null = null;
    const maskCanvas = document.createElement('canvas');
    let lastTs = 0;
    segmenter('VIDEO').then((x) => { seg = x; }).catch(() => setErr('Colour try-on is not supported on this phone.'));
    faceLandmarker('VIDEO').then((x) => { face = x; }).catch(() => setErr('Face tracking is not supported on this phone.'));

    const loop = () => {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      const v = video.current, c = canvas.current;
      if (!v || !c || v.readyState < 2 || !v.videoWidth) return;
      const W = Math.min(720, v.videoWidth), H = Math.round((W * v.videoHeight) / v.videoWidth);
      if (c.width !== W) { c.width = W; c.height = H; }
      const ctx = c.getContext('2d')!;
      const st = state.current;
      const mirror = st.facing === 'user';
      ctx.save();
      if (mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(v, 0, 0, W, H);
      const ts = Math.max(lastTs + 1, performance.now()); lastTs = ts;

      if ((st.mode === 'hair' || st.mode === 'clothes') && seg) {
        seg.segmentForVideo(v, ts, (r) => {
          const m = r.categoryMask; if (!m) return;
          const mw = m.width, mh = m.height; const data = m.getAsUint8Array();
          if (maskCanvas.width !== mw) { maskCanvas.width = mw; maskCanvas.height = mh; }
          const mctx = maskCanvas.getContext('2d')!;
          const img = mctx.createImageData(mw, mh);
          const target = st.mode === 'hair' ? SEG.hair : SEG.clothes;
          const [r0, g0, b0] = hexToRgb(st.mode === 'hair' ? st.hairColour.hex : st.colour.hex);
          for (let i = 0; i < data.length; i++) {
            if (data[i] === target) { const k = i * 4; img.data[k] = r0; img.data[k + 1] = g0; img.data[k + 2] = b0; img.data[k + 3] = 255; }
          }
          mctx.putImageData(img, 0, 0);
          // keep the real light & folds: take hue/saturation from the new colour, brightness from the camera
          ctx.filter = 'blur(2px)';
          ctx.globalCompositeOperation = 'color';
          ctx.globalAlpha = 0.92;
          ctx.drawImage(maskCanvas, 0, 0, W, H);
          ctx.globalCompositeOperation = 'soft-light';
          ctx.globalAlpha = st.mode === 'hair' ? 0.55 : 0.45;
          ctx.drawImage(maskCanvas, 0, 0, W, H);
          ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        });
      }
      if ((st.mode === 'jewellery' || st.mode === 'glasses') && face) {
        const r = face.detectForVideo(v, ts);
        const lm = r.faceLandmarks?.[0];
        if (lm) drawAccessories(ctx, lm, W, H, st);
      }
      ctx.restore();
    };
    loop();
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [status]);

  const snap = () => {
    const c = canvas.current; if (!c) return;
    const a = document.createElement('a'); a.href = c.toDataURL('image/jpeg', 0.9); a.download = `my-style-live-${Date.now()}.jpg`;
    document.body.appendChild(a); a.click(); a.remove(); toast('Saved');
  };

  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="stage" style={{ aspectRatio: 'auto', height: 'min(58vh, 120vw)' }}>
        <video ref={video} playsInline muted style={{ opacity: 0 }} />
        <canvas ref={canvas} />
        {status !== 'on' && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
            {status === 'loading' ? <div className="stack" style={{ alignItems: 'center' }}><div className="spinner" style={{ width: 40, height: 40 }} /><span className="small dim">Starting camera…</span></div>
              : <div className="stack" style={{ alignItems: 'center' }}><Camera size={48} color="var(--accent)" /><div className="small dim">{err || (p.gender === 'woman' ? 'Hair colour, clothes colour, earrings, bindi and sunglasses — live on your face.' : 'Hair colour, clothes colour, chain and sunglasses — live on your face.')}</div><button className="btn primary" onClick={start}>Start camera</button></div>}
          </div>
        )}
        {status === 'on' && (
          <div className="stage-ui row between">
            <button className="iconbtn" onClick={() => setFacing(facing === 'user' ? 'environment' : 'user')} aria-label="Flip"><RefreshCcw size={18} /></button>
            <button onClick={snap} aria-label="Save picture" style={{ width: 66, height: 66, borderRadius: '50%', border: '4px solid #fff', background: 'var(--accent)' }} />
            <button className="iconbtn" onClick={snap} aria-label="Download"><Download size={18} /></button>
          </div>
        )}
        {err && status === 'on' && <div className="tag" style={{ left: 12 }}>{err}</div>}
      </div>

      <div className="hscroll">
        {([['clothes', '👕 Clothes colour'], ['hair', '💇 Hair colour'], ['jewellery', p.gender === 'woman' ? '💎 Jewellery' : '⛓ Chain'], ['glasses', '🕶 Sunglasses']] as [LiveMode, string][]).map(([id, l]) => (
          <button key={id} className={`chip ${mode === id ? 'on' : ''}`} onClick={() => setMode(id)}>{l}</button>
        ))}
      </div>

      {mode === 'clothes' && <div className="card flat stack"><div className="eyebrow">Your best colours</div><div className="swatches">{[...pal.best.slice(0, 12), ...pal.neutrals.slice(0, 4)].map((c) => <Sw key={c.hex} s={c} sel={colour.hex === c.hex} onClick={() => setColour(c)} />)}</div><div className="tiny mute">See how {colour.name} looks near your face — with your real fabric folds.</div></div>}
      {mode === 'hair' && <div className="card flat stack"><div className="eyebrow">Hair colours</div><div className="swatches">{HAIR_COLOURS.map((c) => <Sw key={c.hex} s={c} sel={hairColour.hex === c.hex} onClick={() => setHairColour(c)} />)}</div><div className="tiny mute">{hairColour.name}. Tip: {p.undertone === 'warm' ? 'copper, caramel and chocolate flatter warm undertones.' : p.undertone === 'cool' ? 'burgundy, ash and blue-black flatter cool undertones.' : 'chocolate and burgundy suit neutral undertones.'}</div></div>}
      {mode === 'jewellery' && (
        <div className="card flat stack">
          {p.gender === 'woman' && <><div className="eyebrow">Earrings</div>
          <div className="row wrap">{(['jhumka', 'hoop', 'stud', 'dangler', 'none'] as Earring[]).map((e) => <button key={e} className={`chip sm ${ear === e ? 'on' : ''}`} onClick={() => setEar(e)}>{e === 'none' ? 'None' : e.charAt(0).toUpperCase() + e.slice(1)}</button>)}</div></>}
          <div className="eyebrow">{p.gender === 'woman' ? 'Extras' : 'Chain'}</div>
          <div className="row wrap">
            {p.gender === 'woman' && <button className={`chip sm ${extras.bindi ? 'on' : ''}`} onClick={() => setExtras({ ...extras, bindi: !extras.bindi })}>Bindi</button>}
            {p.gender === 'woman' && <button className={`chip sm ${extras.nosepin ? 'on' : ''}`} onClick={() => setExtras({ ...extras, nosepin: !extras.nosepin })}>Nose pin</button>}
            {p.gender === 'woman' && <button className={`chip sm ${extras.necklace ? 'on' : ''}`} onClick={() => setExtras({ ...extras, necklace: !extras.necklace })}>Necklace</button>}
            {p.gender === 'man' && <button className={`chip sm ${extras.chain ? 'on' : ''}`} onClick={() => setExtras({ ...extras, chain: !extras.chain })}>Chain</button>}
          </div>
          <div className="eyebrow">Metal</div>
          <div className="swatches">{[C.gold, C.silver, C.rosegold, C.oxidised].map((m) => <Sw key={m.hex} s={m} sel={metal.hex === m.hex} onClick={() => setMetal(m)} />)}</div>
        </div>
      )}
      {mode === 'glasses' && <div className="card flat small dim">Frames follow your face as you move. Best shape for a {p.face} face is shown in Home → {p.gender === 'woman' ? 'Jewellery' : 'Accessories'}.</div>}
      <div className="tiny mute" style={{ textAlign: 'center' }}>Live try-on runs fully on your phone — nothing is uploaded.</div>
    </div>
  );
}

/* ------------------------------------------------------------ drawing helpers */

function drawAccessories(ctx: CanvasRenderingContext2D, lm: NormalizedLandmark[], W: number, H: number, st: { mode: LiveMode; ear: Earring; extras: { bindi: boolean; nosepin: boolean; necklace: boolean; chain: boolean }; metal: Swatch }) {
  const P = (i: number) => ({ x: lm[i].x * W, y: lm[i].y * H });
  const faceW = Math.hypot(P(234).x - P(454).x, P(234).y - P(454).y);
  const metal = st.metal.hex;
  const grad = (x: number, y: number, r: number) => {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#FFF6D8'); g.addColorStop(0.35, metal); g.addColorStop(1, shadeHex(metal, -0.45));
    return g;
  };
  // head turn: hide the ear that is turned away
  const nose = P(1), L = P(234), R = P(454);
  const yaw = (nose.x - (L.x + R.x) / 2) / faceW;

  if (st.mode === 'glasses') {
    const a = P(33), b = P(263), eyeAng = Math.atan2(b.y - a.y, b.x - a.x);
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, span = Math.hypot(b.x - a.x, b.y - a.y);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(eyeAng);
    const lw = span * 0.62, lh = span * 0.42, gap = span * 0.12;
    ctx.fillStyle = 'rgba(15,15,18,0.82)'; ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(2, span * 0.05);
    for (const sgn of [-1, 1]) {
      const x = sgn * (gap / 2 + lw / 2);
      ctx.beginPath(); roundRect(ctx, x - lw / 2, -lh / 2, lw, lh, lh * 0.45); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = span * 0.02; ctx.beginPath(); ctx.moveTo(x - lw * 0.3, -lh * 0.2); ctx.lineTo(x - lw * 0.05, -lh * 0.32); ctx.stroke();
      ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(2, span * 0.05);
    }
    ctx.strokeStyle = '#C9A24A'; ctx.beginPath(); ctx.moveTo(-gap / 2, -lh * 0.15); ctx.quadraticCurveTo(0, -lh * 0.35, gap / 2, -lh * 0.15); ctx.stroke();
    ctx.restore();
    return;
  }

  // earrings at the ear lobes (approx. below the face edge points)
  const lobes = [{ p: { x: L.x + faceW * 0.02, y: P(132).y + faceW * 0.02 }, show: yaw < 0.18 }, { p: { x: R.x - faceW * 0.02, y: P(361).y + faceW * 0.02 }, show: yaw > -0.18 }];
  const s = faceW / 10;
  for (const { p, show } of lobes) {
    if (!show || st.ear === 'none') continue;
    ctx.save(); ctx.translate(p.x, p.y);
    if (st.ear === 'stud') { ctx.fillStyle = grad(0, 0, s * 0.45); ctx.beginPath(); ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2); ctx.fill(); }
    if (st.ear === 'hoop') { ctx.strokeStyle = metal; ctx.lineWidth = s * 0.22; ctx.beginPath(); ctx.arc(0, s * 1.1, s * 1.1, 0, Math.PI * 2); ctx.stroke(); }
    if (st.ear === 'dangler') { ctx.strokeStyle = metal; ctx.lineWidth = s * 0.1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 2); ctx.stroke(); ctx.fillStyle = grad(0, s * 2.6, s * 0.6); ctx.beginPath(); ctx.moveTo(0, s * 1.9); ctx.lineTo(s * 0.5, s * 2.6); ctx.lineTo(0, s * 3.4); ctx.lineTo(-s * 0.5, s * 2.6); ctx.closePath(); ctx.fill(); }
    if (st.ear === 'jhumka') {
      ctx.fillStyle = grad(0, 0, s * 0.4); ctx.beginPath(); ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = metal; ctx.lineWidth = s * 0.1; ctx.beginPath(); ctx.moveTo(0, s * 0.4); ctx.lineTo(0, s * 0.9); ctx.stroke();
      ctx.fillStyle = grad(0, s * 1.6, s * 1.1); ctx.beginPath(); ctx.moveTo(-s * 0.95, s * 2.2); ctx.quadraticCurveTo(-s * 0.95, s * 0.85, 0, s * 0.85); ctx.quadraticCurveTo(s * 0.95, s * 0.85, s * 0.95, s * 2.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F3EBD3'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * s * 0.28, s * 2.4, s * 0.13, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }
  if (st.extras.bindi) { const a = P(9), b = P(151); const x = a.x * 0.7 + b.x * 0.3, y = a.y * 0.7 + b.y * 0.3; ctx.fillStyle = '#B3122E'; ctx.beginPath(); ctx.arc(x, y, s * 0.28, 0, Math.PI * 2); ctx.fill(); }
  if (st.extras.nosepin) { const n = P(279); ctx.fillStyle = grad(n.x, n.y, s * 0.16); ctx.beginPath(); ctx.arc(n.x, n.y, s * 0.16, 0, Math.PI * 2); ctx.fill(); }
  if (st.extras.necklace || st.extras.chain) {
    const chin = P(152), faceH = Math.hypot(P(10).x - chin.x, P(10).y - chin.y);
    const top = chin.y + faceH * 0.32, w = faceW * (st.extras.chain ? 0.55 : 0.65);
    ctx.strokeStyle = metal; ctx.lineWidth = st.extras.chain ? s * 0.12 : s * 0.2;
    ctx.beginPath(); ctx.moveTo(chin.x - w, top); ctx.quadraticCurveTo(chin.x, top + faceH * (st.extras.chain ? 0.42 : 0.5), chin.x + w, top); ctx.stroke();
    if (st.extras.necklace) { const py = top + faceH * 0.25; ctx.fillStyle = grad(chin.x, py, s * 0.5); ctx.beginPath(); ctx.moveTo(chin.x, py - s * 0.4); ctx.lineTo(chin.x + s * 0.4, py + s * 0.2); ctx.lineTo(chin.x, py + s * 0.8); ctx.lineTo(chin.x - s * 0.4, py + s * 0.2); ctx.closePath(); ctx.fill(); }
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function shadeHex(hex: string, amt: number) {
  const [r, g, b] = hexToRgb(hex); const f = (v: number) => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
