import json

d = {
    "{n} conversations · {u} unread · messages you send are saved in this browser":
        "{n} محادثة · {u} غير مقروء · الرسائل التي ترسلها محفوظة في هذا المتصفح",
    "{f} files in {d} folders · {size} used · what you add is saved in this browser":
        "{f} ملفاً في {d} مجلدات · {size} مستخدمة · ما تضيفه محفوظ في هذا المتصفح",
    "{n} in this folder": "{n} في هذا المجلد",
    "{n} unread in the inbox · seeded mail plus what you send, all saved in this browser":
        "{n} غير مقروء في الوارد · بريد تجريبي مع ما ترسله، كله محفوظ في هذا المتصفح",
    "New folder": "مجلد جديد",
    "Upload": "رفع",
    "Upload is not wired. Everything here lives in this browser, so a file would have nowhere to go until":
        "الرفع غير موصول. كل شيء هنا يعيش في هذا المتصفح، فالملف لن يجد مكاناً يذهب إليه قبل",
    "Monthly revenue": "الإيراد الشهري",
    "Churn": "التسرّب",
    "Selected:": "المحدد:",
    "days": "أيام",
    "Renewal agreed for January.": "تم الاتفاق على التجديد لشهر يناير.",
    "Empty states say what happened and what to do next, never just a blank panel.":
        "حالات الفراغ تقول ما حدث وما الخطوة التالية، لا لوحة فارغة فقط.",
    "online": "متصل",
    "Business plan": "خطة Business",
    "Sent": "المُرسَل",
    "Archive": "الأرشيف",
}
json.dump(d, open('/tmp/ar10.json', 'w'), ensure_ascii=False)

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:60]))
            continue
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

patch('src/pages/Chat.tsx', [
("""            {threads.length} conversations · {unread} unread · messages you send are saved in this browser""",
 """            {tp('{n} conversations · {u} unread · messages you send are saved in this browser', {
              n: num(threads.length),
              u: num(unread),
            })}"""),
])

patch('src/pages/Files.tsx', [
("""            {files.filter((f) => f.kind !== 'folder').length} files in {files.filter((f) => f.kind === 'folder').length} folders · {size(totalSize)} used · what you add is saved in this browser""",
 """            {tp('{f} files in {d} folders · {size} used · what you add is saved in this browser', {
              f: num(files.filter((f) => f.kind !== 'folder').length),
              d: num(files.filter((f) => f.kind === 'folder').length),
              size: size(totalSize),
            })}"""),
("""        <span className="ml-2 text-[11.5px]">{visible.length} in this folder</span>""",
 """        <span className="ml-2 text-[11.5px]">{tp('{n} in this folder', { n: num(visible.length) })}</span>"""),
])

patch('src/pages/Inbox.tsx', [
("""          <p className="page-sub">{unreadInbox} unread in the inbox · seeded mail plus what you send, all saved in this browser</p>""",
 """          <p className="page-sub">
            {tp('{n} unread in the inbox · seeded mail plus what you send, all saved in this browser', {
              n: num(unreadInbox),
            })}
          </p>"""),
])
print('ok')
