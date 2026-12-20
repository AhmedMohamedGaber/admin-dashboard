#!/usr/bin/env python3
import glob, re, sys

pat = re.compile(r"t\('([^']*)'\)")
target = sys.argv[1] if len(sys.argv) > 1 else None
for f in sorted(glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True)):
    for i, line in enumerate(open(f, encoding='utf-8'), 1):
        if "t('" in line and (target is None or re.search(target, line)):
            print(f"{f}:{i}: {line.rstrip()}")
