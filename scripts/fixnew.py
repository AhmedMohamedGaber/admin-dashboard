import glob, re

# The receiver scan stopped at the space in "new Date(x)", leaving `new helper(Date(x))`.
pat = re.compile(r"new (fmt[A-Za-z]+)\((Date)\(")
for f in sorted(glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True)):
    s = open(f, encoding='utf-8').read()
    o = s
    s = pat.sub(lambda m: '%s(new Date(' % m.group(1), s)
    if s != o:
        open(f, 'w', encoding='utf-8').write(s)
        print('fixed', f)
