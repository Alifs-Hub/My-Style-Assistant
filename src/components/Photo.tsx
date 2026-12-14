import React, { useEffect, useRef, useState } from 'react';
import { hexToRgb } from '../data/colors';
import type { GarmentKind } from '../lib/types';

/**
 * Real AI-generated product photos (made for this app) — recoloured on the phone to the exact
 * suggested colour while keeping the fabric's light, folds and texture.
 */
const asset = (p: string) => new URL(p, document.baseURI).href;
/** Bump when the photo library changes so phones fetch the new pictures instead of cached ones. */
const IMG_V = 3;

const GARMENTS = new Set(['shirt', 'linen-shirt', 'overshirt', 'tshirt', 'polo', 'hoodie', 'sweatshirt', 'blazer', 'jacket', 'denim-jacket', 'nehru-jacket', 'kurta', 'short-kurta', 'sherwani', 'bandhgala', 'top', 'blouse', 'crop-top', 'kurti', 'shrug', 'cardigan', 'tank', 'jeans', 'chinos', 'trousers', 'shorts', 'joggers', 'cargo', 'churidar', 'veshti', 'skirt', 'palazzo', 'salwar', 'leggings', 'wide-pants', 'saree', 'lehenga', 'anarkali', 'dress', 'maxi-dress', 'jumpsuit', 'co-ord', 'suit-set', 'gown', 'dupatta', 'suit']);
const SHOES = new Set(['sneakers', 'sports-shoes', 'loafers', 'oxfords', 'derby', 'chelsea', 'boots', 'mojari', 'juttis', 'kolhapuri', 'sandals', 'slides', 'heels', 'block-heels', 'flats', 'wedges']);
const ALIAS: Partial<Record<GarmentKind, GarmentKind>> = { dhoti: 'veshti', pyjama: 'churidar', sharara: 'salwar', stole: 'stole' };
/** These keep their own colour (denim, white veshti, metal jewellery…). */
const NO_TINT = new Set(['jeans', 'denim-jacket', 'veshti', 'watch', 'sunglasses', 'bindi', 'gajra', 'jhumkas', 'chandbali', 'danglers', 'hoops', 'studs', 'bangles', 'bracelet', 'necklace', 'choker', 'maang-tikka', 'anklet', 'nose-pin', 'ring', 'kada', 'chain', 'brooch', 'clutch', 'potli', 'belt', 'pocket-square']);
const METALS: Record<string, 'gold' | 'silver' | 'rose' | 'oxidised'> = { '#C9A24A': 'gold', '#B9BEC5': 'silver', '#C98F7C': 'rose', '#6E6E6E': 'oxidised', '#B26A3C': 'rose' };

export function photoFor(kind: GarmentKind): string {
  const k = ALIAS[kind] ?? kind;
  if (GARMENTS.has(k)) return asset(`lib/garment/${k}.webp?v=${IMG_V}`);
  if (SHOES.has(k)) return asset(`lib/shoes/${k}.webp?v=${IMG_V}`);
  return asset(`lib/acc/${k}.webp?v=${IMG_V}`);
}
export const hairPhoto = (id: string) => asset(`lib/hair/${id}.webp?v=${IMG_V}`);
export const coverPhoto = (id: string) => asset(`lib/cover/${id}.webp?v=${IMG_V}`);

const cache = new Map<string, string>();
const imgCache = new Map<string, Promise<HTMLImageElement>>();
function loadImg(src: string) {
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(src)); i.src = src; }));
  return imgCache.get(src)!;
}

