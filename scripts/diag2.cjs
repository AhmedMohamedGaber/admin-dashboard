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
    const all = [...document.querySelectorAll('body *')].map((el) => ({
      tag: el.tagName,
      cls: (el.className || '').toString().slice(0, 50),
      w: el.offsetWidth,
      sw: el.scrollWidth,
      cw: el.clientWidth,
    }));
    const widest = all.filter((e) => e.w > 400).sort((a, b) => b.w - a.w).slice(0, 8);
    const scrollers = all.filter((e) => e.sw > e.cw + 2).slice(0, 6);
    return { html: document.documentElement.offsetWidth, widest, scrollers };
  });
  console.log(JSON.stringify(info, null, 1));
  await b.close();
})();
