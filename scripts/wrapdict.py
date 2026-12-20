"""Wrap every quoted literal that has an Arabic entry in t(), everywhere it appears."""
import glob, json, re, sys

dict_path = sys.argv[1]
keys = list(json.load(open(dict_path, encoding='utf-8')).keys())
# longest first so a longer string is wrapped before one of its fragments
keys.sort(key=len, reverse=True)

files = sorted(glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True))
files = [f for f in files if not f.endswith('i18n-ar.ts') and not f.endswith('i18n.tsx')]

SKIP_LINE = ('className', 'from ', 'import ', 'console.', 'localStorage', 'sessionStorage')


def esc(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")


total = 0
for f in files:
    s = open(f, encoding='utf-8').read()
    o = s
    for k in keys:
        if len(k) < 3:
            continue
        # single-quoted literal
        lit = "'%s'" % esc(k)
        if lit in s:
            s = s.replace(lit, "t('%s')" % esc(k))
        # JSX text node on one line
        node = '>%s<' % k
        if node in s:
            s = s.replace(node, ">{t('%s')}<" % esc(k))
    # collapse a double wrap such as t(t('X'))
    s = re.sub(r"t\(t\('((?:[^'\\]|\\.)*)'\)\)", r"t('\1')", s)
    if s != o:
        open(f, 'w', encoding='utf-8').write(s)
        total += 1
        print('wrapped in', f)
print('files changed:', total)
