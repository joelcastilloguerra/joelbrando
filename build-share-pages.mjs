// Generates /<case-id>/index.html share pages so every case has its own link preview
// (WhatsApp, iMessage, Slack etc. never see the #hash, so they need a real URL).
// Run after adding or editing a case:  node build-share-pages.mjs
// Preview image per case: og/<case-id>.jpg (1200x630)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://www.joelbrando.com';
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const start = html.indexOf('const cases = {');
if (start < 0) throw new Error('cases object not found in index.html');
const block = html.slice(start);
const BS = String.fromCharCode(92);
const clean = s => s.split(BS + "'").join("'").replace(/\s{2,}/g, ' ').trim();
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const Q = `(?:[^'${BS}${BS}]|${BS}${BS}.)*`;
const re = new RegExp(String.raw`^      '([a-z0-9-]+)': \{\r?\n\s+title: '(${Q})',[\s\S]*?subtitle: '(${Q})'[\s\S]*?overview: '(${Q})'`, 'gm');
let m, count = 0;
while ((m = re.exec(block))) {
  const [, id, t, sub, ov] = m;
  const title = `${clean(t)} | Joel Brando`;
  const desc = clean(ov);
  const img = `${SITE}/og/${id}.jpg`;
  if (!fs.existsSync(path.join(root, 'og', `${id}.jpg`))) console.warn(`! missing og/${id}.jpg`);
  const url = `${SITE}/${id}/`;
  const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Joel Brando" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:image" content="${img}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(desc)}" />
<meta name="twitter:image" content="${img}" />
<style>html{background:#0a0a0c;color:#bbb;font-family:system-ui,sans-serif}body{margin:0;display:grid;place-items:center;min-height:100vh}a{color:inherit}</style>
<script>location.replace('/#${id}');</script>
</head>
<body>
<p><a href="/#${id}">Open ${esc(clean(t))}</a></p>
</body>
</html>
`;
  fs.mkdirSync(path.join(root, id), { recursive: true });
  fs.writeFileSync(path.join(root, id, 'index.html'), page);
  console.log('built', id);
  count++;
}
console.log(count, 'share pages');
