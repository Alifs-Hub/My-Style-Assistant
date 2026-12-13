/**
 * Photo analysis: face shape (with the measurements that decide it), skin tone + undertone,
 * hair type + length. Runs on the phone (MediaPipe) and, when available, double-checks with AI:
 * the person's free Google key, or Claude when the app is opened inside claude.ai.
 */
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { Analysis, FaceShape, HairLength, HairType, SkinDepth, Undertone } from './types';
import { faceLandmarker, faceShapeFrom, loadImg, SEG, segmenter, skinFrom } from './vision';
import { geminiText } from './gemini';

export interface Landmarks { lm: NormalizedLandmark[]; w: number; h: number }

const FACE_TEXT: Record<FaceShape, string> = {
  oval: 'Oval — balanced proportions, slightly longer than wide with a softly rounded jaw. Most styles suit you.',
  round: 'Round — width and length are close, with full cheeks and a soft jawline. Height on top and length below the chin lengthen the face.',
  square: 'Square — a strong, wide jaw about as wide as the forehead. Soft texture and curves balance the angles.',
  heart: 'Heart — a wider forehead tapering to a narrower chin. Volume near the jaw and side-swept fringes balance it.',
  oblong: 'Oblong — clearly longer than wide with straight sides. Fringes and width at the sides shorten the face.',
  diamond: 'Diamond — cheekbones are the widest point, with a narrower forehead and chin. Fringes and chin-level volume balance it.',
};
export const faceText = (f: FaceShape) => FACE_TEXT[f];

function explainFace(r: { ratio: number; jaw: number; fore: number; chin: number }): string[] {
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  return [
    `Face length is ${r.ratio.toFixed(2)}× its width ${r.ratio > 1.55 ? '(long — oblong range)' : r.ratio < 1.3 ? '(short — round/square range)' : '(balanced — oval range)'}.`,
    `Jaw is ${pct(r.jaw)} of your cheekbone width — ${r.jaw > 0.9 ? 'wide and strong' : r.jaw > 0.82 ? 'moderately defined' : 'soft and tapered'}.`,
    `Forehead is ${pct(r.fore)} of cheekbone width — ${r.fore > 0.95 ? 'as wide as the cheekbones' : r.fore < 0.8 ? 'narrower than the cheekbones' : 'slightly narrower than the cheekbones'}.`,
    `Chin width is ${pct(r.chin)} of cheekbone width — ${r.chin < 0.3 ? 'pointed' : r.chin > 0.42 ? 'broad' : 'rounded'}.`,
  ];
}

function hairFromMask(mask: Uint8Array, mw: number, mh: number, lm: NormalizedLandmark[], img: HTMLImageElement): { length: HairLength; type: HairType; sure: boolean; why: string } {
  let count = 0, bottom = 0, faceCount = 0;
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const v = mask[y * mw + x];
    if (v === SEG.hair) { count++; if (y > bottom) bottom = y; }
    if (v === SEG.face) faceCount++;
  }
  const chinY = lm[152].y * mh, topY = lm[10].y * mh, faceH = Math.max(1, chinY - topY);
  const rel = (bottom - chinY) / faceH;
  const ratio = count / Math.max(1, faceCount);
  let length: HairLength;
  if (ratio < 0.18) length = 'buzz';
  else if (rel < -0.2) length = 'short';
  else if (rel < 0.35) length = 'medium';
  else if (rel < 1.3 && bottom < mh - 3) length = 'long';
  else length = bottom >= mh - 3 ? 'long' : 'very-long';

  // texture: how "busy" the hair looks (curls) and how jagged its outline is
  const c = document.createElement('canvas'); c.width = mw; c.height = mh;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, mw, mh);
  const d = ctx.getImageData(0, 0, mw, mh).data;
  const lum = (i: number) => 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  let lap = 0, n = 0, edge = 0;
  for (let y = 1; y < mh - 1; y++) for (let x = 1; x < mw - 1; x++) {
    const i = y * mw + x;
    if (mask[i] !== SEG.hair) continue;
    const L = 4 * lum(i) - lum(i - 1) - lum(i + 1) - lum(i - mw) - lum(i + mw);
    lap += Math.abs(L); n++;
    if (mask[i - 1] !== SEG.hair || mask[i + 1] !== SEG.hair || mask[i - mw] !== SEG.hair || mask[i + mw] !== SEG.hair) edge++;
  }
  const texture = n ? lap / n : 0;
  const rough = count ? edge / Math.sqrt(count) : 0;
  let type: HairType = 'straight';
  if (texture > 26 || rough > 9) type = 'curly';
  else if (texture > 17 || rough > 6.5) type = 'wavy';
  if (texture > 34 && rough > 11) type = 'coily';
  const sure = count > 800 && (texture < 12 || texture > 30);
  const why = `Hair reaches ${rel < -0.2 ? 'above the jaw' : rel < 0.35 ? 'around the jaw/neck' : rel < 1.3 ? 'past the shoulders' : 'well below the shoulders'}; texture looks ${type}.`;
  return { length, type, sure, why };
}

