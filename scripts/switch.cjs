/* Clicks the language switch the way a person would: Arabic -> English, reload,
 * English -> Arabic, and records what each step actually rendered. */
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:4173/admin-dashboard/';
const OUT = process.env.OUT || '/downloads/switch-shots';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    if (!localStorage.getItem('gaberx-switch-init')) {
      localStorage.setItem('gaberx-lang', 'ar');
      localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
      localStorage.setItem('gaberx-switch-init', '1');
    }
  });

  const snap = async (name) => {
    await sleep(900);
    await page.screenshot({ path: `${OUT}/${name}.png` });
    return page.evaluate(() => {
      const text = document.body.innerText;
      const arabic = text.match(/[\u0600-\u06FF][\u0600-\u06FF\s\u060C\u061F]*/g) || [];
      const latin = text.match(/[A-Za-z][A-Za-z'’\s-]{2,}/g) || [];
      return {
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        stored: localStorage.getItem('gaberx-lang'),
        arabicRuns: arabic.length,
        arabicSample: arabic.slice(0, 6),
        latinRuns: latin.length,
        latinSample: latin.slice(0, 12),
        board: (() => {
          try {
            const b = JSON.parse(localStorage.getItem('gaberx-board-v1') || '[]');
            return { columns: b.length, cards: b.reduce((a, c) => a + c.cards.length, 0), first: b[0] && b[0].title };
          } catch {
            return null;
          }
        })(),
        orders: (() => {
          try {
            return JSON.parse(localStorage.getItem('gaberx-orders-v2') || '[]').length;
          } catch {
            return null;
          }
        })(),
      };
    });
  };

  const out = {};

  await page.goto(`${BASE}#/orders`, { waitUntil: 'networkidle2' });
  out['1-ar-orders'] = await snap('1-ar-orders');

  /* Write something of our own into the chat, so the switch can be judged on whether
   * the user's own words survive while only the seeded copy changes language. */
  await page.goto(`${BASE}#/chat`, { waitUntil: 'networkidle2' });
  await sleep(700);
  const inputs = await page.$$('input');
  await inputs[inputs.length - 1].type('USER-TYPED-LINE');
  await page.keyboard.press('Enter');
  await sleep(500);
  out['1b-ar-chat'] = await snap('1b-ar-chat');
  out['1b-ar-chat'].hasTyped = await page.evaluate(() => document.body.innerText.includes('USER-TYPED-LINE'));
  out['1b-ar-chat'].seededLine = await page.evaluate(() => {
    const bubbles = Array.from(document.querySelectorAll('.msg, .bubble, [class*="bubble"]')).map((n) => n.textContent || '');
    return bubbles[0] || '';
  });

  /* click the switch and wait for the reload it performs */
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
    page.click('.lang-switch'),
  ]);
  out['2-en-orders'] = await snap('2-en-orders');

  await page.reload({ waitUntil: 'networkidle2' });
  out['3-en-reload'] = await snap('3-en-reload');

  await page.goto(`${BASE}#/pricing`, { waitUntil: 'networkidle2' });
  out['4-en-pricing'] = await snap('4-en-pricing');

  await page.goto(`${BASE}#/kanban`, { waitUntil: 'networkidle2' });
  out['5-en-board'] = await snap('5-en-board');

  await page.goto(`${BASE}#/chat`, { waitUntil: 'networkidle2' });
  await sleep(600);
  out['5b-en-chat'] = await snap('5b-en-chat');
  out['5b-en-chat'].hasTyped = await page.evaluate(() => document.body.innerText.includes('USER-TYPED-LINE'));
  await page.goto(`${BASE}#/notifications`, { waitUntil: 'networkidle2' });
  out['5c-en-notifs'] = await snap('5c-en-notifs');

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
    page.click('.lang-switch'),
  ]);
  out['6-ar-board'] = await snap('6-ar-board');

  await page.goto(`${BASE}#/orders`, { waitUntil: 'networkidle2' });
  out['7-ar-orders'] = await snap('7-ar-orders');

  await page.goto(`${BASE}#/chat`, { waitUntil: 'networkidle2' });
  out['8-ar-chat-back'] = await snap('8-ar-chat-back');
  out['8-ar-chat-back'].hasTyped = await page.evaluate(() => document.body.innerText.includes('USER-TYPED-LINE'));
  await page.goto(`${BASE}#/notifications`, { waitUntil: 'networkidle2' });
  out['9-ar-notifs'] = await snap('9-ar-notifs');

  const brief = {};
  for (const [k, v] of Object.entries(out)) {
    brief[k] = {
      lang: v.lang,
      dir: v.dir,
      stored: v.stored,
      arabicRuns: v.arabicRuns,
      latinRuns: v.latinRuns,
      arabicSample: v.arabicRuns ? v.arabicSample.slice(0, 4) : [],
      board: v.board,
      orders: v.orders,
      hasTyped: v.hasTyped,
      seededLine: v.seededLine,
    };
  }
  console.log(JSON.stringify(brief, null, 1));
  await browser.close();
})();
