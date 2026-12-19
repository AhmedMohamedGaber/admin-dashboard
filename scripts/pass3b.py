import glob, re

ALLOW = {
    'title', 'alt', 'placeholder', 'label', 'info', 'subtitle', 'caption', 'aria-label',
    'emptyTitle', 'emptyBody', 'searchPlaceholder', 'hint', 'note', 'desc', 'summary',
    'eyebrow', 'kicker', 'message', 'tooltip', 'help', 'text', 'cta', 'unit', 'qualifier',
    'footer', 'action', 'confirmLabel', 'cancelLabel', 'empty', 'emptyLabel', 'short',
}

# undo every wrapped attribute whose name is not a text attribute
undo = re.compile(r"(\s)([a-zA-Z][a-zA-Z0-9-]*)=\{t\('((?:[^'\\]|\\.)*)'\)\}")


def unesc(s):
    return s.replace("\\'", "'").replace('\\\\', '\\')


for f in sorted(glob.glob('src/**/*.tsx', recursive=True)):
    s = open(f, encoding='utf-8').read()
    o = s
    s = undo.sub(lambda m: m.group(0) if m.group(2) in ALLOW else '%s%s="%s"' % (m.group(1), m.group(2), unesc(m.group(3))), s)
    if s != o:
        open(f, 'w', encoding='utf-8').write(s)
        print('cleaned', f)

# add the t import where a wrapped text attribute now uses it
for f in sorted(glob.glob('src/**/*.tsx', recursive=True)):
    s = open(f, encoding='utf-8').read()
    if "t('" in s and "from '../i18n'" not in s and "from './i18n'" not in s:
        rel = '../i18n' if ('/pages/' in f or '/components/' in f) else './i18n'
        lines = s.split('\n')
        idxs = [i for i, l in enumerate(lines) if l.startswith('import ')]
        if idxs:
            lines.insert(max(idxs) + 1, "import { t } from '%s';" % rel)
        else:
            lines.insert(0, "import { t } from '%s';" % rel)
        open(f, 'w', encoding='utf-8').write('\n'.join(lines))
        print('import added', f)
