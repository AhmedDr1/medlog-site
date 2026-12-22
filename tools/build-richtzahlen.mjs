// Builds the public Richtzahlen pages: node tools/build-richtzahlen.mjs
// Data: tools/richtzahlen/*.json, copied from the app's checked catalogue
// (medlog: mobile/src/lib/richtzahlen/hamburg-2025.ts). Never edit numbers here.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PAGES } from './richtzahlen/pages.mjs';

const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('de-DE');

const SOURCE = 'https://aerztekammer-hamburg.org/wp-content/uploads/2026/01/WBO_2020_final_02092020_Aenderungsatzung_01072025.pdf';
const CHECKED = '22. Dezember 2026';


const clean = (t) => t.replace(/^davon /, '').replace(/, (davon|insbesondere)$/, '');
// The WBO wording is shown only where it says more than our short name.
const norm = (t) => t.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/c/g, 'k').replace(/kystek/g, 'zystek');
const FILLER = /^(operative|therapie|untersuchungen|anlagen|sonographische|notfallsonographien)$/;
const addsNothing = (text, name) => text.toLowerCase().split(/[^a-zäöüß]+/)
  .filter((w) => w.length > 4 && !FILLER.test(w))
  .every((w) => norm(name).includes(norm(w).slice(0, 5)));
const nobreak = (t) => t.replace(/ -(?=[a-zäöü])/g, ' \u2011');

function row(item, part) {
  const text = clean(item.text);
  const wording = addsNothing(text, item.name) ? '' : `<small>${esc(text[0].toUpperCase() + text.slice(1))}</small>`;
  const goal = item.goal === null ? '<td></td>' : `<td>${fmt(item.goal)}</td>`;
  const cls = part ? ' class="part"' : '';
  return `<tr${cls}><th scope="row">${part ? '<span class="vh">davon </span>' : ''}${esc(nobreak(item.name))}${wording}</th>${goal}</tr>`
    + (item.parts || []).map((p) => '\n' + row(p, true)).join('');
}

function table(items) {
  const groups = [];
  for (const it of items) {
    const last = groups.at(-1);
    if (last && last.section === it.section) last.items.push(it);
    else groups.push({ section: it.section, items: [it] });
  }
  return groups.map((g) => `<tbody>
<tr class="sec"><th scope="rowgroup" colspan="2">${esc(g.section)}</th></tr>
${g.items.map((i) => row(i)).join('\n')}
</tbody>`).join('\n');
}

const load = (page) => JSON.parse(read(`tools/richtzahlen/${page.data}.json`));
const index = (data) => new Map(data.items.flatMap((i) => [i, ...(i.parts || [])]).map((i) => [i.id, i]));
const fill = (template, values) => template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in values)) throw new Error('unknown placeholder ' + k);
  return values[k];
});
const template = read('tools/richtzahlen/template.html');
const links = (list) => list.map((p) => `<li><a href="/richtzahlen/${p.slug}/">${esc(p.title)}</a></li>`).join('\n    ');

for (const page of PAGES) {
  const data = load(page);
  const byId = index(data);
  const get = (id) => byId.get(id) ?? (() => { throw new Error('unknown Richtzahl ' + id); })();
  const sample = page.sample.map(([id, done]) => {
    const { name, goal } = get(id);
    const right = done >= goal ? '<em class="done">✓ Erreicht</em>' : `<em>${done} / ${goal}</em>`;
    return `<div class="rz-r"><div class="rz-l"><span>${esc(name)}</span>${right}</div><i style="--p:${Math.min(100, Math.round((done / goal) * 100))}%"></i></div>`;
  }).join('\n      ');
  const url = `https://casedeck.eu/richtzahlen/${page.slug}/`;
  const top = page.og.slice(0, 3).map((id) => `${get(id).name} ${fmt(get(id).goal)}`).join(', ');
  const html = fill(template, {
    title: esc(page.title),
    name: esc(data.name),
    noun: page.noun,
    description: esc(`Alle Richtzahlen für den Facharzt ${data.name} in Hamburg: ${top} und mehr. Mit Quelle und Stand der Weiterbildungsordnung.`),
    url,
    short: page.short,
    time: esc(page.time),
    source: SOURCE,
    pages: data.pages,
    wbo: data.wboNumber,
    checked: CHECKED,
    share: 'https://wa.me/?text=' + encodeURIComponent(`Alle Richtzahlen ${page.title} für Hamburg auf einer Seite, mit Quelle: ${url}?ref=wa`),
    table: table(data.items),
    sample,
    others: links(PAGES.filter((p) => p !== page)),
  });
  mkdirSync(new URL(`richtzahlen/${page.slug}/`, root), { recursive: true });
  writeFileSync(new URL(`richtzahlen/${page.slug}/index.html`, root), html);
  console.log(`${page.slug}: ${[...byId.values()].filter((i) => i.goal !== null).length} Richtzahlen`);
}

// Overview page /richtzahlen/, with the same styles as the specialty pages.
const style = template.match(/<style>[\s\S]*?<\/style>/)[0];
writeFileSync(new URL('richtzahlen/index.html', root), fill(read('tools/richtzahlen/overview.html'), { style, links: links(PAGES) }));

writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'richtzahlen/', ...PAGES.map((p) => `richtzahlen/${p.slug}/`)].map((p) => `  <url><loc>https://casedeck.eu/${p}</loc></url>`).join('\n')}
</urlset>
`);
