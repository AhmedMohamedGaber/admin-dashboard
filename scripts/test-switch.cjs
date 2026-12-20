const p = require('/downloads/repo/node_modules/puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 1280, height: 900 });
  await pg.goto('http://127.0.0.1:4173/admin-dashboard/', { waitUntil: 'networkidle2' });
  await pg.evaluate(() => {
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    localStorage.setItem('gaberx-lang', 'en');
    ['gaberx-mail-v1', 'gaberx-chat-v1', 'gaberx-notifs-v1'].forEach((k) => localStorage.removeItem(k));
  });
  await pg.reload({ waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 900));
  const before = await pg.evaluate(() => ({
    dir: document.documentElement.dir,
    title: document.querySelector('.page-title')?.textContent,
    nav: document.querySelector('.nav-text')?.textContent,
  }));
  // press the language switch in the topbar
  await pg.evaluate(() => {
    const btn = document.querySelector('.lang-switch');
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 2500));
  const after = await pg.evaluate(() => ({
    dir: document.documentElement.dir,
    lang: document.documentElement.lang,
    stored: localStorage.getItem('gaberx-lang'),
    title: document.querySelector('.page-title')?.textContent,
    nav: document.querySelector('.nav-text')?.textContent,
    body: document.querySelector('.page-sub')?.textContent?.slice(0, 40),
  }));
  await pg.goto('http://127.0.0.1:4173/admin-dashboard/#/notifications', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  const notif = await pg.evaluate(() => document.querySelector('.notif-title, .notif h4, .notif strong')?.textContent || document.body.innerText.slice(0, 120));
  console.log(JSON.stringify({ before, after, notif }, null, 1));
  await b.close();
})();
