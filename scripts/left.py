#!/usr/bin/env python3
"""List string literals that still look like untranslated UI copy."""
import glob, re, sys

lit = re.compile(r"'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`")
skip_prefixes = ('http', 'M ', 'bg-', 'text-', '#', '/', 'PRD-', 'ORD-', 'CUS-', 'INV-', 'F-', 'K-', 'M-', 'EV-', 'USR-', 'R-', 'CM-', 'gaberx-', '@', './', '../')
files = sys.argv[1:] or sorted(glob.glob('src/**/*.tsx', recursive=True))
for f in files:
    lines = open(f, encoding='utf-8').read().split('\n')
    for i, ln in enumerate(lines, 1):
        for m in lit.finditer(ln):
            s = m.group(1) if m.group(1) is not None else m.group(2)
            if not s or not re.search(r'[A-Za-z]{2}', s):
                continue
            if s.startswith(skip_prefixes) or s.endswith(';') or s.startswith(':'):
                continue
            if re.fullmatch(r'[a-z][a-zA-Z0-9_.\-]*', s) and ' ' not in s:
                continue
            before = ln[:m.start()]
            if before.rstrip().endswith(('t(', 'tp(')):
                continue
            print('%s:%d: %s' % (f, i, ln.strip()[:170]))
            break
