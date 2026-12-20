import json

d = {
  "{n} unread of {total} · read state and channel choices are saved in this browser":
      "{n} غير مقروء من {total} · حالة القراءة واختيارات القنوات محفوظة في هذا المتصفح",
  "Payout completed": "اكتمل التحويل",
  "Cohort export ready": "تصدير المجموعة جاهز",
  "Card expiring": "بطاقة تنتهي قريباً",
  "New Label signup": "تسجيل جديد في Label",
}
json.dump(d, open('/tmp/ar17.json', 'w'), ensure_ascii=False)

f = 'src/pages/Notifications.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""            {unread} unread of {notifs.length} · read state and channel choices are saved in this browser""",
"""            {tp('{n} unread of {total} · read state and channel choices are saved in this browser', {
              n: num(unread),
              total: num(notifs.length),
            })}""")
s = s.replace("""            {TABS.map((t) => (""", """            {TABS.map((key) => (""")
s = s.replace("""                {k.label}""", """                {t(k.label)}""")
s = s.replace("""                <div className="text-[12.5px] font-semibold text-ink">{p.label}</div>""",
              """                <div className="text-[12.5px] font-semibold text-ink">{t(p.label)}</div>""")
open(f, 'w', encoding='utf-8').write(s)

# language switch: the seeded mail, chat and notifications are stored copy, so they are
# dropped on a switch and rebuilt in the new language instead of staying in the old one.
f = 'src/i18n.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""    try {
      localStorage.setItem(KEY, l);
    } catch {""",
"""    try {
      /* The seeded mail, chat and notification text is stored as words, not keys, so a
       * language switch drops those three stores and lets them reseed in the new
       * language. Orders, products and settings are untouched. */
      localStorage.removeItem('gaberx-mail-v1');
      localStorage.removeItem('gaberx-chat-v1');
      localStorage.removeItem('gaberx-notifs-v1');
      localStorage.setItem(KEY, l);
    } catch {""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
