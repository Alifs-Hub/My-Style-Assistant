/**
 * Free Google AI key route: each person makes their own free key at aistudio.google.com/apikey.
 * The app talks to Google directly from the phone — no server, no cost to the app owner.
 * The key never leaves the phone (and is never put into backups).
 */
import type { FaceShape, GarmentKind, HairLength, HairType, SkinDepth, Undertone } from './types';

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
export class GeminiError extends Error {}

interface ModelList { models?: { name: string; supportedGenerationMethods?: string[] }[] }
let modelCache: { key: string; text: string; image: string | null; images: string[] } | null = null;

async function call<T>(key: string, path: string, init?: RequestInit, timeoutMs = 90000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { ...init, signal: ctrl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key.trim() } });
  } catch {
    throw new GeminiError('No internet, or Google did not answer. Check your connection and try again.');
  } finally { clearTimeout(timer); }
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } } & T;
  if (!res.ok) {
    const msg = json.error?.message ?? '';
    if (res.status === 400 && /api key/i.test(msg)) throw new GeminiError('That Google AI key is not valid. Copy it again from aistudio.google.com and paste it in AI setup.');
    if (res.status === 403) throw new GeminiError('Google refused this key. Make sure you copied the whole key.');
    if (res.status === 429) throw new GeminiError(/quota|limit: 0|free_tier/i.test(msg) ? 'Free Google keys cannot create photos (Google only allows that on paid keys). Use the Gemini app instead — it is free there.' : 'Free Google AI limit reached for now. Wait a minute and try again.');
    throw new GeminiError(`Google AI error: ${msg || res.status}`);
  }
  return json;
}

