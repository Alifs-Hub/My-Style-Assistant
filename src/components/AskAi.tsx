import React, { useEffect, useState } from 'react';
import { claudeSample } from '../lib/analyze';
import { ClipboardPaste, Copy, ExternalLink, Share2, Sparkles } from 'lucide-react';
import { PROVIDERS, copyImage, copyText, isMobile, openProvider, providerById, shareToAi } from '../lib/ai';
import { GeminiError, geminiAsk } from '../lib/gemini';
import { useStore } from '../lib/store';
import { Md, Sheet, useToast } from './ui';

/**
 * Send a ready-made question (and optional photo) to ANY AI the person uses — or answer right here with
 * their free Google key. Nothing is ever paid for by the app.
 */
export function AskAiSheet({ open, onClose, prompt, photo, title = 'Ask AI' }: { open: boolean; onClose: () => void; prompt: string; photo?: string | null; title?: string }) {
  const s = useStore();
  const toast = useToast();
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<{ title: string; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const prov = providerById(s.aiProvider);
  const [hasClaude, setHasClaude] = useState(false);
  useEffect(() => { if (open) claudeSample().then((x) => setHasClaude(!!x)); }, [open]);
  const askClaude = async () => {
    setBusy(true); setAnswer('');
    try {
      const sample = await claudeSample();
      if (!sample) throw new Error('none');
      const r = await sample(prompt, { ...(photo ? { images: [await (await fetch(photo)).blob()] } : {}), modelTier: 'default' });
      setAnswer(r.text);
    } catch { toast('Claude could not answer right now.'); }
    setBusy(false);
  };

  const open1 = async () => {
    await copyText(prompt);
    if (photo && prov.id !== 'other') toast(`Question copied. Paste it in ${prov.name}${photo ? ' and attach your photo' : ''}.`);
    else toast(prov.prefill ? `Opening ${prov.name}…` : `Question copied — paste it in ${prov.name}.`);
    openProvider(prov.id, prompt, s.aiLinks[prov.id]);
  };
  const share = async () => {
    const r = await shareToAi(prompt, photo);
    if (r === 'unsupported') { await copyText(prompt); toast('Question copied. Open your AI app and paste.'); }
  };
  const copyPhoto = async () => { if (photo) toast((await copyImage(photo)) ? 'Photo copied — paste it in the AI chat.' : 'This browser cannot copy photos. Use Share instead.'); };
  const askGoogle = async () => {
    if (!s.aiKey) return;
    setBusy(true); setAnswer(''); setSources([]);
    try { const r = await geminiAsk(s.aiKey, prompt, photo); setAnswer(r.text); setSources(r.sources); } catch (e) { toast(e instanceof GeminiError ? e.message : 'Google AI did not answer.'); }
    setBusy(false);
  };
  const paste = async () => { try { const t = await navigator.clipboard.readText(); if (t) setAnswer(t); } catch { toast('Long-press in the box below and choose Paste.'); } };

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="stack">
        <p className="dim small" style={{ margin: 0 }}>Use the AI you already have — free or paid. We write the perfect question for you{photo ? ' and include your photo' : ''}.</p>
        <div className="hscroll">
          {PROVIDERS.map((p) => (
            <button key={p.id} className={`chip ${s.aiProvider === p.id ? 'on' : ''}`} onClick={() => s.set({ aiProvider: p.id })}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />{p.name}
            </button>
          ))}
        </div>
        {isMobile() && <button className="btn primary block" onClick={share}><Share2 size={18} />Share to {prov.id === 'other' ? 'any AI app' : prov.name}{photo ? ' (with photo)' : ''}</button>}
        <div className="grid2">
          {prov.id !== 'other' && <button className={`btn ${isMobile() ? 'ghost' : 'primary'}`} onClick={open1}><ExternalLink size={17} />Open {prov.name}</button>}
          <button className="btn ghost" onClick={async () => toast((await copyText(prompt)) ? 'Question copied' : 'Could not copy')}><Copy size={17} />Copy question</button>
          {photo && <button className="btn ghost" onClick={copyPhoto}><Copy size={17} />Copy photo</button>}
        </div>
        {prov.note && <div className="tiny mute">{prov.name}: {prov.note}</div>}
        {hasClaude && <button className="btn soft block" onClick={askClaude} disabled={busy}>{busy ? <span className="spinner" /> : <Sparkles size={17} />}Answer here (Claude)</button>}
        {s.aiKey && (
          <button className="btn soft block" onClick={askGoogle} disabled={busy}>{busy ? <span className="spinner" /> : <Sparkles size={17} />}Answer here (Google AI + Search)</button>
        )}
        <button className="tiny mute" style={{ textAlign: 'left' }} onClick={() => setShowPrompt(!showPrompt)}>{showPrompt ? 'Hide' : 'Show'} the question we send ▾</button>
        {showPrompt && <pre className="card flat tiny" style={{ whiteSpace: 'pre-wrap', margin: 0, color: 'var(--ink2)' }}>{prompt}</pre>}
        <div className="divider" />
        <div className="row between"><h3>Keep the answer</h3><button className="btn sm ghost" onClick={paste}><ClipboardPaste size={15} />Paste</button></div>
        <textarea className="input" placeholder="Copy the AI's answer and paste it here to keep it with this look." value={answer} onChange={(e) => setAnswer(e.target.value)} />
        {answer && <div className="card flat small"><Md text={answer} />{sources.length > 0 && <div className="tiny mute" style={{ marginTop: 10 }}><b>Sources (Google Search)</b>{sources.map((x) => <div key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>{x.title || x.url}</a></div>)}</div>}</div>}
      </div>
    </Sheet>
  );
}
