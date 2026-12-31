// Copies the site into dist/, then checks it. No packages and no network needed.
// SITE_STAGE=preview (default) keeps everything out of search engines.
// SITE_STAGE=live allows indexing, and fails while any preview-only content remains.
// LAUNCH_DATE=YYYY-MM-DD goes with live: the day the site launched, shown on Privacy as its effective date.
import {cp, mkdir, readFile, readdir, rm, stat, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';

const root = process.cwd(), out = path.join(root, 'dist');
const stage = process.env.SITE_STAGE || 'preview';
if (!['preview', 'live'].includes(stage)) throw Error('SITE_STAGE must be preview or live.');
if (stage !== 'live' && process.env.CONTEXT === 'production') throw Error('Not approved for production. See LAUNCH.md.');

const launchDate = process.env.LAUNCH_DATE || '';
const launchDay = new Date(launchDate + 'T00:00:00Z');
if (stage === 'live' && (!/^\d{4}-\d{2}-\d{2}$/.test(launchDate) || isNaN(launchDay) || launchDay.toISOString().slice(0, 10) !== launchDate))
  throw Error('Set LAUNCH_DATE to the launch day, as YYYY-MM-DD. See LAUNCH.md.');
const previewVersion = '<p class="policy-version">Preview of the new site · Takes effect the day it goes live</p>';

const publish = ['index.html', 'about.html', 'services.html', 'services', 'portfolio.html', 'process.html', 'resources.html',
  'resources', 'guides', 'industry-benchmarks.html', 'contact.html', 'privacy.html', '404.html', 'assets', 'concepts', 'boomer-os',
  'download', '_headers', '_redirects', 'robots.txt', 'sitemap.xml', 'llms.txt', 'site.webmanifest'];
await rm(out, {recursive: true, force: true});
await mkdir(out, {recursive: true});
for (const name of publish) await cp(path.join(root, name), path.join(out, name), {recursive: true});

async function walk(dir) {
  const groups = await Promise.all((await readdir(dir, {withFileTypes: true})).map(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
  return groups.flat();
}
const files = await walk(out);
const rel = f => path.relative(out, f).split(path.sep).join('/');
const errors = [];
// Unlisted in both stages: the concepts, the Boomer OS pages and the 404 page.
const unlisted = f => /^(concepts\/|boomer-os\/|404\.html$)/.test(rel(f));

if (stage === 'preview') {
  await writeFile(path.join(out, 'robots.txt'), '# Preview of the redesign. Do not index.\nUser-agent: *\nDisallow: /\n');
  const headers = path.join(out, '_headers');
  await writeFile(headers, (await readFile(headers, 'utf8')).replace('/*\n', '/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n'));
}

const redirects = new Set((await readFile(path.join(out, '_redirects'), 'utf8')).split('\n').filter(l => l.startsWith('/')).map(l => l.split(/\s+/)[0]));
const exists = async p => (await stat(p).catch(() => null))?.isFile();
async function resolves(pathname) {
  const p = path.join(out, decodeURIComponent(pathname));
  if (pathname.endsWith('/')) return exists(path.join(p, 'index.html'));
  return await exists(p) || await exists(p + '.html');
}
let links = 0;
const ids = new Map();
const idsOf = async f => { if (!ids.has(f)) ids.set(f, new Set([...(await readFile(f, 'utf8')).matchAll(/\bid=["']([^"']+)/g)].map(m => m[1]))); return ids.get(f); };
for (const file of files.filter(f => f.endsWith('.html'))) {
  let html = await readFile(file, 'utf8');
  const name = rel(file);
  if (!/name=["']robots["'][^>]*noindex/i.test(html)) errors.push(`${name}: missing noindex in the source`);
  if (stage === 'live' && !unlisted(file)) {
    html = html.replace(/<meta name="robots" content="noindex,nofollow">/, '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">');
    if (/name=["']robots["'][^>]*noindex/i.test(html)) errors.push(`${name}: still noindex`);
    if (name === 'privacy.html') {
      if (!html.includes(previewVersion)) errors.push('privacy.html: the line for the effective date is missing');
      const day = launchDay.toLocaleDateString('en-CA', {dateStyle: 'long', timeZone: 'UTC'});
      html = html.replace(previewVersion, `<p class="policy-version">Effective <time datetime="${launchDate}">${day}</time></p>`);
    }
    for (const left of ['Preview of the new site', 'on the live site', 'Working preview', 'working preview', 'Draft preview', 'Draft for review', 'Not yet effective', 'Portrait coming soon', 'This is a preview', 'This preview', 'this preview', 'data-preview="true"'])
      if (html.includes(left)) errors.push(`${name}: preview-only content remains: ${left}`);
    await writeFile(file, html);
  }
  // One Netlify form, on Contact. Home posts to it too, so every message lands in the same inbox.
  if (name !== 'contact.html' && /data-netlify=|<form[^>]*\bnetlify\b/i.test(html)) errors.push(`${name}: only Contact registers a form`);
  if (name === 'index.html' && !/name="form-name" type="hidden" value="contact"/.test(html)) errors.push('index.html: the form is not connected');
  if (name === 'contact.html' && !/<form name="contact"[^>]*data-netlify="true"/.test(html)) errors.push('contact.html: the form is not connected');
  if (!unlisted(file) && /boomerautomationinc(@|&#64;)gmail/.test(html)) errors.push(`${name}: the address is admin@boomerautomation.com`);
  if (/stefansaladino\.github\.io|images\.pexels\.com/.test(html)) errors.push(`${name}: depends on another site`);
  if (!unlisted(file)) {
    if (!/<meta name="description" content="[^"]{50,170}"/.test(html)) errors.push(`${name}: needs a description of 50 to 170 characters`);
    const data = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    try {
      if (/"(aggregateRating|review)"/.test(data[1])) errors.push(`${name}: keep reviews out of the structured data (Google does not allow a business's own)`);
      JSON.parse(data[1]);
    } catch { errors.push(`${name}: structured data is missing or not valid`); }
  }
  const refs = [], markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1');
  for (const m of markup.matchAll(/(?<![\w-])(?:href|src|poster|data-pour)=["']([^"']+)["']/g)) refs.push(m[1]);
  for (const m of markup.matchAll(/(?:srcset|imagesrcset)=["']([^"']+)["']/g)) refs.push(...m[1].split(',').map(s => s.trim().split(/\s+/)[0]));
  for (const m of markup.matchAll(/content=["'](https:\/\/boomerautomation\.com\/[^"']*)["']/g)) refs.push(m[1].replace('https://boomerautomation.com', ''));
  for (const raw of refs) {
    if (raw.startsWith('#')) {
      if (raw.length > 1 && !name.startsWith('concepts/') && !(await idsOf(file)).has(raw.slice(1))) errors.push(`${name}: no section ${raw}`);
      continue;
    }
    const url = new URL(raw.replaceAll('&amp;', '&'), 'https://site.invalid/' + name);
    if (url.origin !== 'https://site.invalid') continue;
    links++;
    if (redirects.has(url.pathname)) { errors.push(`${name}: links to a redirect: ${raw}`); continue; }
    if (!await resolves(url.pathname)) { errors.push(`${name}: missing ${raw}`); continue; }
    if (url.hash.length > 1 && !name.startsWith('concepts/')) {
      const base = path.join(out, url.pathname);
      const target = url.pathname.endsWith('/') ? path.join(base, 'index.html') : base + '.html';
      if (await exists(target) && !(await idsOf(target)).has(url.hash.slice(1))) errors.push(`${name}: no section ${raw}`);
    }
  }
}
for (const line of (await readFile(path.join(out, '_redirects'), 'utf8')).split('\n').filter(l => l.startsWith('/')))
  if (!await resolves(line.split(/\s+/)[1])) errors.push(`_redirects: target missing: ${line}`);
for (const m of (await readFile(path.join(out, 'sitemap.xml'), 'utf8')).matchAll(/<loc>https:\/\/boomerautomation\.com([^<]*)/g))
  if (!await resolves(m[1])) errors.push(`sitemap.xml: missing ${m[1]}`);
for (const file of files.filter(f => /\.m?js$/.test(f))) execFileSync(process.execPath, ['--check', file], {stdio: 'inherit'});

if (errors.length) { console.error(errors.join('\n')); throw Error(`${errors.length} problem(s) found.`); }
console.log(`${stage.toUpperCase()} BUILD PASSED: ${files.filter(f => f.endsWith('.html')).length} pages, ${links} local links and files checked.`);
