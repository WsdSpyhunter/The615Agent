// Tells Bing and other IndexNow search engines (and the AI tools that use Bing's index) which pages are new or changed.
// Runs after each deploy. Google does not use IndexNow.
//   node scripts/seo/indexnow.mjs            (URLs chosen from the last commit's changed files)
//   node scripts/seo/indexnow.mjs --all      (every page in the sitemap)
import { execSync } from 'node:child_process';
const HOST = 'the615agent.com', KEY = '80350fbcd59ec48090494956e2620b8b', BASE = `https://${HOST}`;
const sitemapUrls = async () => [...(await (await fetch(`${BASE}/sitemap-0.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
let urls = [];
if (process.argv.includes('--all')) urls = await sitemapUrls();
else {
  const files = execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf8' }).split('\n').filter(Boolean);
  const posts = files.filter((f) => /^src\/content\/posts\/.+\.md$/.test(f)).map((f) => `${BASE}/blog/${f.split('/').pop().replace(/\.md$/, '')}/`);
  const sitewide = files.some((f) => /^src\/(guide|pages|layouts|components|data)\//.test(f) && !/^src\/content\//.test(f));
  urls = sitewide ? await sitemapUrls() : posts.length ? [...posts, `${BASE}/blog/`] : [];
}
urls = [...new Set(urls)];
if (!urls.length) { console.log('No page changes to submit.'); process.exit(0); }
const res = await fetch('https://api.indexnow.org/IndexNow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${BASE}/${KEY}.txt`, urlList: urls.slice(0, 10000) }) });
console.log(`IndexNow: submitted ${urls.length} URL(s); HTTP ${res.status}`);
if (res.status >= 400 && res.status !== 422) process.exit(1);
