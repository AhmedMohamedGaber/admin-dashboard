import json, re
p = 'src/components/RouteGuard.tsx'
s = open(p, encoding='utf-8').read()
old = """          Permissions are edited on the Permissions page by a role that has <code>team.edit</code>. Switch the
          signed-in role in Settings to try another one."""
new = """          {t(
            'Permissions are edited on the Permissions page by a role that has team.edit. Switch the signed-in role in Settings to try another one.',
          )}"""
assert old in s
s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s)

# dictionary: replace the two split entries with the single full sentence
d = 'src/i18n-ar.ts'
t = open(d, encoding='utf-8').read()
for key in ['  "Permissions are edited on the Permissions page by a role that has":',
            '  "Switch the signed-in role in Settings to try another one.":']:
    lines = t.split('\n')
    out = [l for l in lines if not l.strip().startswith(json.dumps(key.strip().split(':')[0]))]
    t = '\n'.join(out)
open(d, 'w', encoding='utf-8').write(t)
print('ok')
