import json, re

d = {
    "{n} orders to {date} · every number here is computed from the seeded orders, not typed in":
        "{n} طلباً حتى {date} · كل رقم هنا محسوب من الطلبات التجريبية، لا مكتوب يدوياً",
    "{n} refunds": "{n} استرداد",
    "{n} pending": "{n} قيد الانتظار",
    "paid orders, {n} days": "طلبات مدفوعة، {n} يوماً",
    "Payments and deliveries built from the orders, plus the events you add here, saved in this browser":
        "مدفوعات وتوصيلات مبنية من الطلبات، مع الأحداث التي تضيفها هنا، محفوظة في هذا المتصفح",
    "{n} payments": "{n} دفعة",
    "{e} events seeded from {o} orders": "{e} حدثاً من {o} طلباً",
    "Month": "شهر", "Week": "أسبوع",
    "Product sync": "مزامنة المنتجات", "Onboarding session": "جلسة تعريفية",
    "Weekly standup": "اجتماع أسبوعي",
    "{n}% of {m}%": "{n}% من {m}%",
    "{n} points behind goal": "{n} نقطة تحت الهدف",
    "Two more checkouts a day closes the gap.": "عمليتا دفع إضافيتان يومياً تغلقان الفجوة.",
    "returning customers · {n}% of the base": "عملاء عائدون · {n}% من القاعدة",
    "See the cohorts": "عرض المجموعات",
    "{amount} total · best day {date}": "{amount} إجمالاً · أفضل يوم {date}",
    "Visited pricing": "زار صفحة الأسعار",
    "Started trial": "بدأ التجربة",
    "Added a payment method": "أضاف طريقة دفع",
    "Converted to Plus": "تحوّل إلى Plus",
    "Upgraded to Pro": "رقّى إلى Pro",
    "Share of sessions in range": "نسبة الجلسات في الفترة",
    "Percent of each cohort still active, by month since signup": "نسبة كل مجموعة ما زالت نشطة، شهرياً منذ التسجيل",
    "Jun 2026": "يونيو 2026", "Jul 2026": "يوليو 2026", "Aug 2026": "أغسطس 2026",
    "Sep 2026": "سبتمبر 2026", "Oct 2026": "أكتوبر 2026", "Nov 2026": "نوفمبر 2026",
    "Dec 2026": "ديسمبر 2026",
}
json.dump(d, open('/tmp/ar12.json', 'w'), ensure_ascii=False)

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:60]))
            continue
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

patch('src/pages/Calendar.tsx', [
("""          <div className="mt-1 text-[12px] text-muted">{thisMonth.filter((e) => e.kind === 'payment').length} payments</div>""",
 """          <div className="mt-1 text-[12px] text-muted">
            {tp('{n} payments', { n: num(thisMonth.filter((e) => e.kind === 'payment').length) })}
          </div>"""),
("""      <p className="mt-3 text-[11.5px] text-muted">{view === 'week' ? weekTitle : title} · {events.length} events seeded from {orders.length} orders</p>""",
 """      <p className="mt-3 text-[11.5px] text-muted">
        {view === 'week' ? weekTitle : title} · {tp('{e} events seeded from {o} orders', { e: num(events.length), o: num(orders.length) })}
      </p>"""),
("""            {(['month', 'week'] as const).map((v) => (""",
 """            {(['month', 'week'] as const).map((v) => ("""),
])
print('ok')
