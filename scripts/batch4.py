import re

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:70]))
            continue
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

patch('src/pages/Analytics.tsx', [
("""            metric === 'revenue'
              ? `$${Math.round(total / 1000).toFixed(1)}k revenue in the last ${range} days`
              : `${num(Math.round(total))} sessions in the last ${range} days`""",
 """            metric === 'revenue'
              ? tp('{n}k revenue in the last {range} days', {
                  n: num(Math.round(total / 1000), { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
                  range: num(Number(range)),
                })
              : tp('{n} sessions in the last {range} days', { n: num(Math.round(total)), range: num(Number(range)) })"""),
("""        <Card title={t('By period')} subtitle={`${metric} per quarter of the range`}>""",
 """        <Card title={t('By period')} subtitle={tp('{n} per quarter of the range', { n: metric === 'revenue' ? t('Revenue') : t('Sessions') })}>"""),
("""          subtitle={`${range}-day window · pricing page to paid`}""",
 """          subtitle={tp('{range}-day window · pricing page to paid', { range: num(Number(range)) })}"""),
])

patch('src/pages/Calendar.tsx', [
("""          <div className="mt-1 text-[12px] text-muted">scheduled in {title}</div>""",
 """          <div className="mt-1 text-[12px] text-muted">{tp('scheduled in {month}', { month: title })}</div>"""),
("""              label: `${kind === 'refund' ? 'Refund' : 'Payment'} · ${o.customer}`,""",
 """              label: tp('{kind} · {customer}', { kind: t(kind === 'refund' ? 'Refund' : 'Payment'), customer: o.customer }),"""),
("""        label: `Delivery · ${o.customer}`,""",
 """        label: tp('{kind} · {customer}', { kind: t('Delivery'), customer: o.customer }),"""),
("""          {creating ? 'Close' : t('New event')}""",
 """          {creating ? t('Close') : t('New event')}"""),
])

patch('src/pages/Files.tsx', [
("""                  {f.kind === 'folder' ? `${files.filter((x) => x.parent === f.id).length} items` : size(f.size)} · {f.modified}""",
 """                  {f.kind === 'folder'
                    ? tp('{n} items', { n: num(files.filter((x) => x.parent === f.id).length) })
                    : size(f.size)}{' '}
                  · {f.modified}"""),
])

patch('src/pages/Billing.tsx', [
("""      `GaberX invoice ${inv.id}`,
      `Issued ${inv.day}`,
      `Plan ${plan.name} · ${billing.seats} seats · ${billing.cycle}`,
      `Amount ${money(inv.amount)}`,
      `Status ${inv.status}`,""",
 """      tp('GaberX invoice {id}', { id: inv.id }),
      tp('Issued {date}', { date: inv.day }),
      tp('Plan {plan} · {seats} seats · {cycle}', {
        plan: t(plan.name),
        seats: num(billing.seats),
        cycle: t(billing.cycle === 'monthly' ? 'Monthly' : 'Annual'),
      }),
      tp('Amount {amount}', { amount: money(inv.amount) }),
      tp('Status {status}', { status: t(inv.status) }),"""),
])
print('done')
