"""Add any missing i18n helper imports to every source file that uses them."""
import glob, os, re

HELPERS = ['t', 'tp', 'num', 'money', 'moneyCompact', 'fmtDay', 'fmtDayMonth', 'fmtMonthYear',
           'fmtWeekdayShort', 'fmtWeekdayLong', 'fmtWeekdayDayMonth', 'fmtTime', 'fmtTime12',
           'isRTL', 'getLang']

files = sorted(glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True))
for f in files:
    if f.endswith('i18n.tsx') or f.endswith('i18n-ar.ts'):
        continue
    s = open(f, encoding='utf-8').read()
    # remove duplicated / broken imports first
    lines = s.split('\n')
    seen = set()
    clean = []
    for ln in lines:
        if ln.startswith('import ') and 'i18n' in ln:
            if ln in seen:
                continue
            seen.add(ln)
        clean.append(ln)
    s = '\n'.join(clean)
    # a component that takes t from the hook does not need it imported
    if re.search(r'useI18n\(\)', s):
        used = set()
    else:
        used = set()
        for h in HELPERS:
            if re.search(r'(?<![\w.])' + h + r'\(', s):
                used.add(h)
    if not used:
        open(f, 'w', encoding='utf-8').write(s)
        continue
    import os
    rel = os.path.relpath(os.path.join('src', 'i18n'), os.path.dirname(f))
    if not rel.startswith('.'):
        rel = './' + rel
    m = re.search(r"import \{([^}]*)\} from '[./]+i18n';", s)
    if m:
        names = {x.strip() for x in m.group(1).split(',') if x.strip()}
        missing = used - names
        if not missing:
            open(f, 'w', encoding='utf-8').write(s)
            continue
        merged = sorted(names | used)
        s = s[:m.start()] + "import { %s } from '%s';" % (", ".join(merged), rel) + s[m.end():]
        print('updated', f, '+', sorted(missing))
    else:
        lines = s.split('\n')
        idx = [i for i, l in enumerate(lines) if l.startswith('import ')]
        line = "import { %s } from '%s';" % (", ".join(sorted(used)), rel)
        if idx:
            lines.insert(max(idx) + 1, line)
        else:
            lines.insert(0, line)
        s = '\n'.join(lines)
        print('added', f, sorted(used))
    open(f, 'w', encoding='utf-8').write(s)
