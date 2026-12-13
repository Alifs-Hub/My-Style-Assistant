import React, { useId } from 'react';
import { isLight, shade } from '../data/colors';
import type { GarmentKind } from '../lib/types';

/** Flat-lay illustrations of every piece, filled with the suggested colour. 100×100 viewBox. */
export function GarmentArt({ kind, color, size = 72, className }: { kind: GarmentKind; color: string; size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  const metal = ['#C9A24A', '#B9BEC5', '#C98F7C', '#B26A3C', '#6E6E6E'].includes(color.toUpperCase());
  const fill = metal ? `url(#m${id})` : color;
  const line = shade(color, isLight(color) ? -0.35 : 0.35);
  const detail = shade(color, isLight(color) ? -0.22 : 0.22);
  const sw = 1.6;
  const P = (d: string, extra: React.SVGProps<SVGPathElement> = {}) => <path d={d} fill={fill} stroke={line} strokeWidth={sw} strokeLinejoin="round" {...extra} />;
  const L = (d: string, extra: React.SVGProps<SVGPathElement> = {}) => <path d={d} fill="none" stroke={detail} strokeWidth={1.3} strokeLinecap="round" {...extra} />;
  const gold = '#D4A853';

  let body: React.ReactNode;
  switch (kind) {
    case 'shirt': case 'linen-shirt': case 'overshirt':
      body = <>{P('M35 14 L50 20 L65 14 L84 24 L92 56 L80 59 L76 40 L76 92 L24 92 L24 40 L20 59 L8 56 L16 24 Z')}{P('M35 14 L50 20 L44 30 L38 18 Z M65 14 L50 20 L56 30 L62 18 Z')}{L('M50 21 L50 91')}{[34, 48, 62, 76].map((y) => <circle key={y} cx={53} cy={y} r={1.2} fill={detail} />)}{kind === 'overshirt' && L('M30 46 h12 v9 h-12 z M58 46 h12 v9 h-12 z')}</>; break;
    case 'polo':
      body = <>{P('M34 14 L50 19 L66 14 L86 26 L80 44 L74 40 L74 92 L26 92 L26 40 L20 44 L14 26 Z')}{P('M34 14 L50 19 L45 27 L37 16 Z M66 14 L50 19 L55 27 L63 16 Z')}{L('M50 20 L50 40')}<circle cx={52} cy={28} r={1.2} fill={detail} /><circle cx={52} cy={35} r={1.2} fill={detail} /></>; break;
    case 'tshirt': case 'top':
      body = <>{P('M36 14 Q50 24 64 14 L86 26 L80 44 L74 40 L74 92 L26 92 L26 40 L20 44 L14 26 Z')}{L('M38 15 Q50 27 62 15')}</>; break;
    case 'tank':
      body = <>{P('M36 12 Q50 34 64 12 L68 12 Q70 30 76 38 L76 92 L24 92 L24 38 Q30 30 32 12 Z')}</>; break;
    case 'crop-top':
      body = <>{P('M36 20 Q50 30 64 20 L84 30 L78 46 L72 43 L72 72 L28 72 L28 43 L22 46 L16 30 Z')}{L('M38 21 Q50 32 62 21')}</>; break;
    case 'hoodie': case 'sweatshirt':
      body = <>{P('M36 18 Q50 26 64 18 L84 26 L94 78 L82 80 L76 46 L76 86 Q50 92 24 86 L24 46 L18 80 L6 78 L16 26 Z')}{kind === 'hoodie' ? <>{P('M34 20 Q34 4 50 4 Q66 4 66 20 Q50 30 34 20 Z')}{L('M46 26 L45 44 M54 26 L55 44')}{L('M34 62 Q50 58 66 62 L64 76 L36 76 Z')}</> : L('M38 19 Q50 28 62 19')}{L('M24 82 Q50 88 76 82')}</>; break;
    case 'blazer': case 'jacket': case 'denim-jacket': case 'suit':
      body = <>{P('M34 12 L50 16 L66 12 L84 22 L92 82 L80 84 L76 44 L76 92 L24 92 L24 44 L20 84 L8 82 L16 22 Z')}{kind === 'suit' ? <>{P('M38 14 L50 18 L62 14 L56 54 L50 58 L44 54 Z', { fill: '#F4F2EC', stroke: '#bbb' })}{P('M48 20 L52 20 L54 48 L50 53 L46 48 Z', { fill: shade(color, 0.25) })}</> : P('M38 14 L50 18 L62 14 L56 54 L50 58 L44 54 Z', { fill: kind === 'denim-jacket' ? fill : '#F4F2EC', stroke: kind === 'denim-jacket' ? line : '#ccc' })}{L('M34 12 L44 54 L36 40 Z M66 12 L56 54 L64 40 Z')}{L('M30 66 h12 M58 66 h12')}{kind === 'denim-jacket' && L('M30 34 h12 v8 h-12 z M58 34 h12 v8 h-12 z')}</>; break;
    case 'shrug': case 'cardigan':
      body = <>{P('M34 12 L50 18 L66 12 L84 22 L92 82 L80 84 L76 44 L74 90 L56 90 L52 30 L48 30 L44 90 L26 90 L24 44 L20 84 L8 82 L16 22 Z')}{kind === 'shrug' && L('M30 30 Q36 50 30 70 M70 30 Q64 50 70 70', { stroke: gold })}</>; break;
    case 'nehru-jacket':
      body = <>{P('M36 12 L50 14 L64 12 L70 16 Q72 30 76 34 L76 90 L52 92 L50 30 L48 92 L24 90 L24 34 Q28 30 30 16 Z')}{L('M36 12 Q50 18 64 12')}{[40, 52, 64, 76].map((y) => <circle key={y} cx={53} cy={y} r={1.4} fill={gold} />)}{L('M58 46 h10')}</>; break;
    case 'kurta': case 'short-kurta': case 'kurti': case 'sherwani': case 'bandhgala': {
      const bottom = kind === 'short-kurta' ? 74 : kind === 'bandhgala' ? 80 : 96;
      body = <>{P(`M36 10 L50 12 L64 10 L84 20 L92 56 L80 58 L74 34 L76 ${bottom} L24 ${bottom} L26 34 L20 58 L8 56 L16 20 Z`)}{L('M36 10 Q50 16 64 10')}{L(`M50 13 L50 ${kind === 'sherwani' || kind === 'bandhgala' ? bottom - 2 : 42}`)}{(kind === 'sherwani' || kind === 'bandhgala') ? [24, 34, 44, 54, 64].map((y) => <circle key={y} cx={53} cy={y} r={1.3} fill={gold} />) : null}{kind === 'sherwani' && L(`M30 ${bottom - 6} Q50 ${bottom - 2} 70 ${bottom - 6}`, { stroke: gold, strokeWidth: 2 })}{kind === 'kurti' && L(`M26 ${bottom - 22} L24 ${bottom} M74 ${bottom - 22} L76 ${bottom}`)}</>;
      break;
    }
    case 'anarkali':
      body = <>{P('M38 6 L50 9 L62 6 L80 16 L88 46 L78 48 L72 28 L66 40 Q86 70 94 96 L6 96 Q14 70 34 40 L28 28 L22 48 L12 46 L20 16 Z')}{L('M38 6 Q50 12 62 6')}{L('M34 41 Q50 46 66 41', { stroke: gold, strokeWidth: 2 })}{L('M8 94 Q50 88 92 94', { stroke: gold, strokeWidth: 2 })}{L('M50 46 L50 94 M36 46 L24 94 M64 46 L76 94')}</>; break;
    case 'blouse':
      body = <>{P('M36 26 Q50 40 64 26 L82 32 L80 48 L72 46 L72 70 Q50 74 28 70 L28 46 L20 48 L18 32 Z')}{L('M30 66 Q50 70 70 66', { stroke: gold })}</>; break;
    case 'jeans': case 'chinos': case 'trousers': case 'cargo': case 'churidar': case 'pyjama': case 'leggings': case 'joggers': {
      const slim = kind === 'churidar' || kind === 'leggings';
      body = <>{P(slim ? 'M30 8 L70 8 L68 96 L56 96 L50 36 L44 96 L32 96 Z' : 'M28 8 L72 8 L76 96 L56 96 L50 34 L44 96 L24 96 Z')}{L('M28 16 L72 16')}{L('M50 16 L50 32')}{kind === 'jeans' && L('M32 18 Q38 28 44 18 M68 18 Q62 28 56 18', { stroke: '#D9A441' })}{kind === 'cargo' && L('M26 50 h12 v14 h-12 z M62 50 h12 v14 h-12 z')}{kind === 'joggers' && L('M25 90 h19 M56 90 h19', { strokeWidth: 3 })}{kind === 'churidar' && L('M34 80 l8 2 M34 86 l8 2 M58 82 l8 -2 M58 88 l8 -2')}</>;
      break;
    }
    case 'wide-pants': case 'palazzo': case 'salwar': case 'sharara':
      body = <>{P('M30 8 L70 8 L88 96 L56 96 L50 40 L44 96 L12 96 Z')}{L('M30 16 L70 16')}{L('M22 60 L18 94 M78 60 L82 94')}</>; break;
    case 'shorts':
      body = <>{P('M26 22 L74 22 L80 70 L56 72 L50 42 L44 72 L20 70 Z')}{L('M26 30 L74 30 M50 30 L50 40')}</>; break;
    case 'dhoti': case 'veshti':
      body = <>{P('M22 10 L78 10 L84 92 L16 92 Z')}{L('M22 18 L78 18', { stroke: gold, strokeWidth: 3 })}{L('M60 18 L66 92', { stroke: gold, strokeWidth: 3 })}{L('M16 88 L84 88', { stroke: gold, strokeWidth: 2.5 })}</>; break;
    case 'skirt':
      body = <>{P('M32 14 L68 14 L86 90 Q50 96 14 90 Z')}{L('M32 22 L68 22 M40 22 L32 92 M50 22 L50 94 M60 22 L68 92')}</>; break;
    case 'lehenga':
      body = <>{P('M36 10 L64 10 Q90 60 98 94 Q50 100 2 94 Q10 60 36 10 Z')}{L('M36 16 L64 16', { stroke: gold, strokeWidth: 2.5 })}{L('M6 88 Q50 96 94 88', { stroke: gold, strokeWidth: 3.5 })}{L('M50 18 L50 94 M40 18 L24 92 M60 18 L76 92')}{[30, 50, 70].map((x) => <circle key={x} cx={x} cy={60} r={1.6} fill={gold} />)}</>; break;
    case 'saree':
      body = <>{P('M30 6 Q44 2 52 8 L78 96 L20 96 Q28 60 30 6 Z')}{P('M52 8 Q70 14 80 30 L60 50 Z', { fill: shade(color, -0.12) })}{L('M52 8 L80 30', { stroke: gold, strokeWidth: 3 })}{L('M20 92 L78 92', { stroke: gold, strokeWidth: 3.5 })}{L('M40 60 L36 94 M46 60 L44 94 M52 60 L52 94')}{[30, 40, 60].map((y, i) => <circle key={y} cx={34 + i * 4} cy={y} r={1.4} fill={gold} />)}</>; break;
    case 'dress': case 'maxi-dress': case 'gown': {
      const b = kind === 'dress' ? 82 : 98;
      body = <>{P(`M38 8 Q50 22 62 8 L66 10 Q66 26 70 38 Q86 ${b - 30} 88 ${b} Q50 ${b + 4} 12 ${b} Q14 ${b - 30} 30 38 Q34 26 34 10 Z`)}{L('M30 38 Q50 44 70 38')}{kind === 'gown' && L(`M14 ${b - 4} Q50 ${b} 86 ${b - 4}`, { stroke: gold, strokeWidth: 2 })}</>;
      break;
    }
    case 'jumpsuit':
      body = <>{P('M36 6 Q50 18 64 6 L68 8 Q68 24 72 34 L80 96 L56 96 L50 54 L44 96 L20 96 L28 34 Q32 24 32 8 Z')}{L('M28 38 Q50 42 72 38', { strokeWidth: 2.5 })}</>; break;
    case 'co-ord': case 'suit-set':
      body = <>{P('M36 6 Q50 14 64 6 L80 14 L76 26 L72 24 L72 50 L28 50 L28 24 L24 26 L20 14 Z')}{P('M30 54 L70 54 L76 98 L56 98 L50 70 L44 98 L24 98 Z')}{kind === 'suit-set' && L('M36 6 L50 10 L64 6 M50 10 L50 30')}</>; break;
    case 'dupatta': case 'stole':
      body = <>{P('M18 8 Q50 26 82 8 L76 24 Q50 40 24 24 Z')}{P('M24 24 Q30 60 22 96 L40 96 Q46 60 40 30 Z')}{L('M22 92 L40 92', { stroke: gold, strokeWidth: 2.5 })}{[30, 50, 70].map((y) => <circle key={y} cx={32} cy={y} r={1.3} fill={gold} />)}</>; break;

    /* ---------------- shoes */
    case 'sneakers': case 'sports-shoes':
      body = <>{P('M8 62 Q10 44 22 42 L44 40 Q54 50 70 52 Q90 54 92 66 L92 72 L8 72 Z')}{P('M8 72 L92 72 L92 78 Q50 82 8 78 Z', { fill: '#F4F4F2', stroke: '#bbb' })}{L('M30 44 L36 54 M36 42 L42 52 M42 41 L48 50')}{kind === 'sports-shoes' && L('M52 62 Q66 56 80 64', { stroke: '#FF7A45', strokeWidth: 2.5 })}</>; break;
    case 'loafers': case 'oxfords': case 'derby':
      body = <>{P('M8 66 Q8 54 20 52 L46 48 Q60 46 76 54 Q92 58 92 68 L92 72 L8 72 Z')}{P('M8 72 L92 72 L90 76 L10 76 Z', { fill: shade(color, -0.4) })}{kind === 'loafers' ? L('M50 52 Q62 50 72 56') : L('M44 50 L58 60 M48 48 L62 58')}</>; break;
    case 'chelsea': case 'boots':
      body = <>{P('M20 18 L48 18 L50 52 Q62 54 80 58 Q92 62 92 70 L92 76 L14 76 L16 40 Z')}{L('M24 30 L44 30 L44 54 Q34 56 24 54 Z', { stroke: '#555' })}{P('M14 76 L92 76 L92 82 L14 82 Z', { fill: shade(color, -0.4) })}</>; break;
    case 'mojari': case 'juttis':
      body = <>{P('M10 68 Q12 54 28 52 L56 50 Q76 50 86 56 Q96 50 94 44 Q100 54 92 66 Q90 72 80 72 L10 72 Z')}{[34, 46, 58, 70].map((x) => <circle key={x} cx={x} cy={58} r={1.6} fill={gold} />)}{L('M28 56 Q50 64 78 56', { stroke: gold })}</>; break;
    case 'kolhapuri': case 'sandals': case 'slides':
      body = <>{P('M10 70 Q8 60 22 58 L80 58 Q94 60 92 70 Q90 76 80 76 L20 76 Q10 76 10 70 Z', { fill: shade(color, -0.1) })}{P(kind === 'slides' ? 'M30 50 L66 50 L70 62 L26 62 Z' : 'M34 50 Q50 44 66 50 L62 62 L38 62 Z')}{kind === 'kolhapuri' && L('M50 46 L50 58 M44 48 L56 48')}</>; break;
    case 'heels':
      body = <>{P('M12 50 Q16 40 28 42 L46 52 L70 64 Q90 68 92 72 L54 74 L40 60 L22 60 L18 82 L14 82 Z')}{L('M30 44 Q40 46 46 54')}</>; break;
    case 'block-heels':
      body = <>{P('M12 50 Q16 40 28 42 L46 52 L70 64 Q90 68 92 72 L54 74 L40 60 L28 60 L28 82 L16 82 Z')}{L('M44 52 L50 46 M60 60 L66 54')}</>; break;
    case 'wedges':
      body = <>{P('M12 46 Q16 38 28 40 L50 52 Q80 60 92 70 L92 76 L14 82 Z')}</>; break;
    case 'flats':
      body = <>{P('M10 66 Q12 54 26 54 L60 54 Q86 54 92 64 Q92 72 80 72 L10 72 Z')}{P('M44 54 Q50 50 56 54 Q50 58 44 54 Z', { fill: shade(color, -0.2) })}</>; break;

    /* ---------------- accessories */
    case 'watch':
      body = <>{P('M40 6 L60 6 L58 30 L42 30 Z', { fill: shade(color, -0.1) })}{P('M42 70 L58 70 L60 94 L40 94 Z', { fill: shade(color, -0.1) })}<circle cx={50} cy={50} r={22} fill={metal ? `url(#m${id})` : '#D4A853'} stroke={line} strokeWidth={sw} /><circle cx={50} cy={50} r={17} fill="#121214" /><path d="M50 50 L50 38 M50 50 L58 54" stroke="#F6E3A1" strokeWidth={2} strokeLinecap="round" /></>; break;
    case 'belt':
      body = <>{P('M4 42 L96 42 L96 56 L4 56 Z')}<rect x={20} y={36} width={20} height={26} rx={3} fill="none" stroke={gold} strokeWidth={3} /><path d="M30 49 L44 49" stroke={gold} strokeWidth={2.5} />{[60, 70, 80].map((x) => <circle key={x} cx={x} cy={49} r={1.4} fill={line} />)}</>; break;
    case 'sunglasses':
      body = <>{P('M8 40 L44 40 L42 60 Q26 70 12 58 Z', { fill: '#1B1C20', stroke: '#000' })}{P('M56 40 L92 40 L88 58 Q74 70 58 60 Z', { fill: '#1B1C20', stroke: '#000' })}<path d="M44 44 Q50 40 56 44" stroke={gold} strokeWidth={2.5} fill="none" /><path d="M16 46 L28 46" stroke="#fff" strokeOpacity={0.3} strokeWidth={2} /></>; break;
    case 'bracelet': case 'kada': case 'bangles': case 'anklet': {
      const rings = kind === 'bangles' ? [0, 6, 12] : [0];
      body = <>{rings.map((o) => <ellipse key={o} cx={50} cy={50 + o - 6} rx={34} ry={20} fill="none" stroke={fill} strokeWidth={kind === 'kada' ? 8 : kind === 'anklet' ? 2 : 5} />)}{kind === 'anklet' && [20, 35, 50, 65, 80].map((x) => <circle key={x} cx={x} cy={66 - Math.abs(50 - x) / 3} r={3} fill={fill} stroke={line} />)}{kind === 'bracelet' && [26, 50, 74].map((x) => <circle key={x} cx={x} cy={x === 50 ? 70 : 64} r={3.5} fill={fill} stroke={line} />)}</>;
      break;
    }
    case 'chain': case 'necklace': case 'choker':
      body = <>{kind === 'choker' ? <path d="M14 28 Q50 62 86 28" stroke={fill} strokeWidth={9} fill="none" /> : <path d={kind === 'chain' ? 'M16 16 Q50 86 84 16' : 'M14 14 Q50 74 86 14'} stroke={fill} strokeWidth={3} fill="none" strokeDasharray={kind === 'chain' ? '4 2' : undefined} />}{kind === 'necklace' && <path d="M50 58 L58 70 L50 84 L42 70 Z" fill={fill} stroke={line} />}{kind === 'choker' && [30, 40, 50, 60, 70].map((x) => <circle key={x} cx={x} cy={48 - Math.abs(50 - x) / 2.4} r={3} fill="#C3202E" />)}</>; break;
    case 'ring':
      body = <><ellipse cx={50} cy={60} rx={24} ry={22} fill="none" stroke={fill} strokeWidth={7} /><path d="M40 34 L50 22 L60 34 L50 42 Z" fill="#E8F1FA" stroke={line} /></>; break;
    case 'pocket-square':
      body = <>{P('M18 52 L82 52 L82 92 L18 92 Z', { fill: '#2B2B30', stroke: '#111' })}{P('M24 54 L36 22 L46 50 L54 18 L66 50 L76 30 L78 54 Z')}</>; break;
    case 'cap':
      body = <>{P('M16 62 Q16 26 50 24 Q84 26 84 62 Z')}{P('M60 62 Q84 58 98 70 Q80 76 56 70 Z', { fill: shade(color, -0.15) })}<circle cx={50} cy={25} r={3} fill={line} /></>; break;
    case 'brooch':
      body = <>{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={50 + 18 * Math.cos((a * Math.PI) / 180)} cy={50 + 18 * Math.sin((a * Math.PI) / 180)} r={9} fill={fill} stroke={line} />)}<circle cx={50} cy={50} r={11} fill="#C3202E" stroke={line} /></>; break;
    case 'backpack':
      body = <>{P('M24 30 Q24 14 50 14 Q76 14 76 30 L78 90 L22 90 Z')}{L('M30 56 L70 56 L70 82 L30 82 Z')}{L('M40 14 Q50 4 60 14')}</>; break;
    case 'tie':
      body = <>{P('M42 8 L58 8 L56 20 L44 20 Z')}{P('M44 20 L56 20 L64 78 L50 94 L36 78 Z')}{L('M46 40 L60 52 M44 56 L58 68')}</>; break;
    case 'jhumkas': case 'chandbali': case 'danglers': case 'hoops': case 'studs': {
      const one = (x: number) => {
        if (kind === 'studs') return <g key={x}><circle cx={x} cy={46} r={9} fill={fill} stroke={line} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + 12 * Math.cos((a * Math.PI) / 180)} cy={46 + 12 * Math.sin((a * Math.PI) / 180)} r={4} fill={fill} stroke={line} />)}</g>;
        if (kind === 'hoops') return <circle key={x} cx={x} cy={52} r={18} fill="none" stroke={fill} strokeWidth={4} />;
        if (kind === 'chandbali') return <g key={x}><circle cx={x} cy={16} r={4} fill={fill} /><path d={`M${x - 18} 34 Q${x} 76 ${x + 18} 34 Q${x} 50 ${x - 18} 34 Z`} fill={fill} stroke={line} />{[-12, -4, 4, 12].map((o) => <circle key={o} cx={x + o} cy={66 - Math.abs(o) * 0.8} r={2.4} fill="#F3EBD3" />)}<path d={`M${x} 20 L${x} 36`} stroke={fill} strokeWidth={2} /></g>;
        if (kind === 'danglers') return <g key={x}><circle cx={x} cy={14} r={4} fill={fill} /><path d={`M${x} 18 L${x} 54`} stroke={fill} strokeWidth={2} /><path d={`M${x} 52 L${x + 8} 70 L${x} 90 L${x - 8} 70 Z`} fill={fill} stroke={line} /></g>;
        return <g key={x}><circle cx={x} cy={16} r={5} fill={fill} stroke={line} /><path d={`M${x} 21 L${x} 34`} stroke={fill} strokeWidth={2} /><path d={`M${x - 15} 62 Q${x - 15} 34 ${x} 34 Q${x + 15} 34 ${x + 15} 62 Z`} fill={fill} stroke={line} />{[-10, -3, 4, 11].map((o) => <circle key={o} cx={x + o} cy={68} r={2.6} fill="#F3EBD3" stroke={line} strokeWidth={0.6} />)}</g>;
      };
      body = <>{one(30)}{one(70)}</>;
      break;
    }
    case 'maang-tikka':
      body = <><path d="M50 4 L50 54" stroke={fill} strokeWidth={2.5} /><circle cx={50} cy={64} r={14} fill={fill} stroke={line} /><circle cx={50} cy={64} r={6} fill="#C3202E" />{[-8, 0, 8].map((o) => <circle key={o} cx={50 + o} cy={84} r={2.6} fill="#F3EBD3" />)}</>; break;
    case 'nose-pin': case 'bindi':
      body = <><circle cx={50} cy={50} r={kind === 'bindi' ? 12 : 8} fill={kind === 'bindi' ? color : fill} stroke={line} />{kind === 'nose-pin' && <circle cx={50} cy={50} r={3} fill="#E8F1FA" />}</>; break;
    case 'clutch': case 'potli': case 'tote': case 'sling-bag':
      body = kind === 'potli'
        ? <>{P('M30 34 Q14 60 24 86 Q50 96 76 86 Q86 60 70 34 Z')}{P('M30 34 Q50 26 70 34 L66 26 Q50 20 34 26 Z', { fill: shade(color, -0.15) })}{L('M30 60 Q50 66 70 60', { stroke: gold, strokeWidth: 2 })}{[38, 50, 62].map((x) => <circle key={x} cx={x} cy={74} r={2} fill={gold} />)}<path d="M42 26 Q50 6 58 26" stroke={gold} strokeWidth={2} fill="none" /></>
        : kind === 'clutch'
          ? <>{P('M10 36 L90 36 L90 74 L10 74 Z')}{P('M10 36 L50 58 L90 36 Z', { fill: shade(color, -0.12) })}<circle cx={50} cy={56} r={3} fill={gold} /></>
          : kind === 'tote'
            ? <>{P('M16 36 L84 36 L78 92 L22 92 Z')}<path d="M32 36 Q32 12 50 12 Q68 12 68 36" stroke={line} strokeWidth={4} fill="none" /></>
            : <>{P('M22 48 L78 48 L78 84 L22 84 Z')}<path d="M24 48 L70 6" stroke={line} strokeWidth={2.5} />{P('M22 48 L78 48 L78 62 L22 62 Z', { fill: shade(color, -0.12) })}<circle cx={50} cy={62} r={2.5} fill={gold} /></>;
      break;
    case 'hair-clip': case 'gajra':
      body = kind === 'gajra' ? <>{[18, 30, 42, 54, 66, 78].map((x, i) => <circle key={x} cx={x} cy={50 + (i % 2 ? 6 : -6)} r={8} fill="#FBFBF5" stroke="#ddd" />)}<path d="M12 50 L88 50" stroke="#6B8F3A" strokeWidth={1.5} /></> : <>{P('M14 44 Q50 30 86 44 L86 56 Q50 70 14 56 Z')}{[30, 50, 70].map((x) => <circle key={x} cx={x} cy={50} r={4} fill="#F3EBD3" />)}</>; break;
    default:
      body = <rect x={20} y={20} width={60} height={60} rx={12} fill={fill} stroke={line} />;
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(color, 0.45)} /><stop offset="0.5" stopColor={color} /><stop offset="1" stopColor={shade(color, -0.3)} />
        </linearGradient>
      </defs>
      {body}
    </svg>
  );
}
