/**
 * On-device vision (free, private, works offline after the first load): Google MediaPipe running in the browser.
 *  - Face landmarks → face shape + skin tone + undertone from a selfie, and anchor points for live earrings/glasses.
 *  - Multiclass selfie segmentation → hair / clothes masks for live colour try-on.
 * Everything is loaded only when first needed (≈ 35 MB, cached after that).
 */
import type { FaceLandmarker, ImageSegmenter, NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { FaceShape, SkinDepth, Undertone } from './types';

const base = () => new URL('./', document.baseURI).href;
let visionMod: typeof import('@mediapipe/tasks-vision') | null = null;
let fileset: unknown = null;

async function vision() {
  if (!visionMod) visionMod = await import('@mediapipe/tasks-vision');
  if (!fileset) fileset = await visionMod.FilesetResolver.forVisionTasks(base() + 'mediapipe');
  return { mod: visionMod, fs: fileset as Parameters<typeof visionMod.FaceLandmarker.createFromOptions>[0] };
}

type Mode = 'IMAGE' | 'VIDEO';
const faces: Partial<Record<Mode, Promise<FaceLandmarker>>> = {};
const segs: Partial<Record<Mode, Promise<ImageSegmenter>>> = {};

async function withGpuFallback<T>(make: (delegate: 'GPU' | 'CPU') => Promise<T>): Promise<T> {
  try { return await make('GPU'); } catch { return make('CPU'); }
}

export function faceLandmarker(mode: Mode = 'IMAGE') {
  return (faces[mode] ??= vision().then(({ mod, fs }) => withGpuFallback((delegate) => mod.FaceLandmarker.createFromOptions(fs, {
    baseOptions: { modelAssetPath: base() + 'models/face_landmarker.task', delegate },
    runningMode: mode, numFaces: 1, outputFaceBlendshapes: false,
  }))));
}
export function segmenter(mode: Mode = 'VIDEO') {
  return (segs[mode] ??= vision().then(({ mod, fs }) => withGpuFallback((delegate) => mod.ImageSegmenter.createFromOptions(fs, {
    baseOptions: { modelAssetPath: base() + 'models/selfie_multiclass_256x256.tflite', delegate },
    runningMode: mode, outputCategoryMask: true, outputConfidenceMasks: false,
  }))));
}
/** Multiclass categories: 0 background, 1 hair, 2 body-skin, 3 face-skin, 4 clothes, 5 others (accessories). */
export const SEG = { bg: 0, hair: 1, body: 2, face: 3, clothes: 4, other: 5 } as const;

/* ------------------------------------------------------------ selfie analysis */

const d = (a: NormalizedLandmark, b: NormalizedLandmark, w: number, h: number) => Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);

export function faceShapeFrom(lm: NormalizedLandmark[], w: number, h: number): { shape: FaceShape; ratios: Record<string, number> } {
  const L = d(lm[10], lm[152], w, h) * 1.12; // landmark 10 sits a little below the hairline
  const W = d(lm[234], lm[454], w, h);
  const J = d(lm[172], lm[397], w, h);
  const F = d(lm[54], lm[284], w, h);
  const C = d(lm[148], lm[377], w, h);
  const ratio = L / W, jaw = J / W, fore = F / W, chin = C / W;
  let shape: FaceShape;
  if (ratio > 1.55) shape = 'oblong';
  else if (fore < 0.78 && jaw < 0.8 && ratio > 1.25) shape = 'diamond';
  else if (fore > jaw * 1.08 && chin < 0.36) shape = 'heart';
  else if (ratio < 1.3) shape = jaw > 0.86 ? 'square' : 'round';
  else shape = jaw > 0.9 ? 'square' : 'oval';
  return { shape, ratios: { ratio, jaw, fore, chin } };
}

function srgbToLab(r: number, g: number, b: number) {
  const f = (c: number) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const R = f(r), G = f(g), B = f(b);
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = (v: number) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  return { L: 116 * t(Y) - 16, a: 500 * (t(X) - t(Y)), b: 200 * (t(Y) - t(Z)) };
}

