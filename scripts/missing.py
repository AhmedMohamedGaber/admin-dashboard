"""List t('...') keys used in the source that have no Arabic entry yet."""
import glob, re, sys

dict_src = open('src/i18n-ar.ts', encoding='utf-8').read()
have = set(re.findall(r"^  '((?:[^'\\]|\\.)*)':", dict_src, re.M))
have = {k.replace("\\'", "'") for k in have}

key_re = re.compile(r"\bt\('((?:[^'\\]|\\.)*)'\)")
missing = {}
for f in sorted(glob.glob('src/**/*.ts*', recursive=True)):
    if f.endswith('i18n-ar.ts') or f.endswith('i18n.tsx'):
        continue
    s = open(f, encoding='utf-8').read()
    for m in key_re.finditer(s):
        k = m.group(1).replace("\\'", "'")
        if k not in have and re.search(r'[A-Za-z]{2}', k) and len(k) > 2:
            missing.setdefault(k, set()).add(f)

only = sys.argv[1] if len(sys.argv) > 1 else None
for k, files in sorted(missing.items()):
    if only and only not in ' '.join(files):
        continue
    print('%s   <- %s' % (k, ', '.join(sorted(x.split('/')[-1] for x in files))))
print('total missing:', len(missing))
