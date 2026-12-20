const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:4173/';
const LANG = process.env.LANG_CODE || 'ar';
const OUT = process.env.OUT || '/downloads/shots';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;

const ROUTES = [
  ["order-detail", "#/order/ORD-2037"],
  ["customer-detail", "#/customer/CUS-1042"],
  ['overview', ''],
  ['analytics', '#/analytics'],
  ['customers', '#/customers'],
  ['orders', '#/orders'],
  ['invoices', '#/invoices'],
  ['products', '#/products'],
  ['reports', '#/reports'],
  ['calendar', '#/calendar'],
  ['board', '#/kanban'],
  ['inbox', '#/inbox'],
  ['chat', '#/chat'],
  ['files', '#/files'],
  ['billing', '#/billing'],
  ['roles', '#/roles'],
  ['pricing', '#/pricing'],
  ['team', '#/team'],
  ['settings', '#/settings/account'],
  ['notifications', '#/notifications'],
  ['activity', '#/activity'],
  ['profile', '#/profile'],
  ['uikit', '#/uikit'],
  ['signin', '#/signin'],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--lang=ar'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  /* Set the stored language before any app script runs, so the seeded data is built in
   * the language the screenshot is meant to show. */
  await page.evaluateOnNewDocument((lang) => {
    localStorage.setItem('gaberx-lang', lang);
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    ['gaberx-mail-v1', 'gaberx-chat-v1', 'gaberx-notifs-v1'].forEach((k) => localStorage.removeItem(k));
  }, LANG);
  await page.goto(BASE, { waitUntil: 'networkidle2' });

  const shots = [];
  for (const theme of ['light', 'dark']) {
    for (const [name, hash] of ROUTES) {
      if (ONLY && !ONLY.includes(name)) continue;
      await page.evaluate((t) => localStorage.setItem('gaberx-theme', t), theme);
      await page.goto(BASE + hash, { waitUntil: 'networkidle2' });
      await page.reload({ waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 1100));
      const file = `${OUT}/${LANG}-${theme}-${name}.png`;
      await page.screenshot({ path: file, fullPage: false });
      shots.push(file);
    }
  }

  // phone width, light only, main pages
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  for (const [name, hash] of ROUTES) {
    if (ONLY && !ONLY.includes(name)) continue;
    if (['signin'].includes(name) && !ONLY) continue;
    await page.evaluate(() => localStorage.setItem('gaberx-theme', 'light'));
    await page.goto(BASE + hash, { waitUntil: 'networkidle2' });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1100));
    const file = `${OUT}/${LANG}-phone-${name}.png`;
    await page.screenshot({ path: file, fullPage: false });
    shots.push(file);
  }

  // phone width, dark
  for (const [name, hash] of ROUTES) {
    if (ONLY && !ONLY.includes(name)) continue;
    if (['signin'].includes(name) && !ONLY) continue;
    await page.evaluate(() => localStorage.setItem('gaberx-theme', 'dark'));
    await page.goto(BASE + hash, { waitUntil: 'networkidle2' });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1100));
    const file = `${OUT}/${LANG}-phonedark-${name}.png`;
    await page.screenshot({ path: file, fullPage: false });
    shots.push(file);
  }

  await browser.close();
  console.log(shots.join('\n'));
})();
