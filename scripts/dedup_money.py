import glob, re

for f in glob.glob('src/**/*.ts*', recursive=True):
    s = open(f, encoding='utf-8').read()
    o = s
    has_i18n_money = re.search(r"import \{[^}]*\bmoney\b[^}]*\} from '[./]+i18n'", s)
    if has_i18n_money:
        s = re.sub(r"import \{[^}]*\} from '\.\./lib/money';\n", "", s)
        s = re.sub(r"import \{[^}]*\} from '\./lib/money';\n", "", s)
    if s != o:
        open(f, 'w', encoding='utf-8').write(s)
        print('dedup', f)
