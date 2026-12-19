import re

def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS %s: %s' % (path, old[:70]))
            continue
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

patch('src/pages/Settings.tsx', [
("""      `Changed at ${fmtTime(new Date())}. The sign-in screen in this browser now asks for it.`,""",
 """      tp('Changed at {time}. The sign-in screen in this browser now asks for it.', { time: fmtTime(new Date()) }),"""),
("""? `A password was set here on ${fmtDay(new Date(changed))}. The sign-in screen compares against it instead of the demo rule.`""",
 """? tp('A password was set here on {date}. The sign-in screen compares against it instead of the demo rule.', {
                date: fmtDay(new Date(changed)),
              })"""),
("""{changed ? t('Current password') : `Current password (the demo one is ${DEMO_PASSWORD})`}""",
 """{changed ? t('Current password') : tp('Current password (the demo one is {pw})', { pw: DEMO_PASSWORD })}"""),
("""      setStatus(`Back to the demo password (${DEMO_PASSWORD}).`);""",
 """      setStatus(tp('Back to the demo password ({pw}).', { pw: DEMO_PASSWORD }));"""),
("""          aria-label={`Revoke ${d.where}`}""", """          aria-label={tp('Revoke {device}', { device: d.where })}"""),
("""<strong>{billing.autopay ? 'On' : t('Off')}</strong>""", """<strong>{billing.autopay ? t('On') : t('Off')}</strong>"""),
("""      { key: 'push' as const, label: 'Push', note: t('Browser notifications, off by default') },""",
 """      { key: 'push' as const, label: t('Push'), note: t('Browser notifications, off by default') },"""),
("""        aria-label={`${on ? t('Disconnect') : t('Connect')} ${app.name}`}""",
 """        aria-label={tp('{action} {app}', { action: on ? t('Disconnect') : t('Connect'), app: app.name })}"""),
])

patch('src/pages/Profile.tsx', [
("""const TABS = ['Profile', t('Teams'), t('Projects'), 'Connections'] as const;""",
 """const TABS = ['Profile', 'Teams', 'Projects', 'Connections'] as const;"""),
("""{ name: t('Growth'), members: 6, role: 'Owner' },""", """{ name: t('Growth'), members: 6, role: 'Owner' },"""),
("""const fail = `Clipboard is blocked here. Copy this link yourself: ${text}`;""",
 """const fail = tp('Clipboard is blocked here. Copy this link yourself: {link}', { link: text });"""),
])
print('done')
