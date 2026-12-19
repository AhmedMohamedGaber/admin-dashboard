import re

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:70]))
            continue
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

# ---------- shell ----------
patch('src/App.tsx', [
    ("""                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>""",
     """                    <option key={r.id} value={r.name}>
                      {t(r.name)}
                    </option>"""),
    ("""              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}""",
     """              aria-label={theme === 'light' ? t('Switch to dark mode') : t('Switch to light mode')}"""),
    ("""                aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}""",
     """                aria-label={unread ? tp('Notifications, {n} unread', { n: num(unread) }) : t('Notifications')}"""),
])

# ---------- data table ----------
patch('src/components/DataTable.tsx', [
    ("""                        aria-label={`Select row ${id}`}""",
     """                        aria-label={tp('Select row {id}', { id })}"""),
    ("""          {filtered.length === 0 ? t('No rows') : `${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length}`}""",
     """          {filtered.length === 0
            ? t('No rows')
            : tp('{from}–{to} of {total}', {
                from: num(start + 1),
                to: num(Math.min(start + pageSize, filtered.length)),
                total: num(filtered.length),
              })}"""),
])

# ---------- activity rows ----------
patch('src/pages/Activity.tsx', [
    ("""                  <p>{a.what}</p>""", """                  <p>{t(a.what)}</p>"""),
])
patch('src/pages/Overview.tsx', [
    ("""                  <strong>{a.who}</strong> {a.what}""", """                  <strong>{a.who}</strong> {t(a.what)}"""),
    ("""                <span className="activity-when">{a.when}</span>""",
     """                <span className="activity-when">{t(a.when)}</span>"""),
    ("""            {traffic.map((t) => (""", """            {traffic.map((slice) => ("""),
    ("""              centerLabel="accounts\"""", """              centerLabel={t('accounts')}"""),
    ("""            {plansBreakdown.map((p) => (""", """            {plansBreakdown.map((p) => ("""),
])
print('done')
