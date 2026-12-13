import React from 'react';
import type { HairArt as Art } from '../data/hair';

/** Small portrait illustrations for hairstyles. Skin = the person's tone; hair = dark brown/black. */
export function HairArt({ art, skin = '#C89A74', hair = '#1E1612', size = 84 }: { art: Art; skin?: string; hair?: string; size?: number }) {
  const H = (d: string) => <path d={d} fill={hair} />;
  const shine = <path d="M38 24 Q46 18 56 20" stroke="#fff" strokeOpacity={0.18} strokeWidth={3} fill="none" strokeLinecap="round" />;
  const behind: Record<string, React.ReactNode> = {
    'long-m': H('M24 40 Q22 18 50 14 Q78 18 76 40 L80 86 Q66 92 62 78 L38 78 Q34 92 20 86 Z'),
    layers: H('M22 40 Q20 14 50 12 Q80 14 78 40 L84 96 Q70 100 64 86 L36 86 Q30 100 16 96 Z'),
    curtain: H('M22 40 Q20 14 50 12 Q80 14 78 40 L82 94 Q70 98 64 84 L36 84 Q30 98 18 94 Z'),
    wolf: H('M22 40 Q18 12 50 10 Q82 12 78 40 L84 80 L74 74 L78 90 L64 80 L36 80 L22 90 L26 74 L16 80 Z'),
    'curly-w': <g fill={hair}>{[[24, 30], [36, 18], [50, 14], [64, 18], [76, 30], [20, 46], [80, 46], [18, 62], [82, 62], [22, 78], [78, 78], [30, 88], [70, 88]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={11} />)}</g>,
    lob: H('M22 40 Q20 14 50 12 Q80 14 78 40 L80 76 Q70 80 64 72 L36 72 Q30 80 20 76 Z'),
    bob: H('M22 40 Q20 14 50 12 Q80 14 78 40 L80 64 Q72 70 66 62 L34 62 Q28 70 20 64 Z'),
    blunt: H('M24 40 Q22 14 50 12 Q78 14 76 40 L78 90 L22 90 Z'),
    waves: H('M22 40 Q20 14 50 12 Q80 14 78 40 Q86 56 78 66 Q88 80 80 94 L60 86 L36 86 Q28 96 20 90 Q14 74 22 64 Z'),
    halfup: H('M22 40 Q20 14 50 12 Q80 14 78 40 L82 92 Q70 96 64 84 L36 84 Q30 96 18 92 Z'),
    braid: <g fill={hair}>{H('M24 40 Q22 14 50 12 Q78 14 76 40 L70 58 L30 58 Z')}{[62, 72, 82, 92].map((y, i) => <ellipse key={y} cx={i % 2 ? 72 : 76} cy={y} rx={7} ry={6} />)}</g>,
    ponytail: H('M64 18 Q90 22 86 50 Q84 70 74 84 Q80 60 70 40 Z'),
    'bun-w': <circle cx={50} cy={10} r={12} fill={hair} />,
    'bun-m': <circle cx={50} cy={9} r={10} fill={hair} />,
  };
  const front: Record<string, React.ReactNode> = {
    buzz: <path d="M28 36 Q30 18 50 17 Q70 18 72 36 Q60 28 50 28 Q40 28 28 36 Z" fill={hair} opacity={0.8} />,
    crop: H('M26 38 Q26 14 50 13 Q74 14 74 38 Q70 30 66 32 L60 28 L54 32 L48 28 L42 32 L36 28 L30 34 Z'),
    quiff: H('M27 38 Q26 20 40 12 Q52 2 68 10 Q78 18 74 38 Q70 26 62 24 Q48 24 40 28 Q32 30 27 38 Z'),
    sidepart: H('M26 40 Q24 16 50 14 Q76 16 74 40 L72 30 Q64 22 44 24 L40 20 L36 26 Q30 30 26 40 Z'),
    slick: H('M27 38 Q26 16 50 12 Q74 16 73 38 Q70 26 50 24 Q32 26 27 38 Z'),
    fringe: H('M26 40 Q24 14 50 12 Q76 14 74 40 L70 38 L64 34 L58 38 L52 34 L46 38 L40 34 L34 38 Z'),
    curlytop: <g fill={hair}>{[[32, 24], [42, 16], [54, 14], [66, 20], [72, 30], [28, 34], [48, 22], [60, 26]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={8} />)}</g>,
    twoblock: H('M25 44 Q22 14 50 12 Q78 14 75 44 L70 40 Q64 30 56 36 Q50 28 44 36 Q36 30 30 40 Z'),
    mullet: H('M27 38 Q26 14 50 13 Q74 14 73 38 L74 58 Q78 66 74 70 L70 50 Q66 30 50 28 Q34 30 30 50 L26 70 Q22 66 26 58 Z'),
    'long-m': H('M25 42 Q24 14 50 13 Q76 14 75 42 Q68 26 50 26 Q32 26 25 42 Z'),
    'bun-m': H('M27 38 Q26 16 50 14 Q74 16 73 38 Q66 24 50 24 Q34 24 27 38 Z'),
    pixie: H('M26 44 Q22 14 50 12 Q78 14 74 40 Q70 30 62 30 Q48 28 38 40 L32 36 Z'),
    bob: H('M26 44 Q24 18 50 16 Q76 18 74 44 Q68 26 50 24 Q32 26 26 44 Z'),
    lob: H('M26 44 Q24 18 50 16 Q76 18 74 44 Q68 26 50 24 Q32 26 26 44 Z'),
    layers: H('M26 46 Q24 16 50 14 Q76 16 74 46 Q66 26 52 22 L48 22 Q34 26 26 46 Z'),
    wolf: H('M26 46 Q24 16 50 14 Q76 16 74 46 L70 40 L66 46 L60 34 L50 38 L40 34 L34 46 L30 40 Z'),
    curtain: H('M26 50 Q24 16 50 14 Q76 16 74 50 Q70 34 56 30 L50 24 L44 30 Q30 34 26 50 Z'),
    'curly-w': <g fill={hair}>{[[34, 26], [46, 20], [58, 22], [68, 30]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={8} />)}</g>,
    blunt: H('M26 46 Q24 16 50 14 Q76 16 74 46 Q68 26 50 24 Q32 26 26 46 Z'),
    waves: H('M26 48 Q24 16 52 14 Q76 16 74 40 Q64 22 44 28 Q32 34 26 48 Z'),
    halfup: H('M27 42 Q26 16 50 14 Q74 16 73 42 Q66 24 50 24 Q34 24 27 42 Z'),
    braid: H('M27 42 Q26 16 50 14 Q74 16 73 42 Q66 24 50 24 Q34 24 27 42 Z'),
    ponytail: H('M27 40 Q26 14 50 13 Q74 14 73 40 Q66 22 50 22 Q34 22 27 40 Z'),
    'bun-w': H('M27 40 Q26 16 50 15 Q74 16 73 40 Q66 22 50 22 Q34 22 27 40 Z'),
  };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {behind[art]}
      <path d="M38 70 L38 86 Q50 92 62 86 L62 70 Z" fill={skin} />
      <path d="M22 100 Q24 86 40 84 L60 84 Q76 86 78 100 Z" fill="#2A2420" />
      <ellipse cx={50} cy={46} rx={22} ry={27} fill={skin} />
      <ellipse cx={28} cy={48} rx={3.5} ry={6} fill={skin} />
      <ellipse cx={72} cy={48} rx={3.5} ry={6} fill={skin} />
      <path d="M41 46 h5 M54 46 h5" stroke="#2A1B12" strokeWidth={2} strokeLinecap="round" />
      <path d="M45 61 Q50 64 55 61" stroke="#8A4B3A" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {front[art]}
      {shine}
    </svg>
  );
}
