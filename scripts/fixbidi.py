import json

d = {
  "$4,180 landed in the GaberX account.": "وصل 4,180 $ إلى حساب GaberX.",
  "Payout completed": "اكتمل التحويل",
}
json.dump(d, open('/tmp/ar18.json', 'w'), ensure_ascii=False)

# 1. the notification title of the first seeded row was never wrapped
f = 'src/store.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""{ id: 'n1', title: 'Payout completed',""", """{ id: 'n1', title: t('Payout completed'),""")
open(f, 'w', encoding='utf-8').write(s)

# 2. the kind badge on each row, and the title/body get a class for the bidi rule
f = 'src/pages/Notifications.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""                          <span className="text-[12.5px] font-semibold text-ink">{n.title}</span>""",
              """                          <span className="notif-title text-[12.5px] font-semibold text-ink">{n.title}</span>""")
s = s.replace("""                            {style.label}""", """                            {t(style.label)}""")
s = s.replace("""                        <div className="text-[12px] text-muted">{n.body}</div>""",
              """                        <div className="notif-body text-[12px] text-muted">{n.body}</div>""")
open(f, 'w', encoding='utf-8').write(s)

# 3. a trailing full stop after a Latin word belongs to the Arabic sentence, so mark it
f = 'src/i18n.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""export function t(text: string): string {
  if (current === 'en') return text;
  return AR[text] ?? text;
}""",
"""/* An Arabic sentence that ends in a Latin word ("... إلى باقة Label.") drags its full stop
 * into the Latin run, where it renders at the wrong end. A right-to-left mark before the
 * closing punctuation keeps the stop with the Arabic sentence it belongs to. */
const keepStop = (s: string): string =>
  current === 'ar' ? s.replace(/([^\\u0600-\\u06FF\\s])([.،؛!؟]+)$/, '$1\\u200F$2') : s;

export function t(text: string): string {
  if (current === 'en') return text;
  return keepStop(AR[text] ?? text);
}""")
s = s.replace("""  const base = current === 'en' ? template : AR[template] ?? template;
  return base.replace(/\\{(\\w+)\\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`));""",
"""  const base = current === 'en' ? template : AR[template] ?? template;
  return keepStop(base.replace(/\\{(\\w+)\\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`)));""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
