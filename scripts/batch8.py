import json

d = {
    "Five products carry most of the order revenue in this view.": "خمسة منتجات تحمل معظم إيراد الطلبات في هذا العرض.",
    "from five products": "من خمسة منتجات",
    "{n} orders · {amount} collected": "{n} طلباً · {amount} محصّل",
    "Best sellers": "الأكثر مبيعاً",
}
json.dump(d, open('/tmp/ar8.json', 'w'), ensure_ascii=False)

f = 'src/pages/Orders.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""            {filtered.length} orders · <CountUp value={revenue} format={(n) => money(n)} /> collected""",
"""            {tp('{n} orders · {amount} collected', {
              n: num(filtered.length),
              amount: money(revenue),
            })}""")
s = s.replace('''        finding="Five products carry most of the order revenue in this view."''',
              '''        finding={t('Five products carry most of the order revenue in this view.')}''')
s = s.replace('''        totalLabel="from five products"''', '''        totalLabel={t('from five products')}''')
open(f, 'w', encoding='utf-8').write(s)
print('ok')
