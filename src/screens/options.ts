import type { StyleTag } from '../lib/types';

export const STYLE_OPTIONS: { id: StyleTag; label: string; d: string }[] = [
  { id: 'ethnic', label: 'Ethnic / traditional', d: 'Kurtas, sarees, lehengas' },
  { id: 'classic', label: 'Classic', d: 'Timeless, neat, polished' },
  { id: 'minimal', label: 'Minimal', d: 'Clean basics, few colours' },
  { id: 'street', label: 'Streetwear', d: 'Oversized, sneakers, cargos' },
  { id: 'indowestern', label: 'Indo-western', d: 'Best of both worlds' },
  { id: 'formal', label: 'Formal / office', d: 'Shirts, blazers, sharp' },
  { id: 'party', label: 'Party / glam', d: 'Shine, statement pieces' },
  { id: 'sporty', label: 'Sporty', d: 'Athleisure, comfort' },
  { id: 'boho', label: 'Boho', d: 'Flowy, prints, earthy' },
  { id: 'korean', label: 'K-style', d: 'Soft, layered, Korean fashion' },
];
