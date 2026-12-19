import re

def patch(path, pairs, regexes=()):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:70]))
            continue
        s = s.replace(old, new)
    for pat, rep in regexes:
        s = re.sub(pat, rep, s)
    open(path, 'w', encoding='utf-8').write(s)

# ---------- Reports ----------
patch('src/pages/Reports.tsx', [
    ("""            {inRange.length} orders to {asOf} · every number here is computed from the seeded orders, not typed in""",
     """            {tp('{n} orders to {date} · every number here is computed from the seeded orders, not typed in', {
              n: num(inRange.length),
              date: asOf,
            })}"""),
    ("""note: `${refunded.length} ${refunded.length === 1 ? 'refund' : 'refunds'}` }""",
     """note: tp('{n} refunds', { n: num(refunded.length) }) }"""),
    ("""note: `${inRange.length - paid.length - refunded.length} pending` }""",
     """note: tp('{n} pending', { n: num(inRange.length - paid.length - refunded.length) }) }"""),
    ("""            <div className="text-[11.5px] text-muted">paid orders, {months.length} {months.length === 1 ? 'day' : 'days'}</div>""",
     """            <div className="text-[11.5px] text-muted">{tp('paid orders, {n} days', { n: num(months.length) })}</div>"""),
])

# ---------- Calendar ----------
patch('src/pages/Calendar.tsx', [
    ("""{t('month')}""", """{t('Month')}"""),
])

# ---------- Kanban ----------
patch('src/pages/Kanban.tsx', [
    ("""{t('columns')}""", """{t('Columns')}"""),
])
print('done')