export interface DeviceResult { found: boolean; face?: FaceShape; ratios?: Analysis['ratios']; faceWhy: string[]; skin?: SkinDepth; undertone?: Undertone; skinHex?: string; hairType?: HairType; hairLength?: HairLength; hairSure: boolean; hairWhy?: string; marks?: Landmarks }

export async function analyzeOnDevice(dataUrl: string): Promise<DeviceResult> {
  const img = await loadImg(dataUrl);
  const fl = await faceLandmarker('IMAGE');
  const res = fl.detect(img);
  const lm = res.faceLandmarks?.[0];
  if (!lm) return { found: false, faceWhy: [], hairSure: false };
  const w = img.naturalWidth, h = img.naturalHeight;
  const { shape, ratios } = faceShapeFrom(lm, w, h);
  const s = skinFrom(img, lm, w, h);
  const out: DeviceResult = {
    found: true, face: shape, faceWhy: explainFace(ratios as { ratio: number; jaw: number; fore: number; chin: number }),
    ratios: { lengthToWidth: ratios.ratio, jawToCheek: ratios.jaw, foreheadToCheek: ratios.fore, chinToCheek: ratios.chin },
    skin: s.skin, undertone: s.undertone, skinHex: s.hex, hairSure: false, marks: { lm, w, h },
  };
  try {
    const seg = await segmenter('IMAGE');
    const r = seg.segment(img);
    const m = r.categoryMask;
    if (m) {
      const hr = hairFromMask(m.getAsUint8Array(), m.width, m.height, lm, img);
      out.hairLength = hr.length; out.hairType = hr.type; out.hairSure = hr.sure; out.hairWhy = hr.why;
      m.close();
    }
  } catch { /* hair stays unknown → we ask */ }
  return out;
}

/* ------------------------------------------------------------ AI double-check */

const AI_PROMPT = `You are a professional image consultant. Analyse this photo of a person for a styling app in India.
Return ONLY JSON:
{"face":"oval|round|square|heart|oblong|diamond","faceWhy":["2-3 short reasons based on visible features: length vs width, jawline, forehead, cheekbones, chin"],
"skin":"fair|light|wheatish|dusky|brown|deep","undertone":"warm|cool|neutral","skinWhy":"one short sentence",
"hairType":"straight|wavy|curly|coily","hairLength":"buzz|short|medium|long|very-long","hairNow":"2-4 word name of the current hairstyle","hairSure":true|false,
"notes":"one friendly sentence"}
Use Indian skin-tone words (wheatish, dusky). Judge undertone from skin, not lighting. Set hairSure false if hair is tied up, covered or not clearly visible.`;

interface AiResult { face?: FaceShape; faceWhy?: string[]; skin?: SkinDepth; undertone?: Undertone; skinWhy?: string; hairType?: HairType; hairLength?: HairLength; hairNow?: string; hairSure?: boolean; notes?: string }

function parseJson(t: string): AiResult | null {
  const m = t.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]) as AiResult; } catch { return null; }
}

type SampleFn = ((input: string, opts?: { images?: Blob[]; modelTier?: string }) => Promise<{ text: string }>) & { limits?: () => Promise<{ images?: boolean }> };
let samplePromise: Promise<SampleFn | null> | null = null;
/** Claude, when the app runs inside claude.ai (artifact preview). */
export function claudeSample(): Promise<SampleFn | null> {
  const w = window as unknown as { claude?: { use: (n: string) => Promise<unknown> } };
  if (!w.claude?.use) return Promise.resolve(null);
  if (!samplePromise) samplePromise = Promise.race([w.claude.use('sample') as Promise<SampleFn | null>, new Promise<null>((r) => setTimeout(() => r(null), 8000))]).catch(() => null);
  return samplePromise;
}

async function dataUrlToBlob(d: string) { return (await fetch(d)).blob(); }

export async function analyzeWithAi(dataUrl: string, aiKey: string | null): Promise<AiResult | null> {
  if (aiKey) {
    try { const r = parseJson(await geminiText(aiKey, AI_PROMPT, dataUrl, true)); if (r) return r; } catch { /* fall through */ }
  }
  const sample = await claudeSample();
  if (sample) {
    try {
      const lim = sample.limits ? await sample.limits() : { images: true };
      if (lim.images) {
        const r = await sample(AI_PROMPT, { images: [await dataUrlToBlob(dataUrl)], modelTier: 'default' });
        return parseJson(r.text);
      }
    } catch { /* ignore */ }
  }
  return null;
}

