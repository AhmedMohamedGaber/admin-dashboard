f = 'src/pages/UiKit.tsx'
s = open(f, encoding='utf-8').read()

s = s.replace("""<p className="muted-note">Selected: {tab} · {range} days</p>""",
              """<p className="muted-note">{t('Selected:')} {t(tab)} · {num(Number(range))} {t('days')}</p>""")
s = s.replace('''defaultValue="Renewal agreed for January."''',
              '''defaultValue={t('Renewal agreed for January.')}''')
s = s.replace('body="Empty states say what happened and what to do next, never just a blank panel."',
              "body={t('Empty states say what happened and what to do next, never just a blank panel.')}")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
