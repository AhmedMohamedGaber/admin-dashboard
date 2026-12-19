f = 'src/components/HeroCards.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""import type { ReactNode } from 'react';
import Thumb from './Thumb';""", """import type { ReactNode } from 'react';
import Thumb from './Thumb';
import { num, t } from '../i18n';""")
s = s.replace("""          <strong>{Math.round(p)}%</strong>""", """          <strong>{`${num(Math.round(p))}٪`}</strong>""")
open(f, 'w', encoding='utf-8').write(s)

f = 'src/pages/Overview.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""    deltaValue: `${deltaPct >= 0 ? '+' : '−'}${num(Math.abs(deltaPct), { maximumFractionDigits: 1 })}٪`,""",
"""    deltaValue: `${deltaPct >= 0 ? '' : '−'}${num(Math.abs(deltaPct), { maximumFractionDigits: 1 })}٪`,""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
