f = 'src/styles.css'
s = open(f, encoding='utf-8').read()
s = s.replace(""".report-bars > * {
  min-width: 34px;
}""", """.report-bars > * {
  min-width: 20px;
}

/* On a phone the figure over each column is noise; the bar height and the axis carry it. */
@media (max-width: 560px) {
  .report-bars > * > .text-\\[10\\.5px\\]:first-child {
    display: none;
  }
}""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
