import glob, re

SKIP = {
    'className', 'style', 'type', 'href', 'rel', 'target', 'role', 'id', 'key', 'name',
    'htmlFor', 'src', 'width', 'height', 'viewBox', 'fill', 'stroke', 'd', 'aria-hidden',
    'tabIndex', 'autoComplete', 'inputMode', 'lang', 'dir', 'xmlns', 'data-theme', 'points',
    'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'cx', 'cy', 'r', 'x', 'y', 'rx', 'ry',
    'x1', 'x2', 'y1', 'y2', 'offset', 'stopColor', 'clipPath', 'transform', 'opacity',
    'aria-current', 'aria-expanded', 'aria-labelledby', 'aria-controls', 'value', 'defaultValue',
}

attr = re.compile(r'(\s)([a-zA-Z][a-zA-Z0-9-]*)="([^"{}]{2,240})"')


def has_letters(s):
    return bool(re.search(r'[A-Za-z]{2}', s))


def esc(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")


for f in sorted(glob.glob('src/**/*.tsx', recursive=True)):
    s = open(f, encoding='utf-8').read()
    out = []
    i = 0
    changed = 0
    for m in attr.finditer(s):
        name, val = m.group(2), m.group(3)
        if name in SKIP or not has_letters(val):
            continue
        out.append(s[i:m.start()])
        out.append('%s%s={t(\'%s\')}' % (m.group(1), name, esc(val)))
        i = m.end()
        changed += 1
    out.append(s[i:])
    if changed:
        open(f, 'w', encoding='utf-8').write(''.join(out))
        print(f, changed)
