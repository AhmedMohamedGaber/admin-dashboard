import re

for f, need in [('src/App.tsx', {'tp', 'num'}), ('src/components/DataTable.tsx', {'tp', 'num'})]:
    s = open(f, encoding='utf-8').read()
    m = re.search(r"import \{([^}]*)\} from '(\.\./|\./)i18n';", s)
    if m:
        names = {x.strip() for x in m.group(1).split(',')} | need
        s = s[:m.start()] + "import { %s } from '%si18n';" % (", ".join(sorted(names)), m.group(2)) + s[m.end():]
    else:
        rel = '../i18n' if '/components/' in f else './i18n'
        lines = s.split('\n')
        idx = [i for i, l in enumerate(lines) if l.startswith('import ')]
        lines.insert(max(idx) + 1, "import { %s } from '%s';" % (", ".join(sorted(need)), rel))
        s = '\n'.join(lines)
    open(f, 'w', encoding='utf-8').write(s)

f = 'src/pages/Overview.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""            {traffic.map((slice) => (
              <span key={t.label}>
                <i style={{ background: t.color }} />
                {t.label} · {t.value}
              </span>
            ))}""", """            {traffic.map((slice) => (
              <span key={slice.label}>
                <i style={{ background: slice.color }} />
                {t(slice.label)} · {slice.value}
              </span>
            ))}""")
s = s.replace("""            {plansBreakdown.map((p) => (
              <span key={p.label}>
                <i style={{ background: p.color }} />
                {p.label} · {p.value}
              </span>
            ))}""", """            {plansBreakdown.map((p) => (
              <span key={p.label}>
                <i style={{ background: p.color }} />
                {t(p.label)} · {p.value}
              </span>
            ))}""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
