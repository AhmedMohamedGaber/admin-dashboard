import re

# 1. load the Arabic face next to DM Sans
f = 'src/main.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("import '@fontsource-variable/dm-sans';",
              "import '@fontsource-variable/dm-sans';\nimport '@fontsource-variable/noto-sans-arabic';")
open(f, 'w', encoding='utf-8').write(s)

# 2. Arabic gets its own family; Latin runs inside it still come from Noto Sans Arabic,
#    which carries a Latin set, so an order id next to Arabic text stays in one voice.
f = 'src/styles.css'
s = open(f, encoding='utf-8').read()
s += """

/* ---------- Arabic type ----------
 * DM Sans has no Arabic coverage, so an Arabic page would otherwise fall back to
 * whatever the device happens to have. Noto Sans Arabic carries the Arabic letters and
 * a matching Latin set, so a page in Arabic keeps one voice: headings, table figures and
 * order ids included. */
[dir='rtl'] body,
[dir='rtl'] button,
[dir='rtl'] input,
[dir='rtl'] select,
[dir='rtl'] textarea {
  font-family: 'Noto Sans Arabic Variable', 'DM Sans Variable', ui-sans-serif, system-ui, sans-serif;
}

[dir='rtl'] .page-title,
[dir='rtl'] .story-figure,
[dir='rtl'] .stat-value,
[dir='rtl'] .brand-name {
  font-family: 'Noto Sans Arabic Variable', 'DM Sans Variable', ui-sans-serif, system-ui, sans-serif;
  letter-spacing: 0;
  line-height: 1.25;
}

/* Arabic sits a touch smaller at the same size, and needs a little more line height. */
[dir='rtl'] .page-sub,
[dir='rtl'] .card-sub,
[dir='rtl'] .muted {
  line-height: 1.7;
}
"""
open(f, 'w', encoding='utf-8').write(s)
print('ok')
