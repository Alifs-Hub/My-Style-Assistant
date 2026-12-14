import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AiProvider, LangCode, Look, Profile, WardrobeItem } from './types';

/* ------------------------------------------------------------ photos in IndexedDB (localStorage is only ~5 MB) */
const DB = 'msa-photos', OS = 'photos';
function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(OS);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function savePhoto(dataUrl: string): Promise<string> {
  const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const d = await db();
  await new Promise<void>((res, rej) => { const tx = d.transaction(OS, 'readwrite'); tx.objectStore(OS).put(dataUrl, id); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  return `idb:${id}`;
}
const memo = new Map<string, string>();
export async function loadPhoto(ref?: string | null): Promise<string | null> {
  if (!ref) return null;
  if (!ref.startsWith('idb:')) return ref;
  if (memo.has(ref)) return memo.get(ref)!;
  const d = await db();
  const v = await new Promise<string | null>((res) => { const g = d.transaction(OS).objectStore(OS).get(ref.slice(4)); g.onsuccess = () => res((g.result as string) ?? null); g.onerror = () => res(null); });
  if (v) memo.set(ref, v);
  return v;
}
export async function deletePhoto(ref?: string | null) {
  if (!ref?.startsWith('idb:')) return;
  memo.delete(ref);
  const d = await db();
  d.transaction(OS, 'readwrite').objectStore(OS).delete(ref.slice(4));
}
export async function allPhotos(): Promise<Record<string, string>> {
  const d = await db();
  return new Promise((res) => {
    const out: Record<string, string> = {};
    const c = d.transaction(OS).objectStore(OS).openCursor();
    c.onsuccess = () => { const cur = c.result; if (cur) { out[`idb:${cur.key}`] = cur.value as string; cur.continue(); } else res(out); };
    c.onerror = () => res(out);
  });
}
export async function putPhoto(ref: string, data: string) {
  const d = await db();
  await new Promise<void>((res) => { const tx = d.transaction(OS, 'readwrite'); tx.objectStore(OS).put(data, ref.slice(4)); tx.oncomplete = () => res(); tx.onerror = () => res(); });
}
export function usePhoto(ref?: string | null) {
  const [src, setSrc] = useState<string | null>(ref && memo.get(ref) ? memo.get(ref)! : null);
  useEffect(() => { let on = true; loadPhoto(ref).then((v) => on && setSrc(v)); return () => { on = false; }; }, [ref]);
  return src;
}

/* ------------------------------------------------------------ app state */

export interface HairOnMe { photo: string; looks: Record<string, string>; grid: string | null; gridIds: string[] }
export interface TryOnResult { id: string; before: string; after: string; label: string; at: number }
export interface AppState {
  lang: LangCode;
  aiLang: string; // language AI answers in
  profile: Profile | null;
  wardrobe: WardrobeItem[];
  saved: Look[];
  tryons: TryOnResult[];
  aiKey: string | null;
  /** Whether the saved Google key may create photos (free keys may not). null = not checked yet. */
  aiImages: boolean | null;
  aiProvider: AiProvider;
  aiLinks: Partial<Record<AiProvider, string>>;
  introSound: boolean;
  seenIntro: boolean;
  hairPrefs?: import('../screens/HairSection').HairPrefs;
  /** Recommended hairstyles drawn on the user's own photo. Cleared when the photo changes. */
  hairOnMe?: HairOnMe | null;
  clothPrefs?: import('../screens/ClothingSection').ClothPrefs;
}

const KEY = 'msa-state-v1';
const DEFAULT: AppState = {
  lang: 'en', aiLang: 'English', profile: null, wardrobe: [], saved: [], tryons: [], aiKey: null, aiImages: null, aiProvider: 'gemini', aiLinks: {}, introSound: true, seenIntro: false,
};

function load(): AppState {
  try { const raw = localStorage.getItem(KEY); if (raw) return { ...DEFAULT, ...JSON.parse(raw) }; } catch { /* ignore */ }
  return DEFAULT;
}

interface Ctx extends AppState { set: (p: Partial<AppState>) => void; reset: () => void }
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ }
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ur' ? 'rtl' : 'ltr';
  }, [state]);
  const set = useCallback((p: Partial<AppState>) => setState((s) => ({ ...s, ...p })), []);
  const reset = useCallback(() => { localStorage.removeItem(KEY); setState({ ...DEFAULT, seenIntro: true }); }, []);
  const value = useMemo(() => ({ ...state, set, reset }), [state, set, reset]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

/* ------------------------------------------------------------ backup */
export async function makeBackup(state: AppState): Promise<Blob> {
  const photos = await allPhotos();
  const { aiKey: _k, ...rest } = state; // never put the key in a backup file
  return new Blob([JSON.stringify({ app: 'my-style-assistant', v: 1, state: rest, photos })], { type: 'application/json' });
}
export async function restoreBackup(text: string): Promise<Partial<AppState>> {
  const j = JSON.parse(text);
  if (j.app !== 'my-style-assistant') throw new Error('This is not a My Style Assistant backup.');
  for (const [ref, data] of Object.entries(j.photos ?? {})) await putPhoto(ref, data as string);
  return j.state as Partial<AppState>;
}
