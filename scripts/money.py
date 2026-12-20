f = 'src/i18n.tsx'
s = open(f, encoding='utf-8').read()

s = s.replace("const locale = (): string => (current === 'ar' ? 'ar-u-nu-arab' : 'en-US');",
              "const locale = (): string => (current === 'ar' ? 'ar' : 'en-US');")

s = s.replace("""/** One currency for the whole app, in the reader's language: $1,234.50 / ١٬٢٣٤٫٥٠ US$ */
export function money(value: number): string {
  return new Intl.NumberFormat(locale(), {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}""",
"""/* The amount is the same in both languages; only the shape changes. In Arabic the sign
 * follows the number, so an Arabic sentence reads "97,210.00 $" with the figure on the
 * right of the symbol, and the grouping is the one the reader's locale uses. */
export function money(value: number): string {
  const figure = new Intl.NumberFormat(locale(), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return current === 'ar' ? `${figure} $` : `$${figure}`;
}""")

s = s.replace("""export function moneyCompact(value: number): string {
  if (current === 'ar') {
    if (Math.abs(value) >= 1000) return `${num(value / 1000, { maximumFractionDigits: 1 })} ألف $`;
    return `${num(Math.round(value))} $`;
  }""",
"""export function moneyCompact(value: number): string {
  if (current === 'ar') {
    if (Math.abs(value) >= 1000) return `${num(value / 1000, { maximumFractionDigits: 1 })} ألف $`;
    return `${num(Math.round(value))} $`;
  }""")
open(f, 'w', encoding='utf-8').write(s)

# The Arabic percent sign should be the Arabic one, and the delta needs no bidi help
# once the digits are Latin.
f = 'src/pages/Overview.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""  const pct = (a: number, b: number) =>
    `${num(b === 0 ? 0 : ((a - b) / b) * 100, { maximumFractionDigits: 1 })}٪`;""",
"""  const pct = (a: number, b: number) =>
    `${num(b === 0 ? 0 : ((a - b) / b) * 100, { maximumFractionDigits: 1 })}%`;""")
s = s.replace("""    deltaValue: `${deltaPct >= 0 ? '' : '−'}${num(Math.abs(deltaPct), { maximumFractionDigits: 1 })}٪`,""",
"""    deltaValue: `${deltaPct >= 0 ? '+' : '−'}${num(Math.abs(deltaPct), { maximumFractionDigits: 1 })}%`,""")
s = s.replace("""      { label: t('Against target'), value: `${num(Math.round((revenue / target) * 100))}٪` },""",
"""      { label: t('Against target'), value: `${num(Math.round((revenue / target) * 100))}%` },""")
open(f, 'w', encoding='utf-8').write(s)

f = 'src/components/HeroCards.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""          <strong>{`${num(Math.round(p))}٪`}</strong>""", """          <strong>{`${num(Math.round(p))}%`}</strong>""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
