// Alarm: fails (so GitHub emails a "run failed" notice) when no blog draft has been made for 5 days or more.
// Normal spacing is 3 to 4 days. Stays quiet when 3 proofs are already waiting for approval.
import { readJson, listDir, today } from './lib.mjs';

const topics = readJson('topics.json', { topics: [] }).topics;
const drafts = listDir('drafts').filter((f) => f.endsWith('.json')).map((f) => readJson(`drafts/${f}`));
const last = [...topics.filter((t) => ['draft', 'published'].includes(t.status)).map((t) => t.usedOn), ...drafts.map((d) => d?.created)].filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x || '')).sort().pop();
const days = last ? Math.round((Date.parse(today()) - Date.parse(last)) / 86400000) : 99;
const waiting = drafts.filter((d) => d?.status === 'draft').length;
if (days >= 5 && waiting < 3) { console.error(`::error::BLOG OVERDUE: no new draft for ${days} days (last one ${last}).`); process.exit(1); }
console.log(`Blog on schedule: last draft ${last}, ${days} day(s) ago, ${waiting} waiting for approval.`);
