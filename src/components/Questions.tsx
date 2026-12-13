import React, { useState } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Stepper } from './ui';

export interface QOption { id: string; label: string; desc?: string; img?: string; node?: React.ReactNode }
export type Question =
  | { id: string; kind: 'single' | 'multi'; title: string; sub?: string; options: QOption[]; layout?: 'grid' | 'list' | 'chips'; other?: string; min?: number }
  | { id: string; kind: 'number'; title: string; sub?: string; min: number; max: number; step?: number; format?: (v: number) => string; initial: number }
  | { id: string; kind: 'text'; title: string; sub?: string; placeholder?: string; optional?: boolean }
  | { id: string; kind: 'custom'; title: string; sub?: string; render: (value: unknown, set: (v: unknown) => void) => React.ReactNode; valid?: (v: unknown) => boolean };

export type Answers = Record<string, unknown>;

/**
 * One question per screen, big tappable choices, progress bar. Only the questions a section
 * really needs are passed in (what the photo or earlier answers already told us is skipped).
 */
export function QuestionFlow({ title, questions, initial = {}, onDone, onClose }: { title: string; questions: Question[]; initial?: Answers; onDone: (a: Answers) => void; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [a, setA] = useState<Answers>(() => {
    const o: Answers = { ...initial };
    for (const q of questions) if (q.kind === 'number' && o[q.id] === undefined) o[q.id] = q.initial;
    return o;
  });
  const [otherText, setOtherText] = useState('');
  const q = questions[i];
  if (!q) return null;
  const v = a[q.id];
  const set = (val: unknown) => setA((o) => ({ ...o, [q.id]: val }));
  const ok = q.kind === 'single' ? !!v : q.kind === 'multi' ? Array.isArray(v) && v.length >= (q.min ?? 1) : q.kind === 'text' ? (q.optional || !!String(v ?? '').trim()) : q.kind === 'custom' ? (q.valid ? q.valid(v) : true) : true;
  const next = () => {
    let out = a;
    if (q.kind === 'single' && v === '__other') out = { ...a, [q.id]: otherText.trim() || 'other' };
    if (i < questions.length - 1) { setA(out); setI(i + 1); setOtherText(''); document.querySelector('.qflow')?.scrollTo(0, 0); }
    else onDone(out);
  };
  const pick = (id: string) => {
    if (q.kind === 'multi') { const arr = Array.isArray(v) ? (v as string[]) : []; set(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]); }
    else { set(id); if (q.kind === 'single' && id !== '__other') setTimeout(() => { if (i < questions.length - 1) { setA((o) => ({ ...o, [q.id]: id })); setI((n) => n + 1); document.querySelector('.qflow')?.scrollTo(0, 0); } }, 180); }
  };
  const isOn = (id: string) => (Array.isArray(v) ? (v as string[]).includes(id) : v === id);

  return createPortal(
    <div className="fullpage qflow" style={{ zIndex: 70 }}>
      <div className="screen full">
        <div className="row between" style={{ marginBottom: 12 }}>
          <button className="iconbtn" onClick={() => (i ? setI(i - 1) : onClose())} aria-label="Back"><ChevronLeft size={20} /></button>
          <span className="small mute">{title} · {i + 1} of {questions.length}</span>
          <button className="iconbtn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="progress" style={{ marginBottom: 22 }}><div style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
        <h1 className="h1">{q.title}</h1>
        {q.sub && <p className="dim" style={{ margin: '8px 0 0' }}>{q.sub}</p>}
        <div style={{ marginTop: 20 }}>
          {(q.kind === 'single' || q.kind === 'multi') && (
            q.layout === 'chips' ? (
              <div className="row wrap">{q.options.map((o) => <button key={o.id} className={`chip ${isOn(o.id) ? 'on' : ''}`} onClick={() => pick(o.id)}>{o.label}</button>)}
                {q.kind === 'single' && q.other && <button className={`chip ${v === '__other' ? 'on' : ''}`} onClick={() => set('__other')}>✏️ {q.other}</button>}</div>
            ) : (
              <div className={`choices ${q.layout === 'list' ? 'list' : ''}`}>
                {q.options.map((o) => (
                  <button key={o.id} className={`choice ${isOn(o.id) ? 'on' : ''}`} onClick={() => pick(o.id)}>
                    {o.img && <div className="ph"><img src={o.img} alt="" loading="lazy" /></div>}
                    {o.node && <div className="ph" style={{ aspectRatio: 'auto', background: 'none', padding: '14px 14px 0' }}>{o.node}</div>}
                    <div className="tx"><span className="t">{o.label}</span>{o.desc && <span className="d">{o.desc}</span>}</div>
                  </button>
                ))}
                {q.kind === 'single' && q.other && <button className={`choice ${v === '__other' ? 'on' : ''}`} onClick={() => set('__other')}><div className="tx"><span className="t">✏️ {q.other}</span><span className="d">Type your own</span></div></button>}
              </div>
            )
          )}
          {q.kind === 'single' && v === '__other' && <input className="input" style={{ marginTop: 12 }} autoFocus placeholder="Type here" value={otherText} onChange={(e) => setOtherText(e.target.value)} />}
          {q.kind === 'number' && <Stepper value={(v as number) ?? q.initial} min={q.min} max={q.max} step={q.step} onChange={set} format={q.format} />}
          {q.kind === 'text' && <input className="input" autoFocus placeholder={q.placeholder} value={String(v ?? '')} onChange={(e) => set(e.target.value)} />}
          {q.kind === 'custom' && q.render(v, set)}
        </div>
        {(q.kind !== 'single' || v === '__other' || i === questions.length - 1) && (
          <button className="btn primary block" style={{ marginTop: 24 }} disabled={!ok || (v === '__other' && !otherText.trim())} onClick={next}>{i === questions.length - 1 ? 'Show my results' : 'Continue'}</button>
        )}
      </div>
    </div>,
    document.body,
  );
}
