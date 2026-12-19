import re

f = 'src/store.tsx'
s = open(f, encoding='utf-8').read()

# only inside the seeded mail / chat / notif blocks
start = s.index('const seedMail')
end = s.index('const seedSettings') if 'const seedSettings' in s else len(s)
block = s[start:end]

lit = re.compile(r"(?<![\w'])'((?:[^'\\]|\\.){12,200})'")
found = []


def wrap(m):
    text = m.group(1)
    if not re.search(r'[A-Za-z]{2}', text) or ' ' not in text:
        return m.group(0)
    if text.startswith(('http', 'M-', 'gaberx-')):
        return m.group(0)
    found.append(text)
    return "t('%s')" % text.replace("\\'", "'").replace("'", "\\'")


block2 = lit.sub(wrap, block)
s = s[:start] + block2 + s[end:]
open(f, 'w', encoding='utf-8').write(s)

seen = []
for t_ in found:
    if t_ not in seen:
        seen.append(t_)
print(len(seen))
for t_ in seen:
    print(t_)
