import type { FullProfile, Profile } from './types';

/** Fill unknown answers with sensible defaults so the style engine can always work. */
export function full(p: Profile): FullProfile {
  const man = p.gender === 'man';
  return {
    ...p,
    age: p.age ?? 27,
    heightCm: p.heightCm ?? (man ? 172 : 160),
    bodyType: p.bodyType ?? (man ? 'average' : 'hourglass'),
    skin: p.skin ?? p.analysis?.skin ?? 'wheatish',
    undertone: p.undertone ?? p.analysis?.undertone ?? 'neutral',
    face: p.face ?? p.analysis?.face ?? 'oval',
    hairType: p.hairType ?? p.analysis?.hairType ?? 'straight',
    hairLength: p.hairLength ?? p.analysis?.hairLength ?? (man ? 'short' : 'long'),
    hairConcerns: p.hairConcerns ?? [],
    maintenance: p.maintenance ?? 'medium',
    styles: p.styles?.length ? p.styles : ['classic', 'minimal'],
    budget: p.budget ?? 2,
    climate: p.climate ?? 'hot-humid',
    avoidColors: p.avoidColors ?? [],
    heightUnit: p.heightUnit ?? 'ftin',
    name: p.name ?? '',
    gender: p.gender,
    createdAt: p.createdAt ?? Date.now(),
  } as FullProfile;
}

export const blankProfile = (gender: 'man' | 'woman', name = ''): Profile => ({ name, gender, heightUnit: 'ftin', avoidColors: [], createdAt: Date.now() });
