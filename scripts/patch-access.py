f = 'src/lib/access.ts'
s = open(f, encoding='utf-8').read()

s = s.replace("""import type { Role } from '../store';""",
"""import type { Role } from '../store';
import { t, tp } from '../i18n';""")

s = s.replace("""export function deniedReason(role: string, cap: string, action: string): string {
  return `Signed in as ${role}, which cannot ${action}. That needs the ${cap} permission, and a role that has it can grant it on the Permissions page.`;""",
"""export function deniedReason(role: string, cap: string, action: string): string {
  return tp(
    'Signed in as {role}, which cannot {action}. That needs the {cap} permission, and a role that has it can grant it on the Permissions page.',
    { role, action: t(action), cap },
  );""")

s = s.replace("""  return labels[route] ?? route;""",
"""  return t(labels[route] ?? route);""")

open(f, 'w', encoding='utf-8').write(s)
print('ok')