export function skinFrom(img: CanvasImageSource, lm: NormalizedLandmark[], w: number, h: number): { skin: SkinDepth; undertone: Undertone; hex: string } {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const pts = [50, 280, 101, 330, 151, 9, 205, 425];
  const rad = Math.max(3, Math.round(d(lm[234], lm[454], w, h) / 30));
  let r = 0, g = 0, b = 0, n = 0;
  for (const i of pts) {
    const x = Math.round(lm[i].x * w), y = Math.round(lm[i].y * h);
    const data = ctx.getImageData(Math.max(0, x - rad), Math.max(0, y - rad), rad * 2, rad * 2).data;
    for (let k = 0; k < data.length; k += 4) {
      const lum = 0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2];
      if (lum < 30 || lum > 245) continue; // skip shadows / glare
      r += data[k]; g += data[k + 1]; b += data[k + 2]; n++;
    }
  }
  if (!n) return { skin: 'wheatish', undertone: 'neutral', hex: '#C89A74' };
  r /= n; g /= n; b /= n;
  const lab = srgbToLab(r, g, b);
  // phone cameras over-expose faces a little, so the bands sit higher than studio Lab values
  const skin: SkinDepth = lab.L > 76 ? 'fair' : lab.L > 69 ? 'light' : lab.L > 61 ? 'wheatish' : lab.L > 52 ? 'dusky' : lab.L > 42 ? 'brown' : 'deep';
  const hue = (Math.atan2(lab.b, lab.a) * 180) / Math.PI;
  const undertone: Undertone = hue > 60 ? 'warm' : hue < 50 ? 'cool' : 'neutral';
  const hex = '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  return { skin, undertone, hex };
}

export interface SelfieLocal { found: boolean; face?: FaceShape; skin?: SkinDepth; undertone?: Undertone; skinHex?: string }

export async function analyzeSelfie(dataUrl: string): Promise<SelfieLocal> {
  const img = await loadImg(dataUrl);
  const fl = await faceLandmarker('IMAGE');
  const res = fl.detect(img);
  const lm = res.faceLandmarks?.[0];
  if (!lm) return { found: false };
  const w = img.naturalWidth, h = img.naturalHeight;
  const { shape } = faceShapeFrom(lm, w, h);
  const s = skinFrom(img, lm, w, h);
  return { found: true, face: shape, skin: s.skin, undertone: s.undertone, skinHex: s.hex };
}

export function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image')); i.src = src; });
}

/** Most common non-background colour in the middle of a garment photo (simple k-means). */
export async function dominantColor(dataUrl: string): Promise<string> {
  const img = await loadImg(dataUrl);
  const S = 64; const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const side = Math.min(img.naturalWidth, img.naturalHeight) * 0.6;
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, S, S);
  const data = ctx.getImageData(0, 0, S, S).data;
  const px: number[][] = [];
  for (let i = 0; i < data.length; i += 4) px.push([data[i], data[i + 1], data[i + 2]]);
  let cents = [px[0], px[Math.floor(px.length / 3)], px[Math.floor((2 * px.length) / 3)], px[px.length - 1]].map((p) => [...p]);
  let counts = [0, 0, 0, 0];
  for (let it = 0; it < 8; it++) {
    const sums = cents.map(() => [0, 0, 0]); counts = [0, 0, 0, 0];
    for (const p of px) {
      let bi = 0, bd = Infinity;
      cents.forEach((c2, i) => { const dd = (p[0] - c2[0]) ** 2 + (p[1] - c2[1]) ** 2 + (p[2] - c2[2]) ** 2; if (dd < bd) { bd = dd; bi = i; } });
      sums[bi][0] += p[0]; sums[bi][1] += p[1]; sums[bi][2] += p[2]; counts[bi]++;
    }
    cents = sums.map((s, i) => (counts[i] ? s.map((v) => v / counts[i]) : cents[i]));
  }
  const best = counts.indexOf(Math.max(...counts));
  return '#' + cents[best].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Downscale a picked/captured photo (phones give 12 MP; AI limits are ~5 MB). */
export async function shrink(file: Blob | string, max = 1280, quality = 0.86): Promise<string> {
  const src = typeof file === 'string' ? file : await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
  const img = await loadImg(src);
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality);
}
