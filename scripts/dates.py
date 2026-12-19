import glob, re

HELPERS = {
    "{day: '2-digit', month: 'short', year: 'numeric'}": ('fmtDay', 'date'),
    "{day: 'numeric', month: 'short', year: 'numeric'}": ('fmtDay', 'date'),
    "{day: 'numeric', month: 'short'}": ('fmtDayMonth', 'date'),
    "{weekday: 'short'}": ('fmtWeekdayShort', 'date'),
    "{weekday: 'long'}": ('fmtWeekdayLong', 'date'),
    "{weekday: 'long', day: 'numeric', month: 'long'}": ('fmtWeekdayDayMonth', 'date'),
    "{month: 'long', year: 'numeric'}": ('fmtMonthYear', 'date'),
    "{hour: 'numeric', minute: '2-digit'}": ('fmtTime12', 'date'),
    "{hour: '2-digit', minute: '2-digit'}": ('fmtTime', 'date'),
}

RECEIVER_OK = re.compile(r'[A-Za-z0-9_$.\]\[]')


def receiver_start(s, idx):
    """Walk back from the '.' that starts the call to the beginning of the receiver expression."""
    i = idx - 1
    while i >= 0:
        ch = s[i]
        if ch in ')]':
            close = ch
            open_ = '(' if ch == ')' else '['
            depth = 0
            while i >= 0:
                if s[i] == close:
                    depth += 1
                elif s[i] == open_:
                    depth -= 1
                    if depth == 0:
                        i -= 1
                        break
                i -= 1
            continue
        if RECEIVER_OK.match(ch):
            i -= 1
            continue
        break
    return i + 1


def convert(path):
    s = open(path, encoding='utf-8').read()
    used = set()
    changed = True
    while changed:
        changed = False
        for marker, (helper, _) in (('.toLocaleDateString', None), ('.toLocaleTimeString', None)) if False else []:
            pass
        for m in re.finditer(r"\.toLocale(?:Date|Time)String\('(?:en-US|en-GB)', (\{[^}]*\})\)", s):
            opts = re.sub(r'\s+', ' ', m.group(1)).replace('{ ', '{').replace(' }', '}').replace(': ', ': ').strip()
            opts = re.sub(r',\s*', ', ', opts)
            if opts not in HELPERS:
                continue
            helper = HELPERS[opts][0]
            start = receiver_start(s, m.start())
            recv = s[start:m.start()]
            s = s[:start] + '%s(%s)' % (helper, recv) + s[m.end():]
            used.add(helper)
            changed = True
            break
        if changed:
            continue
        m = re.search(r"\.toLocaleString\('en-US'\)", s)
        if m:
            start = receiver_start(s, m.start())
            recv = s[start:m.start()]
            s = s[:start] + 'num(%s)' % recv + s[m.end():]
            used.add('num')
            changed = True
        if changed:
            continue
        m = re.search(r"\.toLocaleString\(\)", s)
        if m:
            start = receiver_start(s, m.start())
            recv = s[start:m.start()]
            s = s[:start] + 'num(%s)' % recv + s[m.end():]
            used.add('num')
            changed = True

    if used:
        # add or extend the i18n import
        depth = path.count('/') - 1
        rel = './i18n' if '/pages/' not in path and '/components/' not in path else '../i18n'
        names = sorted(used)
        line = "import { %s } from '%s';" % (', '.join(names), rel)
        if "from '%s'" % rel in s:
            def extend(m):
                existing = [x.strip() for x in m.group(1).split(',') if x.strip()]
                merged = sorted(set(existing) | used)
                return "import { %s } from '%s';" % (', '.join(merged), rel)
            s = re.sub(r"import \{([^}]*)\} from '%s';" % re.escape(rel), extend, s, count=1)
        else:
            lines = s.split('\n')
            last = max(i for i, l in enumerate(lines) if l.startswith('import '))
            lines.insert(last + 1, line)
            s = '\n'.join(lines)
        open(path, 'w', encoding='utf-8').write(s)
    return used


total = {}
for f in sorted(glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True)):
    if f.endswith('i18n.tsx') or f.endswith('i18n-ar.ts'):
        continue
    u = convert(f)
    if u:
        total[f] = sorted(u)
for k, v in total.items():
    print(k, v)