async function models(key: string) {
  if (modelCache?.key === key) return modelCache;
  const r = await call<ModelList>(key, '/models?pageSize=200', { method: 'GET' });
  const names = (r.models ?? []).filter((m) => m.supportedGenerationMethods?.includes('generateContent')).map((m) => m.name.replace(/^models\//, ''));
  const ver = (n: string) => parseFloat(n.match(/^gemini-([\d.]+)/)?.[1] ?? '0');
  const text = names.filter((n) => /^gemini-[\d.]+-flash/.test(n) && !/(image|tts|audio|live|embedding|thinking|computer)/.test(n))
    .sort((a, b) => (ver(b) * 100 - (/(preview|exp)/.test(b) ? 50 : 0) - (/lite/.test(b) ? 20 : 0)) - (ver(a) * 100 - (/(preview|exp)/.test(a) ? 50 : 0) - (/lite/.test(a) ? 20 : 0)))[0] ?? 'gemini-flash-latest';
  // photo editing: prefer the newest *flash* image model (free keys usually have quota there), then others
  const iscore = (n: string) => (/flash/.test(n) ? 1000 : 0) + ver(n) * 100 - (/(preview|exp)/.test(n) ? 5 : 0);
  const images = names.filter((n) => /^gemini-.*image/.test(n) && !/generation-exp$/.test(n)).sort((a, b) => iscore(b) - iscore(a));
  const image = images[0] ?? null;
  modelCache = { key, text, image, images };
  return modelCache;
}

export interface KeyCheck { text: string; image: string | null; imageOk: boolean; imageWhy: string }

/** Checks the key for real: one short answer, and whether this key may create photos (free keys usually may not). */
export async function testKey(key: string): Promise<KeyCheck> {
  modelCache = null;
  const m = await models(key);
  await call<GenResp>(key, `/models/${m.text}:generateContent`, { method: 'POST', body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the word OK.' }] }], generationConfig: { maxOutputTokens: 5 } }) }, 30000);
  const probe = await canMakeImages(key);
  return { text: m.text, image: probe.model, imageOk: probe.ok, imageWhy: probe.why };
}

/** Free Google keys have no quota for the photo-editing models; paid (billing) keys do. */
export async function canMakeImages(key: string): Promise<{ ok: boolean; model: string | null; why: string }> {
  const m = await models(key);
  if (!m.images.length) return { ok: false, model: null, why: 'no photo model on this key' };
  for (const model of m.images.slice(0, 3)) {
    try {
      await call<GenResp>(key, `/models/${model}:generateContent`, { method: 'POST', body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the word OK. Do not draw anything.' }] }], generationConfig: { responseModalities: ['TEXT'] } }) }, 30000);
      return { ok: true, model, why: '' };
    } catch (e) {
      if (!(e instanceof GeminiError) || !/quota|limit|refused/i.test(e.message)) return { ok: false, model, why: e instanceof Error ? e.message : 'unknown' };
    }
  }
  return { ok: false, model: m.images[0], why: 'free key — Google gives no photo quota' };
}

type Part = { text?: string; inline_data?: { mime_type: string; data: string }; inlineData?: { mimeType: string; data: string } };
interface GenResp { candidates?: { content?: { parts?: Part[] }; finishReason?: string; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[]; promptFeedback?: { blockReason?: string } }

const toInline = (dataUrl: string): Part => {
  const [head, data] = dataUrl.split(',');
  return { inline_data: { mime_type: head.match(/data:(.*?);/)?.[1] ?? 'image/jpeg', data } };
};

export interface Answer { text: string; sources: { title: string; url: string }[] }

/** Answer with Google Search switched on, so advice reflects what is in shops and in trend now. */
export async function geminiAsk(key: string, prompt: string, photo?: string | null): Promise<Answer> {
  const m = await models(key);
  const body = (search: boolean) => JSON.stringify({
    contents: [{ role: 'user', parts: [...(photo ? [toInline(photo)] : []), { text: prompt }] }],
    ...(search ? { tools: [{ google_search: {} }] } : {}),
    generationConfig: { temperature: 0.7 },
  });
  let r: GenResp & { candidates?: { groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[] };
  try { r = await call(key, `/models/${m.text}:generateContent`, { method: 'POST', body: body(true) }); }
  catch (e) { if (e instanceof GeminiError && /No internet|not valid|refused/.test(e.message)) throw e; r = await call(key, `/models/${m.text}:generateContent`, { method: 'POST', body: body(false) }); }
  if (r.promptFeedback?.blockReason) throw new GeminiError('Google AI could not use this photo. Try another one.');
  const c = r.candidates?.[0];
  const text = (c?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
  const seen = new Set<string>();
  const sources = (c?.groundingMetadata?.groundingChunks ?? []).map((g) => ({ title: g.web?.title ?? '', url: g.web?.uri ?? '' }))
    .filter((x) => x.url && !seen.has(x.title || x.url) && seen.add(x.title || x.url)).slice(0, 6);
  if (!text) throw new GeminiError('Google AI did not answer. Try again.');
  return { text, sources };
}

export async function geminiText(key: string, prompt: string, photo?: string | null, json = false): Promise<string> {
  const m = await models(key);
  const r = await call<GenResp>(key, `/models/${m.text}:generateContent`, {
    method: 'POST',
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [...(photo ? [toInline(photo)] : []), { text: prompt }] }],
      generationConfig: { temperature: json ? 0.2 : 0.7, ...(json ? { responseMimeType: 'application/json' } : {}) },
    }),
  });
  if (r.promptFeedback?.blockReason) throw new GeminiError('Google AI could not use this photo. Try another one.');
  return (r.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
}

/** Photo try-on: returns a new image (data URL) of the person with the change applied. */
export async function geminiTryOn(key: string, photo: string, prompt: string, garment?: string | null): Promise<{ image: string; note: string }> {
  const m = await models(key);
  if (!m.image) throw new GeminiError('Your Google key has no photo-editing model yet. Use "Try in ChatGPT / Gemini app" instead — it is free.');
  const parts: Part[] = [toInline(photo)];
  if (garment) parts.push(toInline(garment));
  parts.push({ text: garment ? `${prompt}\nThe second image shows the exact garment to put on me.` : prompt });
  let r: GenResp | null = null; let lastErr: unknown = null;
  for (const model of m.images.slice(0, 3)) {
    try {
      r = await call<GenResp>(key, `/models/${model}:generateContent`, {
        method: 'POST',
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE', 'TEXT'] } }),
      }, 150000);
      break;
    } catch (e) { lastErr = e; if (!(e instanceof GeminiError) || !/quota|limit|refused/i.test(e.message)) throw e; }
  }
  if (!r) throw lastErr instanceof Error ? lastErr : new GeminiError('Google AI did not return a picture.');
  if (r.promptFeedback?.blockReason) throw new GeminiError('Google AI would not edit this photo. Try a different photo (face clearly visible, normal clothing).');
  const out = r.candidates?.[0]?.content?.parts ?? [];
  const img = out.find((p) => p.inline_data?.data || p.inlineData?.data);
  if (!img) throw new GeminiError(out.map((p) => p.text).join(' ').slice(0, 200) || 'Google AI did not return a picture. Try again.');
  const mime = img.inline_data?.mime_type ?? img.inlineData?.mimeType ?? 'image/png';
  const data = img.inline_data?.data ?? img.inlineData?.data;
  return { image: `data:${mime};base64,${data}`, note: out.map((p) => p.text ?? '').join(' ').trim() };
}

/* ------------------------------------------------------------ selfie analysis */

export interface SelfieAI { face?: FaceShape; skin?: SkinDepth; undertone?: Undertone; hairType?: HairType; hairLength?: HairLength; hairNow?: string; notes?: string }

export async function geminiSelfie(key: string, photo: string): Promise<SelfieAI> {
  const prompt = `You are a professional image consultant. Look at this selfie and return ONLY JSON:
{"face":"oval|round|square|heart|oblong|diamond","skin":"fair|light|wheatish|dusky|brown|deep","undertone":"warm|cool|neutral","hairType":"straight|wavy|curly|coily","hairLength":"buzz|short|medium|long|very-long","hairNow":"2-4 word name of the current hairstyle","notes":"one friendly sentence"}
Use Indian skin-tone words (wheatish, dusky). Judge the undertone from the skin, not the lighting.`;
  const t = await geminiText(key, prompt, photo, true);
  try { return JSON.parse(t.replace(/^```(json)?|```$/g, '')) as SelfieAI; } catch { throw new GeminiError('Google AI could not read the selfie. Try a brighter photo facing the camera.'); }
}

export interface GarmentAI { kind?: GarmentKind; color?: string; colorName?: string; note?: string }
export async function geminiGarment(key: string, photo: string, kinds: string[]): Promise<GarmentAI> {
  const prompt = `Identify the main clothing item / shoe / accessory in this photo. Return ONLY JSON: {"kind":"one of: ${kinds.join(', ')}","color":"#RRGGBB main colour","colorName":"simple colour name","note":"fabric or pattern in 2-4 words"}`;
  const t = await geminiText(key, prompt, photo, true);
  try { return JSON.parse(t.replace(/^```(json)?|```$/g, '')) as GarmentAI; } catch { return {}; }
}
