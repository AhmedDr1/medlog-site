/* Keeps the ?ref= tag of a shared link (wa, ig, tt, ...) while someone moves between our pages,
   so a signup on the second or third page still shows where it came from.
   The tag only travels in the link itself: no cookies, nothing stored on the device. */
(() => {
  const ref = (new URLSearchParams(location.search).get('ref') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 12);
  if (!ref) return;
  const tag = e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.origin !== location.origin) return;
    const u = new URL(a.href);
    if (u.searchParams.has('ref')) return; // also covers #links on the same page
    u.searchParams.set('ref', ref);
    a.href = u.href;
  };
  // pointerdown is early enough for "open in new tab", click covers the keyboard
  addEventListener('pointerdown', tag, true);
  addEventListener('click', tag, true);
})();
