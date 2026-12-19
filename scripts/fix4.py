import glob, re

# 1. Chat: the unread badge still points at the translator
f = 'src/pages/Chat.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("{t.unread}", "{thread.unread}")
open(f, 'w', encoding='utf-8').write(s)

# 2. Orders: the plan list is data; translate where it is shown
f = 'src/pages/Orders.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("const PLANS: Order['plan'][] = [t('Starter'), t('Growth'), t('Business')];",
              "const PLANS: Order['plan'][] = ['Starter', 'Growth', 'Business'];")
s = s.replace("plan: t('Growth'), amount: 24", "plan: 'Growth', amount: 24")
open(f, 'w', encoding='utf-8').write(s)

# 3. Products: a stray single pipe left by an earlier pass
f = 'src/pages/Products.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("draft.category.trim() |'Uncategorised'", "draft.category.trim() || t('Uncategorised')")
s = s.replace("draft.category.trim() || 'Uncategorised'", "draft.category.trim() || t('Uncategorised')")
open(f, 'w', encoding='utf-8').write(s)

# 4. any other single-pipe damage
for f in glob.glob('src/**/*.ts*', recursive=True):
    s = open(f, encoding='utf-8').read()
    o = s
    s = re.sub(r"(\w) \|('[^']*')", r"\1 || \2", s)
    if s != o:
        open(f, 'w', encoding='utf-8').write(s)
        print('pipe fixed', f)
print('ok')