/** Background = near-white pixels connected to the border. Everything else is the product. */
function productMask(d: Uint8ClampedArray, w: number, h: number): Uint8Array {
  // grow the background from the image border, step by step, while neighbouring pixels stay similar
  // (handles soft wall gradients and floor shadows) and stay light
  const bg = new Uint8Array(w * h);
  const stack: number[] = [];
  const seed = (i: number) => { const k = i * 4; if (d[k] + d[k + 1] + d[k + 2] > 480) { bg[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  const near = (a: number, b: number) => { const p = a * 4, q = b * 4; return Math.abs(d[p] - d[q]) + Math.abs(d[p + 1] - d[q + 1]) + Math.abs(d[p + 2] - d[q + 2]) < 18 && d[q] + d[q + 1] + d[q + 2] > 420; };
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w, y = (i / w) | 0;
    const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
    for (const n of nb) if (n >= 0 && !bg[n] && near(i, n)) { bg[n] = 1; stack.push(n); }
  }
  return bg;
}

async function tinted(src: string, hex: string, metal: boolean): Promise<string> {
  const key = `${src}|${hex}`;
  if (cache.has(key)) return cache.get(key)!;
  const img = await loadImg(src);
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h);
  const d = data.data;
  const [tr, tg, tb] = hexToRgb(hex);
  if (metal) {
    // jewellery: shift gold to the chosen metal
    const kind = METALS[hex.toUpperCase()];
    for (let i = 0; i < d.length; i += 4) {
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
      if (sat < 40 || l > 245) continue;
      if (kind === 'silver' || kind === 'oxidised') { const v = kind === 'oxidised' ? l * 0.62 : Math.min(255, l * 1.08); d[i] = v; d[i + 1] = v * 1.01; d[i + 2] = v * 1.04; }
      else if (kind === 'rose') { d[i] = Math.min(255, l * 1.12); d[i + 1] = l * 0.86; d[i + 2] = l * 0.78; }
    }
  } else {
    const bg = productMask(d, w, h);
    // keep only the biggest object (the garment); props like plants or a second hanger stay untouched
    const lab = new Int32Array(w * h); let best = 0, bestSize = 0, id = 0;
    for (let s0 = 0; s0 < w * h; s0++) {
      if (bg[s0] || lab[s0]) continue;
      id++; let size = 0; const st = [s0]; lab[s0] = id;
      while (st.length) {
        const i = st.pop()!; size++;
        const x = i % w, y = (i / w) | 0;
        if (x > 0 && !bg[i - 1] && !lab[i - 1]) { lab[i - 1] = id; st.push(i - 1); }
        if (x < w - 1 && !bg[i + 1] && !lab[i + 1]) { lab[i + 1] = id; st.push(i + 1); }
        if (y > 0 && !bg[i - w] && !lab[i - w]) { lab[i - w] = id; st.push(i - w); }
        if (y < h - 1 && !bg[i + w] && !lab[i + w]) { lab[i + w] = id; st.push(i + w); }
      }
      if (size > bestSize) { bestSize = size; best = id; }
    }
    for (let i = 0; i < w * h; i++) if (lab[i] !== best) bg[i] = 1;
    // average brightness of the fabric = reference for mapping to the target colour
    let sum = 0, n = 0;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      if (bg[p]) continue;
      const sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
      if (sat > 45) continue;
      sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++;
    }
    const ref = n ? sum / n : 150;
    const tl = 0.299 * tr + 0.587 * tg + 0.114 * tb;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      if (bg[p]) continue;
      const sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
      if (sat > 45) continue; // keep gold zari, coloured trims
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (l > 238 && tl < 200) continue; // keep white soles / lining
      const f = l / ref; // shading factor (folds, light)
      // shading in a curve so dark colours keep their highlights and light colours keep their shadows
      const mix = (t: number) => (f <= 1 ? t * f : t + (255 - t) * (f - 1) * 0.9);
      d[i] = mix(tr); d[i + 1] = mix(tg); d[i + 2] = mix(tb);
    }
  }
  ctx.putImageData(data, 0, 0);
  const url = c.toDataURL('image/webp', 0.86);
  cache.set(key, url);
  return url;
}

export function ProductPhoto({ kind, color, alt, className, style }: { kind: GarmentKind; color?: string; alt?: string; className?: string; style?: React.CSSProperties }) {
  const src = photoFor(kind);
  const k = ALIAS[kind] ?? kind;
  const metal = !!color && !!METALS[color.toUpperCase()] && NO_TINT.has(k);
  const tint = !!color && (!NO_TINT.has(k) || metal);
  const [url, setUrl] = useState<string | null>(tint && color ? cache.get(`${src}|${color}`) ?? null : src);
  const [failed, setFailed] = useState(false);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    if (!tint || !color) { setUrl(src); return; }
    tinted(src, color, metal).then((u) => live.current && setUrl(u)).catch(() => live.current && setFailed(true));
    return () => { live.current = false; };
  }, [src, color, tint, metal]);
  if (failed) return <div className={className} style={{ ...style, display: 'grid', placeItems: 'center', background: color ?? '#eee', borderRadius: 12 }} />;
  return url ? <img src={url} alt={alt ?? kind} className={className} style={style} loading="lazy" onError={() => setFailed(true)} /> : <div className={`skeleton ${className ?? ''}`} style={{ ...style, width: '100%', height: '100%' }} />;
}
