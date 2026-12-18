/* Renders the README banner and the social card from the app icon, using the
 * running build for the dashboard screenshot. Run with the preview server up:
 *   node scripts/brand.mjs http://localhost:4173/admin-dashboard/
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] ?? 'http://localhost:4173/admin-dashboard/';
const CHROME = process.env.CHROME_PATH ?? '/opt/google/chrome/chrome';
const root = path.resolve(import.meta.dirname, '..');
const fontDir = path.join(root, 'node_modules/@fontsource-variable/dm-sans/files');
const font = fs.readFileSync(path.join(fontDir, 'dm-sans-latin-wght-normal.woff2')).toString('base64');
const iconSvg = fs.readFileSync(path.join(root, 'public/gaberx-icon.svg'), 'utf8');
const icon = `data:image/svg+xml;base64,${Buffer.from(iconSvg).toString('base64')}`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--font-render-hinting=none'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 950, deviceScaleFactor: 2 });
await page.goto(`${BASE}#/overview`, { waitUntil: 'networkidle0' });
await page.evaluate(() => {
  localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Ahmed Mohamed', email: 'ahmed@gaberx.app' }));
  localStorage.setItem('gaberx-theme', 'light');
});
await page.reload({ waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 1400));
const shot = await page.screenshot({ type: 'png' });
fs.writeFileSync(path.join(root, 'docs/img/app-overview.png'), shot);
const appShot = `data:image/png;base64,${shot.toString('base64')}`;

const shell = (body, w, h) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'DM Sans';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 1000;font-display:block}
*{box-sizing:border-box;margin:0}
body{width:${w}px;height:${h}px;font-family:'DM Sans',system-ui,sans-serif;background:#F2E8D5;color:#0E2A22;overflow:hidden}
</style></head><body>${body}</body></html>`;

const banner = shell(
  `<div class="wrap">
    <div class="glow a"></div><div class="glow b"></div>
    <div class="left">
      <div class="lock"><img class="mark" src="${icon}" width="86" height="86"><span class="wordmark">GABERX</span></div>
      <h1>admin-dashboard</h1>
      <p>React + TypeScript admin dashboard</p>
      <span class="kicker">REACT &middot; TYPESCRIPT &middot; VITE</span>
    </div>
    <div class="right"><img class="app" src="${appShot}"></div>
    <div class="rule"></div>
  </div>
  <style>
    .wrap{position:relative;width:100%;height:100%;padding:56px 64px;display:flex;align-items:center;gap:40px}
    .rule{position:absolute;left:0;top:0;right:0;height:6px;background:#0E2A22}
    .glow{position:absolute;border-radius:999px;pointer-events:none}
    .glow.a{width:520px;height:520px;right:-90px;top:-170px;background:#0E2A22;opacity:.05}
    .glow.b{width:360px;height:360px;right:180px;bottom:-200px;background:#C4623C;opacity:.12}
    .left{flex:0 0 570px;position:relative;z-index:2}
    .lock{display:flex;align-items:center;gap:18px;margin-bottom:34px}
    .mark{border-radius:20px;display:block}
    .wordmark{font-size:26px;font-weight:800;letter-spacing:.18em;color:#0E2A22}
    h1{font-size:64px;line-height:1.02;font-weight:800;letter-spacing:-2px;margin-bottom:16px;white-space:nowrap}
    p{font-size:27px;color:#3E4F45;margin-bottom:22px}
    .kicker{font-size:13px;letter-spacing:.2em;color:#6E7C72;font-weight:600}
    .right{flex:1;position:relative;z-index:2;display:flex;justify-content:flex-end}
    .app{width:100%;max-width:640px;border-radius:16px;border:1px solid rgba(14,42,34,.14);box-shadow:0 26px 60px rgba(14,42,34,.22);object-fit:cover;object-position:left top;height:330px}
  </style>`,
  1280,
  420,
);

const og = shell(
  `<div class="wrap">
    <div class="glow a"></div><div class="glow b"></div>
    <div class="head">
      <img class="mark" src="${icon}" width="112" height="112">
      <div>
        <div class="wordmark">GABERX</div>
        <h1>Admin dashboard</h1>
        <p>React + TypeScript admin dashboard with role-based access</p>
      </div>
    </div>
    <img class="app" src="${appShot}">
    <div class="rule"></div>
  </div>
  <style>
    .wrap{position:relative;width:100%;height:100%;padding:64px 72px 0;overflow:hidden}
    .rule{position:absolute;left:0;top:0;right:0;height:8px;background:#0E2A22}
    .glow{position:absolute;border-radius:999px;pointer-events:none}
    .glow.a{width:640px;height:640px;right:-200px;top:-260px;background:#0E2A22;opacity:.06}
    .glow.b{width:420px;height:420px;left:-160px;bottom:-220px;background:#C4623C;opacity:.13}
    .head{display:flex;align-items:center;gap:28px;position:relative;z-index:2;margin-bottom:38px}
    .mark{border-radius:26px;display:block}
    .wordmark{font-size:20px;font-weight:800;letter-spacing:.22em;color:#6E7C72;margin-bottom:8px}
    h1{font-size:64px;line-height:1;font-weight:800;letter-spacing:-2px;margin-bottom:12px}
    p{font-size:25px;color:#3E4F45}
    .app{position:relative;z-index:2;width:100%;height:330px;object-fit:cover;object-position:left top;border-radius:18px 18px 0 0;border:1px solid rgba(14,42,34,.14);border-bottom:0;box-shadow:0 -4px 40px rgba(14,42,34,.18)}
  </style>`,
  1200,
  630,
);

const render = async (html, w, h, out, scale = 2) => {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: scale });
  await p.setContent(html, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 250));
  await p.screenshot({ path: out, type: 'png' });
  await p.close();
  console.log('wrote', out);
};

await render(banner, 1280, 420, path.join(root, 'docs/banner.png'));
await render(og, 1200, 630, path.join(root, 'docs/img/social-card.png'), 1);
await browser.close();
