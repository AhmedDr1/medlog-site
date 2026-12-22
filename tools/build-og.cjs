// Share images (1200x630) for the Richtzahlen pages: node tools/build-og.cjs (needs Playwright and the Inter font)
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

const css = `*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#fff;font-family:Inter,sans-serif;color:#0b0b0c;position:relative;overflow:hidden}
.l{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:15px;font-weight:700;font-size:34px;letter-spacing:-.02em}.l img{width:56px;height:56px;border-radius:12px}
.m{position:absolute;left:72px;top:150px;bottom:120px;width:560px;display:flex;flex-direction:column;justify-content:center;gap:26px}
h1{letter-spacing:-.045em;font-weight:800;font-size:58px;line-height:1.06}
.s{font-size:25px;line-height:1.35;color:#6e6e73}
.f{position:absolute;left:72px;top:540px;font-size:22px;font-weight:600;color:#0e6e7e;display:flex;align-items:center;gap:10px}.f::before{content:"";width:12px;height:12px;border-radius:50%;background:#30d158}
.c{position:absolute;right:72px;top:50%;translate:0 -50%;width:450px;border:1px solid #ececf0;border-radius:32px;box-shadow:0 40px 60px -30px rgba(0,0,0,.3);padding:34px}
.t{font-size:21px;line-height:1.25;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 0;border-top:1px solid #e5e5ea}.t:first-child{border:0;padding-top:0}.t:last-child{padding-bottom:0}.t b{font-size:24px}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

(async () => {
  const { PAGES } = await import('./richtzahlen/pages.mjs');
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(root, 'logo.svg')).toString('base64');
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const page of PAGES) {
    const data = JSON.parse(fs.readFileSync(path.join(root, `tools/richtzahlen/${page.data}.json`)));
    const items = new Map(data.items.flatMap((i) => [i, ...(i.parts || [])]).map((i) => [i.id, i]));
    const rows = page.og.map((id) => `<div class="t"><span>${esc(items.get(id).name)}</span><b>${items.get(id).goal.toLocaleString('de-DE')}</b></div>`).join('');
    await tab.setContent(`<style>${css}</style><div class="l"><img src="${logo}">CaseDeck</div>
      <div class="m"><h1>Richtzahlen<br>${esc(page.title).replace('chirurgie', '&shy;chirurgie')}<br>Hamburg</h1><p class="s">Alle Zahlen auf einer Seite, mit Quelle.</p></div>
      <div class="f">casedeck.eu</div><div class="c">${rows}</div>`);
    await tab.screenshot({ path: path.join(root, `richtzahlen/${page.slug}/og-image.png`) });
  }
  await browser.close();
})();