export async function analyzePhoto(dataUrl: string, aiKey: string | null, onStage?: (s: string) => void): Promise<{ analysis: Analysis; marks?: Landmarks; found: boolean }> {
  onStage?.('Finding your face…');
  let dev: DeviceResult = { found: false, faceWhy: [], hairSure: false };
  try { dev = await analyzeOnDevice(dataUrl); } catch { /* models not available here */ }
  onStage?.(dev.found ? 'Measuring face proportions & skin…' : 'Asking AI to look at your photo…');
  const ai = await analyzeWithAi(dataUrl, aiKey).catch(() => null);
  const found = dev.found || !!ai?.face;
  const source: Analysis['source'] = dev.found && ai ? 'mixed' : ai ? (aiKey ? 'google' : 'claude') : 'device';
  const analysis: Analysis = {
    source,
    face: dev.face ?? ai?.face,
    faceWhy: dev.found ? dev.faceWhy : ai?.faceWhy ?? [],
    ratios: dev.ratios,
    skin: ai?.skin ?? dev.skin,
    undertone: ai?.undertone ?? dev.undertone,
    skinHex: dev.skinHex,
    skinWhy: ai?.skinWhy ?? (dev.skinHex ? 'Measured from your cheeks and forehead; lighting can shift it a little.' : undefined),
    hairType: ai?.hairType ?? dev.hairType,
    hairLength: ai?.hairLength ?? dev.hairLength,
    hairNow: ai?.hairNow,
    hairSure: ai ? ai.hairSure !== false : dev.hairSure,
    notes: ai?.notes,
    at: Date.now(),
  };
  // When AI and measurements disagree on face shape, keep the AI's call but show the measurements.
  if (ai?.face && dev.face && ai.face !== dev.face) { analysis.face = ai.face; analysis.faceWhy = [...(ai.faceWhy ?? []), ...dev.faceWhy.slice(0, 2)]; }
  return { analysis, marks: dev.marks, found };
}

/** Draw the measured lines on the selfie so people can see what was analysed. */
export async function drawMeasurements(dataUrl: string, marks: Landmarks): Promise<string> {
  const img = await loadImg(dataUrl);
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  const P = (i: number) => [marks.lm[i].x * c.width, marks.lm[i].y * c.height] as const;
  const lw = Math.max(1.5, Math.abs(marks.lm[454].x - marks.lm[234].x) * c.width / 110);
  // face outline
  const oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10];
  ctx.strokeStyle = 'rgba(94,234,212,.9)'; ctx.lineWidth = lw; ctx.setLineDash([lw * 3, lw * 2]);
  ctx.beginPath(); oval.forEach((i, k) => { const [x, y] = P(i); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
  ctx.setLineDash([]);
  const line = (a: number, b: number, col: string, label: string) => {
    const [x1, y1] = P(a), [x2, y2] = P(b);
    ctx.strokeStyle = col; ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    for (const [x, y] of [[x1, y1], [x2, y2]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, lw * 2.2, 0, Math.PI * 2); ctx.fill(); }
    const fs = Math.max(11, Math.abs(P(454)[0] - P(234)[0]) / 9);
    ctx.font = `700 ${fs}px system-ui, sans-serif`;
    const tx = Math.max(x1, x2) + lw * 4, ty = (y1 + y2) / 2 + fs / 3;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; const tw = ctx.measureText(label).width; ctx.fillRect(tx - 4, ty - fs, tw + 8, fs * 1.3);
    ctx.fillStyle = '#fff'; ctx.fillText(label, tx, ty);
  };
  line(54, 284, '#f9a8d4', 'Forehead');
  line(234, 454, '#fde047', 'Cheekbones');
  line(172, 397, '#93c5fd', 'Jaw');
  line(10, 152, '#5eead4', 'Length');
  // crop to the head so the measurements are easy to see
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
  for (const m of marks.lm) { x0 = Math.min(x0, m.x); y0 = Math.min(y0, m.y); x1 = Math.max(x1, m.x); y1 = Math.max(y1, m.y); }
  const fw = (x1 - x0) * c.width, fh = (y1 - y0) * c.height;
  const cw = Math.min(c.width, fw * 2.4), ch = Math.min(c.height, Math.max(fh * 2.0, cw * 1.15));
  const cx = Math.max(0, Math.min(c.width - cw, (x0 + x1) / 2 * c.width - cw / 2));
  const cy = Math.max(0, Math.min(c.height - ch, (y0 + y1) / 2 * c.height - ch / 2));
  const out = document.createElement('canvas'); out.width = Math.round(cw); out.height = Math.round(ch);
  out.getContext('2d')!.drawImage(c, cx, cy, cw, ch, 0, 0, cw, ch);
  return out.toDataURL('image/jpeg', 0.9);
}
