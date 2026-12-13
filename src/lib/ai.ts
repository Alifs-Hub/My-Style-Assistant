/**
 * AI without paying for an API.
 * Route 1 — "Ask any AI": the app writes the question, shares it (with the photo when there is one) into
 *           whichever AI app the person already uses (ChatGPT, Gemini, Claude, Copilot, Perplexity, Meta AI,
 *           DeepSeek, Grok, Le Chat …). Free or paid plans both work; nothing is charged to the app.
 * Route 2 — Free Google AI key (see gemini.ts): answers inside the app, incl. photo try-on.
 */
import type { AiProvider, FullProfile as Profile, Look, Occasion, WardrobeItem } from './types';
import { kindName } from './engine';
import { paletteFor } from '../data/colors';

export interface ProviderInfo { id: AiProvider; name: string; color: string; home: string; prefill?: (q: string) => string; images: boolean; note?: string }

const enc = encodeURIComponent;
export const PROVIDERS: ProviderInfo[] = [
  { id: 'chatgpt', name: 'ChatGPT', color: '#10A37F', home: 'https://chatgpt.com/', prefill: (q) => `https://chatgpt.com/?q=${enc(q)}`, images: true },
  { id: 'gemini', name: 'Gemini', color: '#4C8DF6', home: 'https://gemini.google.com/app', images: true },
  { id: 'claude', name: 'Claude', color: '#D97757', home: 'https://claude.ai/new', prefill: (q) => `https://claude.ai/new?q=${enc(q)}`, images: false, note: 'Great advice; cannot edit photos' },
  { id: 'copilot', name: 'Copilot', color: '#2F7CF6', home: 'https://copilot.microsoft.com/', prefill: (q) => `https://copilot.microsoft.com/?q=${enc(q)}`, images: true },
  { id: 'perplexity', name: 'Perplexity', color: '#20808D', home: 'https://www.perplexity.ai/', prefill: (q) => `https://www.perplexity.ai/search?q=${enc(q)}`, images: false },
  { id: 'meta', name: 'Meta AI', color: '#0866FF', home: 'https://www.meta.ai/', images: true },
  { id: 'grok', name: 'Grok', color: '#9AA0A6', home: 'https://grok.com/', prefill: (q) => `https://grok.com/?q=${enc(q)}`, images: true },
  { id: 'deepseek', name: 'DeepSeek', color: '#4D6BFE', home: 'https://chat.deepseek.com/', images: false },
  { id: 'mistral', name: 'Le Chat', color: '#FA520F', home: 'https://chat.mistral.ai/chat', prefill: (q) => `https://chat.mistral.ai/chat?q=${enc(q)}`, images: true },
  { id: 'other', name: 'Any other AI', color: '#D4A853', home: '', images: true, note: 'Copy and paste into any app' },
];
export const providerById = (id: AiProvider) => PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];

export const ANSWER_LANGUAGES = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Urdu', 'Odia'];

/* ------------------------------------------------------------ prompts */

export function profileSummary(p: Profile): string {
  const ft = Math.floor(p.heightCm / 30.48), inch = Math.round((p.heightCm / 2.54) % 12);
  const pal = paletteFor(p.skin, p.undertone, p.avoidColors);
  return [
    `${p.gender === 'man' ? 'Man' : 'Woman'}, ${p.age} years, ${ft}'${inch}" (${p.heightCm} cm), ${p.bodyType} body shape, living in India (${p.climate.replace('-', ' ')} climate).`,
    `Skin: ${p.skin} with ${p.undertone} undertone. Face shape: ${p.face}.`,
    `Hair: ${p.hairType}, ${p.hairLength.replace('-', ' ')} length, currently "${p.hairNow || 'not specified'}", wants ${p.maintenance} maintenance${p.hairConcerns.length ? `, concerns: ${p.hairConcerns.join(', ')}` : ''}.${p.gender === 'man' && p.beard ? ` Beard: ${p.beard}.` : ''}`,
    `Style likes: ${p.styles.join(', ') || 'open to anything'}. Budget: ${['', 'budget-friendly', 'mid-range', 'premium'][p.budget]}.`,
    `My best colours (from my palette): ${pal.best.slice(0, 8).map((c) => c.name).join(', ')}. Metal: ${pal.metal}.${p.avoidColors.length ? ` Avoid: ${p.avoidColors.join(', ')}.` : ''}`,
  ].join('\n');
}

const langLine = (lang: string) => (lang && lang !== 'English' ? `\nAnswer in ${lang} (keep fashion terms and brand names in English in brackets).` : '');

export function lookPrompt(p: Profile, occasion: string, lang: string, extra = ''): string {
  return `You are my personal fashion stylist for India. Here is me:\n${profileSummary(p)}\n\nStyle me head-to-toe for: ${occasion}.${extra ? `\nAlso: ${extra}` : ''}\nGive 2 complete looks. For each look list on separate lines:\nLOOK: name\nHAIR: hairstyle + how to do it\nOUTFIT: exact pieces with colours and fabrics\nJEWELLERY/ACCESSORIES: ${p.gender === 'woman' ? 'earrings, bangles/bracelet, necklace, bag' : 'watch, kada/bracelet, chain, belt, sunglasses'}\nSHOES: type + colour\n${p.gender === 'woman' ? 'MAKEUP: lip + eyes' : 'GROOMING: beard + skin'}\nWHY: 1 line why it suits my body, skin tone and face\nSHOP: 3 search terms I can type in Myntra/Ajio/Amazon India\nKeep it practical and Indian-weather friendly.${langLine(lang)}`;
}

