/* Visitor counter: adds 1 to today's total for this page and source.
   No cookies, nothing stored on the device, no ID. Database side: tools/db/visitor-counter.sql */
(() => {
  if (location.hostname !== 'casedeck.eu' || navigator.webdriver) return;
  const nav = performance.getEntriesByType('navigation')[0];
  if (nav && nav.type !== 'navigate') return; // reload or back button is not a new view

  let from = '';
  try { from = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  const internal = from === location.hostname;
  const ref = (new URLSearchParams(location.search).get('ref') || '').toLowerCase();
  const source = internal ? 'internal'
    : ref ? ref.slice(0, 12)
    : /(^|\.)(google|bing|duckduckgo|ecosia|startpage|qwant)\./.test(from) ? 'search'
    : from ? 'other' : 'direct';

  fetch('https://kelsflzkjwdzbbzdvcby.supabase.co/rest/v1/rpc/count_view', {
    method: 'POST',
    keepalive: true,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: {
      apikey: 'sb_publishable_6D9SWqgs4LiNLEAcHP8LxQ_75O26RiS', // public key, can only add to the counter
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_page: location.pathname.replace(/index\.html$/, ''), p_source: source, p_visit: !internal }),
  }).catch(() => {});
})();
