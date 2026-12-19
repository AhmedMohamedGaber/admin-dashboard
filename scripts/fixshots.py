f = 'scripts/shots.cjs'
s = open(f, encoding='utf-8').read()
s = s.replace("""  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await page.evaluate((lang) => {
    localStorage.setItem('gaberx-lang', lang);
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    localStorage.setItem('gaberx-theme', 'light');
  }, LANG);""",
"""  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  /* Set the stored language before any app script runs, so the seeded data is built in
   * the language the screenshot is meant to show. */
  await page.evaluateOnNewDocument((lang) => {
    localStorage.setItem('gaberx-lang', lang);
    localStorage.setItem('gaberx-session-v1', JSON.stringify({ name: 'Noor Haddad', email: 'noor@gaberx.app' }));
    localStorage.setItem('gaberx-theme', 'light');
    ['gaberx-mail-v1', 'gaberx-chat-v1', 'gaberx-notifs-v1'].forEach((k) => localStorage.removeItem(k));
  }, LANG);
  await page.goto(BASE, { waitUntil: 'networkidle2' });""")
open(f, 'w', encoding='utf-8').write(s)

css = """
/* A sentence that happens to be Latin (a seeded message, a pasted note) sits inside an
 * Arabic page without being Arabic. plaintext lets each paragraph take its direction from
 * its own first strong character, so its full stop stays at the end of the sentence
 * instead of jumping to the front of it. */
[dir='rtl'] .notif-body,
[dir='rtl'] .notif-title,
[dir='rtl'] .mail-preview,
[dir='rtl'] .mail-body,
[dir='rtl'] .mail-subject,
[dir='rtl'] .chat-text,
[dir='rtl'] .msg-text,
[dir='rtl'] .activity-what,
[dir='rtl'] .empty p {
  unicode-bidi: plaintext;
}
"""
open('src/styles.css', 'a', encoding='utf-8').write(css)
print('ok')
