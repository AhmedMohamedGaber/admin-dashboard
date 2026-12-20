import json, re

d = {
    "All": "الكل", "Unread": "غير مقروء", "Read": "مقروء",
    "Payments": "المدفوعات", "Push": "إشعارات فورية",
    "Today": "اليوم", "Yesterday": "أمس", "Earlier": "أقدم",
    "Go to": "انتقل إلى", "Actions": "إجراءات", "Customers": "العملاء", "Orders": "الطلبات",
    "Mark {title} unread": "تعليم {title} كغير مقروء",
    "Mark {title} read": "تعليم {title} كمقروء",
    "Dismiss {title}": "إغلاق {title}",
    "{label} notifications": "إشعارات {label}",
    "{n}m ago": "قبل {n} دقيقة",
    "{n}h ago": "قبل {n} ساعة",
    "{n}d ago": "قبل {n} يوم",
    "Payment": "دفعة", "Report": "تقرير", "Alert": "تنبيه",
}
json.dump(d, open('/tmp/ar9.json', 'w'), ensure_ascii=False)

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:60]))
            continue
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

patch('src/pages/Notifications.tsx', [
("""const TABS = ['All', t('Unread'), t('Read')] as const;""",
 """const TABS = ['All', 'Unread', 'Read'] as const;"""),
("""  payment: { label: 'Payment', bg: 'var(--accent-soft)' },""",
 """  payment: { label: 'Payment', bg: 'var(--accent-soft)' },"""),
("""  { id: 'payment', label: 'Payments' },""", """  { id: 'payment', label: 'Payments' },"""),
("""  { key: 'push', label: 'Push', note: t('Browser notifications, off by default') },""",
 """  { key: 'push', label: 'Push', note: t('Browser notifications, off by default') },"""),
("""  if (mins < 60) return `${mins}m ago`;""", """  if (mins < 60) return tp('{n}m ago', { n: num(mins) });"""),
("""  if (hours < 24) return `${hours}h ago`;""", """  if (hours < 24) return tp('{n}h ago', { n: num(hours) });"""),
("""  return `${days}d ago`;""", """  return tp('{n}d ago', { n: num(days) });"""),
("""  if (age < 86_400_000) return 'Today';""", """  if (age < 86_400_000) return t('Today');"""),
("""            aria-label={n.read ? `Mark ${n.title} unread` : `Mark ${n.title} read`}""",
 """            aria-label={n.read ? tp('Mark {title} unread', { title: n.title }) : tp('Mark {title} read', { title: n.title })}"""),
("""            aria-label={`Dismiss ${n.title}`}""", """            aria-label={tp('Dismiss {title}', { title: n.title })}"""),
("""              aria-label={`${p.label} notifications`}""", """              aria-label={tp('{label} notifications', { label: t(p.label) })}"""),
])

patch('src/components/CommandPalette.tsx', [
("""      hint: `${o.plan} · $${o.amount} · ${o.status}`,""",
 """      hint: `${t(o.plan)} · ${money(o.amount)} · ${t(o.status)}`,"""),
("""      hint: `${c.email} · ${c.plan}`,""", """      hint: `${c.email} · ${t(c.plan)}`,"""),
])
print('ok')
