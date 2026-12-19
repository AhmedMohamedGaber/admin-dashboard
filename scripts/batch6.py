import re

f = 'src/pages/Roles.tsx'
s = open(f, encoding='utf-8').read()

s = s.replace("""              <span className="font-semibold text-ink">{active.perms.length}</span> granted ·
              <span className="font-semibold text-ink">{ALL_PERMS.length - active.perms.length}</span> withheld ·
              {active.perms.length === 0 ? ' this role can see nothing yet' : ` covers ${new Set(active.perms.map((p) => p.split('.')[0])).size} areas`}""",
"""              <span className="font-semibold text-ink">{num(active.perms.length)}</span> {t('granted')} ·
              <span className="font-semibold text-ink">{num(ALL_PERMS.length - active.perms.length)}</span> {t('withheld')} ·
              {active.perms.length === 0
                ? t('this role can see nothing yet')
                : tp('covers {n} areas', { n: num(new Set(active.perms.map((p) => p.split('.')[0])).size) })}""")

# area headings are data in a module-level table: translate where they render
s = s.replace("{g.area}", "{t(g.area)}")
open(f, 'w', encoding='utf-8').write(s)
print('area usages:', s.count('t(g.area)'))
