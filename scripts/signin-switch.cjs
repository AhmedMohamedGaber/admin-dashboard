/* The switch on the signed-out sign-in screen: the first thing a buyer sees. */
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
    if (!localStorage.getItem('gaberx-signin-init')) {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('gaberx-lang', 'ar');
      localStorage.setItem('gaberx-signin-init', '1');
    }
  });

  const snap = async (name) => {
    await sleep(800);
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
        arabicSample: arabic.slice(0, 5),
        latinSample: latin.slice(0, 8),
      };
    });
  };

  const out = {};
  await page.goto(`${BASE}#/signin`, { waitUntil: 'networkidle2' });
  out['1-ar-signin'] = await snap('signin-1-ar');

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
    page.click('.signin-lang'),
  ]);
  out['2-en-signin'] = await snap('signin-2-en');

  await page.reload({ waitUntil: 'networkidle2' });
  out['3-en-signin-reload'] = await snap('signin-3-en-reload');

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
    page.click('.signin-lang'),
  ]);
  out['4-ar-signin-back'] = await snap('signin-4-ar-back');

  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
