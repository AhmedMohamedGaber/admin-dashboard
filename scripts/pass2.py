import glob, re

KEYMAP = {
    "t('nav.workspace')": "t('Workspace')",
    "t('nav.account')": "t('Account')",
    "t('breadcrumb.home')": "t('Home')",
    "t('common.search')": "t('Search customers, orders, emails…')",
    "t('common.language')": "t('Language')",
    "t('common.save')": "t('Save changes')",
    "t('common.cancel')": "t('Cancel')",
    "t('common.signout')": "t('Sign out')",
    "t('common.back')": "t('Back')",
    "t('common.today')": "t('Today')",
    "t('common.markAllRead')": "t('Mark all read')",
    "t('common.empty')": "t('Nothing here yet')",
    "t('nav.overview')": "t('Overview')",
    "t('nav.settings')": "t('Settings')",
}

# multi-line JSX text nodes:  >  \n   Some copy   \n  <
text_re = re.compile(r">[ \t]*\n([ \t]*)([A-Za-z][^<>{}]*?)\n[ \t]*<")


def esc(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")


def has_letters(s):
    return bool(re.search(r'[A-Za-z]{2}', s))


for f in sorted(glob.glob('src/**/*.tsx', recursive=True)):
    s = open(f, encoding='utf-8').read()
    o = s
    for k, v in KEYMAP.items():
        s = s.replace(k, v)

    def repl(m):
        indent, text = m.group(1), m.group(2)
        # split into lines, keep it on one line inside t() when it is a single sentence
        body = ' '.join(text.split())
        if not has_letters(body):
            return m.group(0)
        return ">{t('%s')}<" % esc(body)

    s = text_re.sub(repl, s)
    if s != o:
        open(f, 'w', encoding='utf-8').write(s)
        print('patched', f)
