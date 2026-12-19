#!/usr/bin/env python3
"""Find t('...') calls that sit at module scope (evaluated once at import time)."""
import glob, re

tpat = re.compile(r"\bt\('")
for f in sorted(glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True)):
    if f.endswith('i18n-ar.ts') or f.endswith('i18n.tsx'):
        continue
    lines = open(f, encoding='utf-8').read().split('\n')
    depth = 0
    in_comment = False
    for i, ln in enumerate(lines, 1):
        stripped = ln.strip()
        if stripped.startswith('/*'):
            in_comment = True
        if in_comment:
            if '*/' in stripped:
                in_comment = False
            continue
        if tpat.search(ln) and depth == 0:
            print(f"{f}:{i}: {stripped[:120]}")
        depth += ln.count('{') - ln.count('}')
        # ignore braces inside strings roughly
