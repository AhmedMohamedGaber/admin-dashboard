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
  const info = await pg.evaluate(() => {
    const out = [];
    const vw = 390;
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > vw + 1 || r.right > vw + 1) {
        out.push({
          tag: el.tagName,
          cls: (el.className || '').toString().slice(0, 60),
          w: Math.round(r.width),
          right: Math.round(r.right),
          minw: getComputedStyle(el).minWidth,
          ov: getComputedStyle(el).overflowX,
        });
      }
    }
    return {
      inner: window.innerWidth,
      doc: document.documentElement.scrollWidth,
      bodyW: document.body.scrollWidth,
      items: out.slice(0, 12),
    };
  });
  console.log(JSON.stringify(info, null, 1));
  await b.close();
})();
