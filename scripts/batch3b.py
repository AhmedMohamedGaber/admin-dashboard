import re

# Kanban counters
f = 'src/pages/Kanban.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""{total} cards""", """{tp('{n} cards', { n: num(total) })}""")
s = s.replace("""{board.length} columns""", """{tp('{n} columns', { n: num(board.length) })}""")
s = s.replace("""            {col.title} <span className="opacity-70">{col.cards.length}</span>""",
              """            {t(col.title)} <span className="opacity-70">{num(col.cards.length)}</span>""")
if "from '../i18n'" in s:
    s = re.sub(r"import \{([^}]*)\} from '\.\./i18n';",
               lambda m: "import { %s } from '../i18n';" % ", ".join(sorted({x.strip() for x in m.group(1).split(',')} | {'num', 'tp'})), s, count=1)
open(f, 'w', encoding='utf-8').write(s)

# Calendar: view toggle + subtitle + counts
f = 'src/pages/Calendar.tsx'
s = open(f, encoding='utf-8').read()
s = re.sub(r"\bt\('month'\)", "t('Month')", s)
s = re.sub(r"\bt\('week'\)", "t('Week')", s)
open(f, 'w', encoding='utf-8').write(s)
print('ok')
