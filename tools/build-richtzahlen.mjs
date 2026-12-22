// Builds the public Richtzahlen pages: node tools/build-richtzahlen.mjs
// Data: tools/richtzahlen/*.json, copied from the app's checked catalogue
// (medlog: mobile/src/lib/richtzahlen/hamburg-2025.ts). Never edit numbers here.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('de-DE');

const SOURCE = 'https://aerztekammer-hamburg.org/wp-content/uploads/2026/01/WBO_2020_final_02092020_Aenderungsatzung_01072025.pdf';
const CHECKED = '22. Dezember 2026';

const PAGES = [
  {
    data: 'allgemeinchirurgie',
    slug: 'allgemeinchirurgie-hamburg',
    short: 'allg',
    description: 'Alle Richtzahlen für den Facharzt Allgemeinchirurgie in Hamburg: Appendektomie 25, Cholezystektomie 35, Leistenhernie 40 und mehr. Mit Quelle und Stand der Weiterbildungsordnung.',
    time: 'Die Weiterbildung dauert 72 Monate. Davon sind 18 Monate in Orthopädie und Unfallchirurgie, 18 Monate in Viszeralchirurgie, 6 Monate in der Notfallaufnahme und 6 Monate in der Intensivmedizin vorgesehen.',
    // Sample card: [name, done, Richtzahl id]
    sample: [['Cholezystektomie', 24, 'gs.resections.chole'], ['Leistenhernie', 40, 'gs.hernia.inguinal'], ['Appendektomie', 18, 'gs.resections.appendix']],
  },
];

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

for (const page of PAGES) {
  const data = JSON.parse(read(`tools/richtzahlen/${page.data}.json`));
  const byId = new Map(data.items.flatMap((i) => [i, ...(i.parts || [])]).map((i) => [i.id, i]));
  const sample = page.sample.map(([name, done, id]) => {
    const goal = byId.get(id).goal;
    const right = done >= goal ? '<em class="done">✓ Erreicht</em>' : `<em>${done} / ${goal}</em>`;
    return `<div class="rz-r"><div class="rz-l"><span>${esc(name)}</span>${right}</div><i style="--p:${Math.min(100, Math.round((done / goal) * 100))}%"></i></div>`;
  }).join('\n      ');
  const url = `https://casedeck.eu/richtzahlen/${page.slug}/`;
  const share = `Alle Richtzahlen ${data.name} für Hamburg auf einer Seite, mit Quelle: ${url}?ref=wa`;
  const html = read('tools/richtzahlen/template.html').replace(/\{\{(\w+)\}\}/g, (_, k) => ({
    name: esc(data.name),
    description: esc(page.description),
    url,
    slug: page.slug,
    short: page.short,
    time: esc(page.time),
    source: SOURCE,
    pages: data.pages,
    wbo: data.wboNumber,
    checked: CHECKED,
    share: 'https://wa.me/?text=' + encodeURIComponent(share),
    table: table(data.items),
    sample,
  })[k] ?? (() => { throw new Error('unknown placeholder ' + k); })());
  mkdirSync(new URL(`richtzahlen/${page.slug}/`, root), { recursive: true });
  writeFileSync(new URL(`richtzahlen/${page.slug}/index.html`, root), html);
  console.log(`${page.slug}: ${[...byId.values()].filter((i) => i.goal !== null).length} Richtzahlen`);
}
