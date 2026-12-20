f = 'src/components/charts.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace('className="spark"', 'className="spark chart-svg"')
s = s.replace('className="line-chart"', 'className="line-chart chart-svg"')
s = s.replace('className="donut"', 'className="donut chart-svg"')
s = s.replace("""import { num } from '../i18n';""", """import { isRTL, num } from '../i18n';""")
s = s.replace("""    const ratio = (e.clientX - rect.left) / rect.width;""",
"""    const raw = (e.clientX - rect.left) / rect.width;
    /* In Arabic the time axis runs the other way, so a pointer at the left edge is the
     * newest point, not the oldest. */
    const ratio = isRTL() ? 1 - raw : raw;""")
open(f, 'w', encoding='utf-8').write(s)

f = 'src/components/HeroCards.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace('<svg viewBox="0 0 160 120" className="gauge-svg"', '<svg viewBox="0 0 160 120" className="gauge-svg chart-svg"')
s = s.replace('<svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">',
              '<svg viewBox={`0 0 ${w} ${h}`} className="chart-svg" preserveAspectRatio="none" aria-hidden="true">')
open(f, 'w', encoding='utf-8').write(s)
print('ok')
