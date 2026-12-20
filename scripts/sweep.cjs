const puppeteer = require('puppeteer-core');

const BASE = process.env.BASE || 'http://127.0.0.1:4173/admin-dashboard/';
const OUT = process.env.OUT || '/downloads/shots';

const ROUTES = [
  ['overview', ''], ['analytics', '#/analytics'], ['customers', '#/customers'],
  ['orders', '#/orders'], ['invoices', '#/invoices'], ['products', '#/products'],
  ['reports', '#/reports'], ['calendar', '#/calendar'], ['board', '#/kanban'],
  ['inbox', '#/inbox'], ['chat', '#/chat'], ['files', '#/files'], ['billing', '#/billing'],
  ['roles', '#/roles'], ['pricing', '#/pricing'], ['team', '#/team'],
  ['settings', '#/settings/account'], ['notifications', '#/notifications'],
  ['activity', '#/activity'], ['profile', '#/profile'], ['uikit', '#/uikit'], ['signin', '#/signin'],
];

/* Latin text that belongs on the page: seeded names, plan names, file names, ids,
 * units, the brand. Everything else that is still Latin is a leftover string. */
const DATA = [
  /^(GaberX|GABERX|GABERX|EN|CSV|KB|MB|B|USD|SAR|SSO|API|PDF|PNG|DOCX|XLSX|ZIP|SVG|MD|iOS|Safari|Chrome|macOS|Pro|Starter|Growth|Business|Enterprise|Owner|Admin|Viewer|Support lead|Finance, Northwind|Starter plan|Business plan)$/,
  /^(Noor Haddad|Clara Moreau|Yusuf Karim|Marta Silva|Owen Blake|Amara Nwosu|Lars Berg|Hana Sato|Ravi Menon|Amara Novak|Kofi Lindqvist|Deniz Aydin|Lena Bauer|Milo Rossi|Yara Ali|Ahmed Mohamed)$/,
  /^[\w.+-]+@[\w.-]+$/,
  /^(Asia\/Riyadh|UTC[+-]\d+)$/,
  /^(ORD|INV|K|F|M|C|T|D)-\w+$/,
  /^[\w-]+\.(md|png|svg|pdf|xlsx|csv|zip|ts|tsx)$/,
  /^[A-Z]{2,4}$/,
];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=ar'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('gaberx-lang', 'ar');
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    ['gaberx-mail-v1', 'gaberx-chat-v1', 'gaberx-notifs-v1'].forEach((k) => localStorage.removeItem(k));
  });
  await page.goto(BASE, { waitUntil: 'networkidle2' });

  const findings = [];
  for (const [name, hash] of ROUTES) {
    await page.goto(BASE + hash, { waitUntil: 'networkidle2' });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 900));
    const texts = await page.evaluate(() => {
      const out = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walk.nextNode())) {
        const s = (n.textContent || '').trim();
        if (s) out.push(s);
      }
      document.querySelectorAll('input[placeholder], [aria-label], [title]').forEach((el) => {
        ['placeholder', 'aria-label', 'title'].forEach((a) => {
          const v = el.getAttribute(a);
          if (v) out.push(v);
        });
      });
      return out;
    });
    const bad = new Set();
    for (const s of texts) {
      for (const word of s.match(/[A-Za-z][A-Za-z'’.-]{2,}/g) || []) {
        if (DATA.some((re) => re.test(word))) continue;
        bad.add(word);
      }
    }
    if (bad.size) findings.push({ route: name, words: [...bad].sort() });
  }

  await browser.close();
  console.log(JSON.stringify(findings, null, 1));
})();
