const puppeteer = require('puppeteer-core');

const BASE = process.env.BASE || 'http://127.0.0.1:4173/admin-dashboard/';
const ROUTES = (process.env.ROUTES || 'overview,analytics,customers,orders,invoices,products,reports,calendar,kanban,inbox,chat,files,billing,roles,pricing,team,settings,notifications,activity,profile,uikit').split(',');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.setItem('gaberx-lang', 'ar');
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    localStorage.setItem('gaberx-theme', 'light');
  });

  for (const route of ROUTES) {
    const hash = route === 'overview' ? '' : '#/' + route;
    await page.goto(BASE + hash, { waitUntil: 'networkidle2' });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 900));
    const found = await page.evaluate(() => {
      const out = [];
      const walk = (el) => {
        for (const node of el.childNodes) {
          if (node.nodeType === 3) {
            const text = node.textContent.trim();
            if (text.length > 1 && /[A-Za-z]{2}/.test(text) && !/^[\d\s.,:/\-–—$%#@]+$/.test(text)) out.push(text);
          } else if (node.nodeType === 1) {
            const tag = node.tagName.toLowerCase();
            if (['script', 'style', 'svg'].includes(tag)) continue;
            for (const attr of ['placeholder', 'aria-label', 'title', 'alt']) {
              const v = node.getAttribute(attr);
              if (v && /[A-Za-z]{2}/.test(v)) out.push('[' + attr + '] ' + v);
            }
            walk(node);
          }
        }
      };
      walk(document.body);
      return [...new Set(out)];
    });
    console.log('=== ' + route + ' (' + found.length + ')');
    for (const f of found.slice(0, 40)) console.log('   ' + f.slice(0, 100));
  }
  await browser.close();
})();
