const puppeteer = require('puppeteer-core');

const BASE = 'http://127.0.0.1:4173/admin-dashboard/';
const ROUTES = ['', '#/analytics', '#/customers', '#/orders', '#/invoices', '#/products', '#/reports', '#/calendar', '#/kanban', '#/inbox', '#/chat', '#/files', '#/billing', '#/roles', '#/pricing', '#/team', '#/settings/account', '#/notifications', '#/activity', '#/profile', '#/uikit'];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.setItem('gaberx-lang', 'ar');
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    localStorage.setItem('gaberx-theme', 'light');
  });
  for (const hash of ROUTES) {
    await page.goto(BASE + hash, { waitUntil: 'networkidle2' });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 900));
    const res = await page.evaluate(() => {
      const docW = document.documentElement.scrollWidth;
      const winW = window.innerWidth;
      const over = [];
      if (docW > winW + 2) {
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.right > winW + 2 || r.left < -2) {
            const cs = getComputedStyle(el);
            if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') continue;
            over.push((el.className || el.tagName) + ' [' + Math.round(r.left) + ',' + Math.round(r.right) + ']');
          }
        }
      }
      return { docW, winW, over: [...new Set(over)].slice(0, 4) };
    });
    console.log((hash || '#/') + '  doc=' + res.docW + ' win=' + res.winW + (res.over.length ? '  OVERFLOW: ' + res.over.join(' | ') : '  ok'));
  }
  await browser.close();
})();
