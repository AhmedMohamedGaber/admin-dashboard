import puppeteer from 'puppeteer-core';
import { setTimeout as sleep } from 'node:timers/promises';
const BASE = 'http://127.0.0.1:8125/admin-dashboard/';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
await page.goto(BASE, { waitUntil: 'networkidle2' });
await sleep(1200);
await page.evaluate(() => { const p = document.querySelector('input[type=password]'); p.value='lufo1234'; p.dispatchEvent(new Event('input',{bubbles:true})); });
await page.evaluate(() => { [...document.querySelectorAll('button')].find(b=>/sign in/i.test(b.innerText))?.click(); });
await sleep(1400);
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(BASE + '#/overview', { waitUntil: 'networkidle2' });
await sleep(1200);
const out = await page.evaluate(() => {
  const cw = document.documentElement.clientWidth;
  const bad = [];
  document.querySelectorAll('*').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > cw + 1) bad.push({ tag: el.tagName.toLowerCase(), cls: (el.className||'').toString().slice(0,46), right: Math.round(r.right), w: Math.round(r.width) });
  });
  return { cw, scrollW: document.documentElement.scrollWidth, bad: bad.slice(0,12) };
});
console.log(JSON.stringify(out));
await browser.close();
