f = 'src/pages/Reports.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""          <div className="flex h-[190px] items-end gap-2">""",
              """          <div className="report-bars flex h-[190px] items-end gap-2">""")
s = s.replace("""                <div className="text-[10.5px] font-semibold text-muted">{money(value)}</div>""",
              """                <div className="text-[10.5px] font-semibold text-muted">{moneyCompact(value)}</div>""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
