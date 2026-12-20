import re

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:70]))
            continue
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

# Roles: area headings and the coverage sentence
patch('src/pages/Roles.tsx', [
("""{active.perms.length === 0 ? ' this role can see nothing yet' : ` covers ${new Set(active.perms.map((p) => p.split('.')[0])).size} permissions`}""",
 """{active.perms.length === 0
                ? t(' this role can see nothing yet')
                : tp(' covers {n} permissions', { n: num(new Set(active.perms.map((p) => p.split('.')[0])).size) })}"""),
])

# Team
patch('src/pages/Team.tsx', [
("""const fail = `Clipboard is blocked here. Copy this link yourself: ${text}`;""",
 """const fail = tp('Clipboard is blocked here. Copy this link yourself: {link}', { link: text });"""),
("""{inviting ? 'Close' : t('Invite person')}""", """{inviting ? t('Close') : t('Invite person')}"""),
("""{r === 'all' ? 'All' : r}""", """{r === 'all' ? t('All') : t(r)}"""),
])

# Inbox
patch('src/pages/Inbox.tsx', [
("""{composing ? 'Close' : t('Compose')}""", """{composing ? t('Close') : t('Compose')}"""),
("""{open.folder === 'sent' && open.to ? `To ${open.to} · ` : ''}{open.from} · {open.email} · {open.day} {open.time}""",
 """{open.folder === 'sent' && open.to ? tp('To {name} · ', { name: open.to }) : ''}
                {open.from} · {open.email} · {open.day} {open.time}"""),
])

# Chat
patch('src/pages/Chat.tsx', [
("""placeholder={`Message ${active.name.split(' ')[0]}`}""",
 """placeholder={tp('Message {name}', { name: active.name.split(' ')[0] })}"""),
])
print('done')
