// The pages in every city guide. A page's URL is /<city>/<slug>. Add a key here (and a template in src/guide/) to add a page to every city.
import { guideCities, cityNames } from './guide-cities.ts';

// Order matters: it is the order of the buttons under the page title.
const KEYS: { key: string; slug: (c: string) => string; label: (n: string) => string }[] = [
  { key: 'housing-market', slug: () => 'housing-market', label: () => 'Housing market' },
  { key: 'home-prices', slug: () => 'home-prices', label: () => 'Home prices' },
  { key: 'neighborhoods', slug: () => 'neighborhoods', label: () => 'Neighborhoods' },
  { key: 'property-taxes', slug: () => 'property-taxes', label: () => 'Property taxes' },
  { key: 'schools', slug: () => 'schools', label: () => 'Schools' },
  { key: 'commute', slug: () => 'commute', label: () => 'Commute' },
  { key: 'cost-of-living', slug: () => 'cost-of-living', label: () => 'Cost of living' },
  { key: 'new-construction', slug: () => 'new-construction', label: () => 'New construction' },
  { key: 'buying', slug: (c) => `buying-in-${c}`, label: (n) => `Buying in ${n}` },
  { key: 'selling', slug: (c) => `selling-in-${c}`, label: (n) => `Selling in ${n}` },
  { key: 'compare', slug: () => '', label: () => '' }, // expanded below, one per peer city
  { key: 'older-homes', slug: () => 'older-homes', label: () => 'Older homes' },
  { key: 'luxury-homes', slug: () => 'luxury-homes', label: () => 'Homes $1M and up' },
];

// Pages folded into a city's main page (Dec 2026). Their wording was nearly the same from city to city, so for every city except
// the ones in FULL_GUIDE the content is now a section of /<city>, and the old address redirects there. Section ids match the slugs.
// To bring separate pages back for a city, add it to FULL_GUIDE.
const FOLDED = ['housing-market', 'home-prices', 'neighborhoods', 'cost-of-living'];
const FULL_GUIDE = ['franklin'];
const isFolded = (city: string, key: string) => FOLDED.includes(key) && !FULL_GUIDE.includes(city);
export const hasFullGuide = (city: string) => FULL_GUIDE.includes(city);

export interface GuidePage { key: string; slug: string; label: string; peer?: string }
// Every topic for a city, including the folded ones.
function allFor(citySlug: string): GuidePage[] {
  const city = guideCities[citySlug];
  const out: GuidePage[] = [];
  for (const k of KEYS) {
    if (k.key === 'compare') {
      for (const peer of city.peers) out.push({ key: 'compare', slug: `${citySlug}-vs-${peer}`, label: `${city.name} vs ${cityNames[peer]}`, peer });
    } else out.push({ key: k.key, slug: k.slug(citySlug), label: k.label(city.name) });
  }
  return out;
}
// The separate pages a city has.
export const pagesFor = (citySlug: string): GuidePage[] => allFor(citySlug).filter((p) => !isFolded(citySlug, p.key));
// Every topic with the address to link to: its own page, or its section of the city's main page.
export const guideLinks = (citySlug: string): (GuidePage & { href: string; folded: boolean })[] =>
  allFor(citySlug).map((p) => { const folded = isFolded(citySlug, p.key); return { ...p, folded, href: folded ? `/${citySlug}#${p.slug}` : `/${citySlug}/${p.slug}` }; });
// Old address -> new address, for the redirects and for links in older blog posts. The /areas pages were merged into the city pages too.
export const movedPages: Record<string, string> = Object.fromEntries([
  ...['franklin', 'brentwood', 'spring-hill', 'thompsons-station', 'nolensville', 'columbia', 'murfreesboro'].map((c) => [`/areas/${c}`, `/${c}/`]),
  ...Object.keys(guideCities).filter((c) => guideCities[c].enabled).flatMap((c) => allFor(c).filter((p) => isFolded(c, p.key)).map((p) => [`/${c}/${p.slug}`, `/${c}/#${p.slug}`])),
]);
