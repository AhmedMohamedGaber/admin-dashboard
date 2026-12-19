import re, io

def sub(path, old, new, count=1):
    s = open(path, encoding='utf-8').read()
    assert old in s, (path, old[:60])
    s = s.replace(old, new, count)
    open(path, 'w', encoding='utf-8').write(s)

# Notifications: tab filter compared against the translated label, so it never matched in Arabic.
sub('src/pages/Notifications.tsx',
    "    if (tab === t('Unread')) list = list.filter((n) => !n.read);\n    if (tab === t('Read')) list = list.filter((n) => n.read);",
    "    if (tab === 'Unread') list = list.filter((n) => !n.read);\n    if (tab === 'Read') list = list.filter((n) => n.read);")

# Command palette: the key name is compared against a translated string.
sub('src/components/CommandPalette.tsx', "if (e.key === t('ArrowDown')) {", "if (e.key === 'ArrowDown') {")

# Route guard: the permission code is an identifier, not copy.
sub('src/components/RouteGuard.tsx',
    "by a role that has <code>{t('team.edit')}</code>. Switch the",
    "by a role that has <code>team.edit</code>. Switch the")

print('patched')
