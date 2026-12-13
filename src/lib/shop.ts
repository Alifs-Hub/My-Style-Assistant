/**
 * Shopping & search links. On phones these https links open the store's own app when it is
 * installed (Android App Links / iOS Universal Links); otherwise the website opens.
 */
export interface Store { id: string; name: string; color: string; url: (q: string) => string; tags: ('fashion' | 'ethnic' | 'jewellery' | 'shoes' | 'budget' | 'premium' | 'beauty')[] }

const enc = encodeURIComponent;
const dash = (q: string) => q.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const STORES: Store[] = [
  { id: 'myntra', name: 'Myntra', color: '#FF3F6C', url: (q) => `https://www.myntra.com/${dash(q)}?rawQuery=${enc(q)}`, tags: ['fashion', 'ethnic', 'shoes', 'jewellery'] },
  { id: 'ajio', name: 'AJIO', color: '#2C4152', url: (q) => `https://www.ajio.com/search/?text=${enc(q)}`, tags: ['fashion', 'ethnic', 'shoes'] },
  { id: 'amazon', name: 'Amazon', color: '#FF9900', url: (q) => `https://www.amazon.in/s?k=${enc(q)}`, tags: ['fashion', 'budget', 'shoes', 'jewellery', 'beauty'] },
  { id: 'flipkart', name: 'Flipkart', color: '#2874F0', url: (q) => `https://www.flipkart.com/search?q=${enc(q)}`, tags: ['fashion', 'budget', 'shoes'] },
  { id: 'nykaa', name: 'Nykaa Fashion', color: '#E80071', url: (q) => `https://www.nykaafashion.com/catalogsearch/result/?q=${enc(q)}`, tags: ['fashion', 'ethnic', 'jewellery', 'beauty'] },
  { id: 'meesho', name: 'Meesho', color: '#9F2089', url: (q) => `https://www.meesho.com/search?q=${enc(q)}`, tags: ['budget', 'ethnic', 'jewellery'] },
  { id: 'tatacliq', name: 'Tata CLiQ', color: '#DA1C5C', url: (q) => `https://www.tatacliq.com/search/?searchCategory=all&text=${enc(q)}`, tags: ['premium', 'fashion', 'shoes'] },
  { id: 'google', name: 'Google Shopping', color: '#4285F4', url: (q) => `https://www.google.com/search?tbm=shop&q=${enc(q)}`, tags: ['fashion', 'budget', 'premium'] },
];

export function storesFor(budget: 1 | 2 | 3, ethnic: boolean): Store[] {
  const order = budget === 1 ? ['meesho', 'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'google', 'tatacliq']
    : budget === 3 ? ['tatacliq', 'myntra', 'nykaa', 'ajio', 'amazon', 'google', 'flipkart', 'meesho']
      : ['myntra', 'ajio', 'amazon', 'flipkart', 'nykaa', 'meesho', 'tatacliq', 'google'];
  const list = order.map((id) => STORES.find((s) => s.id === id)!);
  if (ethnic) list.sort((a, b) => Number(b.tags.includes('ethnic')) - Number(a.tags.includes('ethnic')));
  return list;
}

export const imagesUrl = (q: string) => `https://www.google.com/search?tbm=isch&q=${enc(q)}`;
export const pinterestUrl = (q: string) => `https://in.pinterest.com/search/pins/?q=${enc(q)}`;
export const youtubeUrl = (q: string) => `https://www.youtube.com/results?search_query=${enc(q)}`;
export const salonUrl = (gender: 'man' | 'woman') => `https://www.google.com/maps/search/${enc(gender === 'man' ? 'barber shop men salon near me' : 'hair salon for women near me')}`;
export const tailorUrl = () => `https://www.google.com/maps/search/${enc('tailor alterations near me')}`;

export function openExternal(url: string) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  document.body.appendChild(a); a.click(); a.remove();
}

/** Search text for a piece, e.g. "men olive linen shirt". */
export function pieceQuery(gender: 'man' | 'woman', label: string) {
  const g = gender === 'man' ? 'men' : 'women';
  return `${g} ${label}`.replace(/\s+/g, ' ').trim().toLowerCase();
}
