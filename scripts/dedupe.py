#!/usr/bin/env python3
"""Drop duplicate keys from the Arabic dictionary, keeping the first occurrence."""
import re

f = 'src/i18n-ar.ts'
s = open(f, encoding='utf-8').read()
start = s.index('export const AR')
head, body = s[:start], s[start:]
key_re = re.compile(r"^  ('[^']*'|\"[^\"]*\")\s*:")
seen = set()
out = []
for ln in body.split('\n'):
    m = key_re.match(ln)
    if m:
        k = m.group(1)
        if k in seen:
            print('dropped duplicate', k)
            continue
        seen.add(k)
    out.append(ln)
open(f, 'w', encoding='utf-8').write(head + '\n'.join(out))
print('keys:', len(seen))
