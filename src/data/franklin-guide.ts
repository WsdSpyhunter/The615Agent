// Approval for Google. src/data/guide-approved/ holds one small file per approved page, named <city>__<page>.txt
// (the hub page is "<city>__index.txt"). One file each so several approvals at once never collide.
// Until a page is approved it is noindex and left out of the sitemap.
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pagesFor } from './guide-pages.ts';
import { guideCities } from './guide-cities.ts';

const dir = join(process.cwd(), 'src/data/guide-approved');
export const approved: string[] = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.txt')).map((f) => f.slice(0, -4)) : [];
export const isIndexable = (city: string, slug: string) => approved.includes(`${city}__${slug || 'index'}`);
// Pages kept for visitors but hidden from Google (noindex, left out of the sitemap) because their wording
// repeats from city to city. Added Dec 2026. Delete an entry here to show that page type to Google again.
const HIDDEN_FROM_GOOGLE = [/-vs-/, /^older-homes$/, /^luxury-homes$/, /^new-construction$/, /^commute$/, /^buying-in-/, /^selling-in-/];
export const isSearchable = (city: string, slug: string) => isIndexable(city, slug) && !HIDDEN_FROM_GOOGLE.some((re) => re.test(slug));
// The page links shown under a city's guide title. Every page in the template is live for every enabled city.
export const livePagesFor = (city: string) => pagesFor(city);
export const guideCitySlugs = Object.keys(guideCities).filter((c) => guideCities[c].enabled);
