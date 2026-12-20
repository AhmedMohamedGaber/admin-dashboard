f = 'src/pages/Overview.tsx'
s = open(f, encoding='utf-8').read()

pairs = [
("""  const pct = (a: number, b: number) => `${(b === 0 ? 0 : ((a - b) / b) * 100).toFixed(1)}%`;""",
 """  const pct = (a: number, b: number) =>
    `${num(b === 0 ? 0 : ((a - b) / b) * 100, { maximumFractionDigits: 1 })}٪`;"""),

("""    eyebrow: `${dayLabel} · last ${range} days`,
    caption: `Revenue net of refunds, day by day, for the last ${range} days.`,""",
 """    eyebrow: tp('{day} · last {range} days', { day: dayLabel, range: num(Number(range)) }),
    caption: tp('Revenue net of refunds, day by day, for the last {range} days.', { range: num(Number(range)) }),"""),

("""    deltaValue: `${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%`,""",
 """    deltaValue: `${deltaPct >= 0 ? '+' : '−'}${num(Math.abs(deltaPct), { maximumFractionDigits: 1 })}٪`,"""),

("""    deltaNote: `on the previous ${range} days`,""",
 """    deltaNote: tp('on the previous {range} days', { range: num(Number(range)) }),"""),

("""      { label: 'Paid orders', value: num(Math.round(revenue / (avgOrder || 1))) },""",
 """      { label: t('Paid orders'), value: num(Math.round(revenue / (avgOrder || 1))) },"""),

("""      { label: t('Best day'), value: `${bestLabel} · ${money(bestDay.revenue)}` },
      { label: t('Against target'), value: `${Math.round((revenue / target) * 100)}%` },""",
 """      { label: t('Best day'), value: `${bestLabel} · ${money(bestDay.revenue)}` },
      { label: t('Against target'), value: `${num(Math.round((revenue / target) * 100))}٪` },"""),

("""    sentence: `Sales averaged ${money(avgDay)} a day and closed ${Math.abs(deltaPct).toFixed(1)}% ${
      deltaPct >= 0 ? 'ahead of' : 'behind'
    } the previous ${range} days; ${bestLabel} did the most at ${money(bestDay.revenue)}.`,""",
 """    sentence: tp('Sales averaged {avg} a day and closed {pct}% {dir} the previous {range} days; {day} did the most at {best}.', {
      avg: money(avgDay),
      pct: num(Math.abs(deltaPct), { maximumFractionDigits: 1 }),
      dir: deltaPct >= 0 ? t('ahead of') : t('behind'),
      range: num(Number(range)),
      day: bestLabel,
      best: money(bestDay.revenue),
    }),"""),

("""          info={`Target is set at 118% of the last ${range} days, so the arc shows how close the period is to it.`}
          sub={`${money(target)} to collect by the end of the period`}""",
 """          info={tp('Target is set at 118% of the last {range} days, so the arc shows how close the period is to it.', {
            range: num(Number(range)),
          })}
          sub={tp('{amount} to collect by the end of the period', { amount: money(target) })}"""),

("""          caption={`${money(revenue)} of ${money(target)}`}
          pace={{
            text: `${money(Math.abs(revenue - pace))} ${revenue >= pace ? 'ahead of' : 'behind'} pace`,""",
 """          caption={tp('{a} of {b}', { a: money(revenue), b: money(target) })}
          pace={{
            text: tp('{amount} {dir} pace', {
              amount: money(Math.abs(revenue - pace)),
              dir: revenue >= pace ? t('ahead of') : t('behind'),
            }),"""),

("""          footer={`Needs ${money(perDay)} a day for the last ${daysLeft} days.`}""",
 """          footer={tp('Needs {amount} a day for the last {days} days.', { amount: money(perDay), days: num(daysLeft) })}"""),

('          info="Revenue booked since midnight, compared with the same point yesterday.",
 """          info={t('Revenue booked since midnight, compared with the same point yesterday.')}"""),

('          info="Revenue per day for the last seven days. The tallest day is highlighted.",
 """          info={t('Revenue per day for the last seven days. The tallest day is highlighted.')}"""),

('          info="Orders that are pending. The bar splits them by age, the initials are the customers involved.",
 """          info={t('Orders that are pending. The bar splits them by age, the initials are the customers involved.')}"""),

("""          qualifier={`${pending.length} orders · oldest ${oldest} days late`}""",
 """          qualifier={tp('{count} orders · oldest {days} days late', { count: num(pending.length), days: num(oldest) })}"""),

("""          link={can('invoices.view') ? 'Open invoices' : undefined}""",
 """          link={can('invoices.view') ? t('Open invoices') : undefined}"""),

("""          subtitle={`Last ${range} days · net of refunds`}""",
 """          subtitle={tp('Last {range} days · net of refunds', { range: num(Number(range)) })}"""),

("""            <button className="btn" onClick={() => onNavigate('analytics')}>{t('Details')}</button>""",
 """            <button className="btn" onClick={() => onNavigate('analytics')}>{t('Details')}</button>"""),
]

for old, new in pairs:
    if old not in s:
        print('MISS:', old.splitlines()[0][:90])
        continue
    s = s.replace(old, new, 1)

open(f, 'w', encoding='utf-8').write(s)
print('done')
