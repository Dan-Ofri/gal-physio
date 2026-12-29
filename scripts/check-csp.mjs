// Fails when an inline script in dist/ is not allowed by the policy in
// vercel.json, or when the policy still allows one that is gone. A browser blocks
// a script whose hash is missing without telling the visitor: the mobile menu or
// the contact form simply stops working. The e2e suite cannot see it, because
// `astro preview` does not send the policy. A package update is enough to cause
// it: Astro minifies these scripts, so a new version can change their bytes.
// Run after `npm run build`.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

if (!existsSync('dist')) {
  console.error('check:csp needs a build. Run `npm run build` first.');
  process.exit(1);
}

const policy = JSON.parse(readFileSync('vercel.json', 'utf8'))
  .headers.flatMap((rule) => rule.headers)
  .find(({ key }) => key === 'Content-Security-Policy')?.value;
const scriptSrc = policy?.match(/script-src ([^;]+)/)?.[1];
if (!scriptSrc) throw new Error('No script-src found in vercel.json');
const allowed = new Set([...scriptSrc.matchAll(/'(sha256-[^']+)'/g)].map((match) => match[1]));

// Hash -> the pages that carry it.
const found = new Map();
const pages = readdirSync('dist', { recursive: true }).filter((file) => file.endsWith('.html'));
for (const page of pages) {
  const html = readFileSync(join('dist', page), 'utf8');
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    // External files are covered by 'self', and JSON-LD is data the browser never runs.
    if (/\ssrc=/.test(attributes) || attributes.includes('application/ld+json')) continue;
    const hash = `sha256-${createHash('sha256').update(body).digest('base64')}`;
    found.set(hash, [...(found.get(hash) ?? []), page]);
  }
}
if (found.size === 0) throw new Error('No inline scripts found in dist/, so nothing was checked');

const missing = [...found].filter(([hash]) => !allowed.has(hash));
const stale = [...allowed].filter((hash) => !found.has(hash));
for (const [hash, where] of missing) {
  console.error(`Blocked in production, add to script-src: '${hash}' (${where.join(', ')})`);
}
for (const hash of stale) console.error(`No script uses it, remove from script-src: '${hash}'`);

if (missing.length || stale.length) {
  console.error('check:csp failed. Update script-src in vercel.json.');
  process.exit(1);
}
console.log(`check:csp passed (${found.size} inline scripts on ${pages.length} pages).`);
