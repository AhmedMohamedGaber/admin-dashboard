import json, sys

def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)
def sub(p, old, new):
    s = read(p)
    if old not in s:
        print('MISS', repr(old[:60])); sys.exit(1)
    write(p, s.replace(old, new, 1))

p = 'src/pages/Reports.tsx'
sub(p, "import { fmtDayMonth, money, moneyCompact, num, t, tp } from '../i18n';",
       "import { count, fmtDay, money, moneyCompact, num, t, tp } from '../i18n';")
sub(p, "              date: asOf,", "              date: fmtDay(new Date(asOf)),")
sub(p, """          { label: t('Revenue'), value: money(revenue), note: `${paid.length} ${paid.length === 1 ? t('paid order') : t('paid orders')}` },""",
       """          { label: t('Revenue'), value: money(revenue), note: count(paid.length, PAID_NOUN) },""")
sub(p, "const RANGES", """const PAID_NOUN = { en: ['paid order', 'paid orders'], ar: ['طلب مدفوع', 'طلبان مدفوعان', 'طلبات مدفوعة', 'طلباً مدفوعاً'] } as const;

const RANGES""")
# chart labels: 77 bars cannot each carry a date, and an Arabic month name is far wider than 12-16
sub(p, """            {months.map(([key, value]) => (""",
       """            {months.map(([key, value], i) => (""")
sub(p, """                <div className="text-[10.5px] text-muted">{fmtDayMonth(new Date(key))}</div>""",
       """                <div className="text-[10.5px] text-muted">{i % labelStep === 0 ? num(new Date(key).getDate()) : ''}</div>""")
sub(p, """  const paid = inRange.filter((o) => o.status === 'paid');""",
       """  const labelStep = Math.max(1, Math.ceil(months.length / 9));
  const paid = inRange.filter((o) => o.status === 'paid');""")
sub(p, """                        {o.status}""", """                        {t(o.status)}""")
sub(p, """<td className="px-3 py-1.5 text-muted">{o.date}</td>""",
       """<td className="px-3 py-1.5 text-muted">{fmtDay(new Date(o.date))}</td>""")
print('reports patched')