export function hairPrompt(p: Profile, lang: string): string {
  return `You are an expert hairstylist in India. Here is me:\n${profileSummary(p)}\n\nSuggest the 5 best haircuts/hairstyles for me. For each: NAME, WHY it suits my face shape and hair type, WHAT TO TELL THE BARBER/STYLIST (exact words), DAILY STYLING in 2 lines, PRODUCTS available in India, MAINTENANCE (trim every X weeks).${p.gender === 'man' ? ' Also suggest the best beard style for my face.' : ' Also suggest 3 occasion hairstyles (wedding, office, party).'}${langLine(lang)}`;
}

export function lookExplainPrompt(p: Profile, look: Look, lang: string): string {
  const items = look.pieces.map((x) => `- ${x.label}`).join('\n');
  return `You are my personal stylist. About me:\n${profileSummary(p)}\n\nThe app suggested this ${look.occasionLabel} look "${look.title}":\n${items}\nHair: ${look.hair.name}\n\nPlease (1) rate it out of 10 for me, (2) suggest 3 improvements, (3) give exact shopping search terms for India, (4) suggest one budget alternative for each main piece.${langLine(lang)}`;
}

export function wardrobePrompt(p: Profile, items: WardrobeItem[], occasion: string, lang: string): string {
  const list = items.map((i) => `- ${i.color.name} ${kindName(i.kind)}${i.note ? ` (${i.note})` : ''}`).join('\n') || '- (nothing added yet)';
  return `You are my personal stylist. About me:\n${profileSummary(p)}\n\nClothes I already own:\n${list}\n\nUsing mostly what I own, make 4 outfits for: ${occasion}. For each: OUTFIT (pieces I own), ADD (jewellery/accessories/shoes), BUY (max 2 items that would complete it, with search terms for Myntra/Amazon India). Then list the 5 most useful things I should buy next to get more outfits from my wardrobe.${langLine(lang)}`;
}

export function tryOnPrompt(kind: 'hair' | 'outfit' | 'colour' | 'accessory', what: string, p?: Profile | null): string {
  const keep = 'Keep my face, identity, skin tone, body shape, pose, expression and the background exactly the same. Photorealistic, natural lighting, no cartoon, no beauty filter.';
  if (kind === 'hair') return `Edit this photo of me: change only my hairstyle to "${what}". ${keep} Make the hair look real and suit my ${p?.hairType ?? ''} hair texture.`;
  if (kind === 'colour') return `Edit this photo of me: change only the colour of my clothes to ${what}. ${keep}`;
  if (kind === 'accessory') return `Edit this photo of me: add ${what}. ${keep}`;
  return `Edit this photo of me: dress me in ${what}. ${keep} The outfit should fit my body naturally, with correct folds and drape${/saree/i.test(what) ? ' (traditional Indian saree drape with pleats and pallu over the left shoulder)' : ''}.`;
}

export function questionPrompt(p: Profile | null, q: string, lang: string): string {
  return `You are my personal fashion and grooming stylist for India.${p ? `\nAbout me:\n${profileSummary(p)}` : ''}\n\nMy question: ${q}\nAnswer in short, practical points.${langLine(lang)}`;
}

export function occasionText(occ: Occasion, label: string) {
  return occ === 'custom' ? label : label;
}

/* ------------------------------------------------------------ hand-off */

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch { return false; }
  }
}

/** Copy a photo (data URL) as PNG. Call straight from a tap. */
export function copyImage(dataUrl: string): Promise<boolean> {
  const CI = (window as unknown as { ClipboardItem?: new (i: Record<string, Promise<Blob>>) => ClipboardItem }).ClipboardItem;
  if (!CI || !navigator.clipboard?.write) return Promise.resolve(false);
  const blob = toPng(dataUrl);
  try { return navigator.clipboard.write([new CI({ 'image/png': blob })]).then(() => true, () => false); } catch { return Promise.resolve(false); }
}

function toPng(dataUrl: string): Promise<Blob> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d')!.drawImage(img, 0, 0);
      c.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png');
    };
    img.onerror = () => rej(new Error('img'));
    img.src = dataUrl;
  });
}

export function dataUrlToFile(dataUrl: string, name = 'me.jpg'): File {
  const [head, b64] = dataUrl.split(',');
  const mime = head.match(/data:(.*?);/)?.[1] ?? 'image/jpeg';
  const bin = atob(b64); const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new File([arr], name, { type: mime });
}

/** Phone share sheet with the photo + question: the person taps ChatGPT / Gemini / any AI app. */
export async function shareToAi(text: string, photo?: string | null): Promise<'shared' | 'cancelled' | 'unsupported'> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (!nav.share) return 'unsupported';
  const data: ShareData = { text };
  if (photo) {
    const f = dataUrlToFile(photo);
    if (nav.canShare?.({ files: [f] })) data.files = [f];
    else return 'unsupported';
  }
  try { await nav.share(data); return 'shared'; } catch (e) { return (e as Error).name === 'AbortError' ? 'cancelled' : 'unsupported'; }
}

export function openProvider(id: AiProvider, text: string, customLink?: string) {
  const p = providerById(id);
  const url = customLink || (p.prefill && text.length < 3500 ? p.prefill(text) : p.home);
  if (!url) return;
  const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  document.body.appendChild(a); a.click(); a.remove();
}

export const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
