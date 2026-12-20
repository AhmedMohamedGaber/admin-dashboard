f = 'src/i18n.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""  return current === 'ar' ? `${figure} $` : `$${figure}`;""",
"""  /* A non-breaking space keeps the currency mark on the same line as the figure in
   * Arabic, where the sign follows the number. */
  return current === 'ar' ? `${figure}\\u00A0$` : `$${figure}`;""")
open(f, 'w', encoding='utf-8').write(s)

f = 'src/pages/UiKit.tsx'
s = open(f, encoding='utf-8').read()
pairs = [
    ('"Monthly revenue"', "t('Monthly revenue')"),
    ('"Churn"', "t('Churn')"),
    ('>Selected:<', ">{t('Selected:')}<"),
    ('>Preview<', ">{t('Preview')}<"),
    ('>days<', ">{t('days')}<"),
    ('>Renewal agreed for January.<', ">{t('Renewal agreed for January.')}<"),
    ('>Empty states say what happened and what to do next, never just a blank panel.<',
     ">{t('Empty states say what happened and what to do next, never just a blank panel.')}<"),
    ('>Create the first one<', ">{t('Create the first one')}<"),
]
for a, b in pairs:
    if a in s:
        s = s.replace(a, b)
    else:
        print('MISS', a[:40])
open(f, 'w', encoding='utf-8').write(s)
print('ok')
