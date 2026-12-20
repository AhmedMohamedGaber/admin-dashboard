const p = require('/downloads/repo/node_modules/puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await pg.goto('http://127.0.0.1:4173/admin-dashboard/', { waitUntil: 'networkidle2' });
  await pg.evaluate(() => {
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    localStorage.setItem('gaberx-lang', 'en');
  });
  await pg.goto('http://127.0.0.1:4173/admin-dashboard/#/reports', { waitUntil: 'networkidle2' });
  await pg.reload({ waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 900));
  const res = await pg.evaluate(() => {
    const base = document.documentElement.scrollWidth;
    const page = document.querySelector('.page');
    const out = { base, hits: [] };
    const kids = [...page.querySelectorAll('*')];
    for (const el of kids) {
      const prev = el.style.display;
      el.style.display = 'none';
      const w = document.documentElement.scrollWidth;
      el.style.display = prev;
      if (w < base) {
        out.hits.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 60), w });
        if (out.hits.length > 6) break;
      }
    }
    return out;
  });
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();
