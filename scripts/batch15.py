import json

d = {
    "4.6% of 5.0%": "4.6% من 5.0%",
    "0.4 points behind goal": "0.4 نقطة تحت الهدف",
    "returning customers · 68% of the base": "عملاء عائدون · 68% من القاعدة",
    "See the cohorts": "عرض المجموعات",
    "Sessions that ended in a paid order, against the 5% goal for the range.":
        "الجلسات التي انتهت بطلب مدفوع، مقابل هدف 5% للفترة.",
    "The latest day in the selected range, compared with the day before.":
        "آخر يوم في الفترة المحددة، مقارنة باليوم السابق.",
    "The strongest day in the range, with the week around it.":
        "أقوى يوم في الفترة، مع الأسبوع المحيط به.",
    "Listeners who came back this month, split by how recently they joined.":
        "المستمعون الذين عادوا هذا الشهر، موزعين حسب قِدَم انضمامهم.",
}
json.dump(d, open('/tmp/ar13.json', 'w'), ensure_ascii=False)

f = 'src/pages/Analytics.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace('''          link="See the cohorts"''', """          link={t('See the cohorts')}""")
s = s.replace("""          subtitle={`${metric === 'revenue' ? money(total) : num(total)} total · best day ${
            fmtDayMonth(new Date(best.date))
          }`}""",
"""          subtitle={tp('{amount} total · best day {date}', {
            amount: metric === 'revenue' ? money(total) : num(total),
            date: fmtDayMonth(new Date(best.date)),
          })}""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
