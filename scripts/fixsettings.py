import json

d = {
  "{note} · everything on these pages is saved in this browser":
      "{note} · كل شيء في هذه الصفحات محفوظ في هذا المتصفح",
  "everything on these pages is saved in this browser": "كل شيء في هذه الصفحات محفوظ في هذا المتصفح",
}
json.dump(d, open('/tmp/ar16.json', 'w'), ensure_ascii=False)

f = 'src/pages/Settings.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""          <p className="page-sub">{meta.note} · everything on these pages is saved in this browser</p>""",
              """          <p className="page-sub">{meta.note} · {t('everything on these pages is saved in this browser')}</p>""")
s = s.replace("""              <option key={r} value={r}>{r}</option>""",
              """              <option key={r} value={r}>{t(r)}</option>""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
