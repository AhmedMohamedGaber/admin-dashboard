import json, re, sys

path = 'src/i18n-ar.ts'
s = open(path, encoding='utf-8').read()
data = json.load(open(sys.argv[1], encoding='utf-8'))
existing = set(re.findall(r"^  '((?:[^'\\]|\\.)*)':", s, re.M))
added = []
lines = []
for k, v in data.items():
    key = "'%s'" % k.replace('\\', '\\\\').replace("'", "\\'")
    if key.strip("'") in existing or k in existing:
        continue
    lines.append("  %s: '%s'," % (key, v.replace('\\', '\\\\').replace("'", "\\'")))
    added.append(k)
if lines:
    idx = s.rstrip().rfind('};')
    s = s[:idx] + '\n'.join(lines) + '\n' + s[idx:]
    open(path, 'w', encoding='utf-8').write(s)
print('added %d entries' % len(added))
for k in added:
    print('  +', k)
