import re

# panels.tsx: the local timestamp is called t and shadows the translator.
f = 'src/components/panels.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("""export function relativeTime(iso: string, now: number) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return '';
  const secs = Math.round((now - t) / 1000);
  if (secs < 45) return t('just now');
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return fmtDayMonth(new Date(t));
}""",
"""export function relativeTime(iso: string, now: number) {
  const at = Date.parse(iso);
  if (Number.isNaN(at)) return '';
  const secs = Math.round((now - at) / 1000);
  if (secs < 45) return t('just now');
  const mins = Math.round(secs / 60);
  if (mins < 60) return tp('{n}m ago', { n: num(mins) });
  const hours = Math.round(mins / 60);
  if (hours < 24) return tp('{n}h ago', { n: num(hours) });
  const days = Math.round(hours / 24);
  if (days < 7) return tp('{n}d ago', { n: num(days) });
  return fmtDayMonth(new Date(at));
}""")
s = re.sub(r"import \{([^}]*)\} from '\.\./i18n';", lambda m: "import { %s } from '../i18n';" % ', '.join(sorted(set([x.strip() for x in m.group(1).split(',')]) | {'num', 'tp'})), s, count=1)
open(f, 'w', encoding='utf-8').write(s)

# Chat.tsx: the thread list maps its item to t, which shadows the translator.
f = 'src/pages/Chat.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("{threads.map((t) => {", "{threads.map((thread) => {")
s = s.replace("const last = t.messages[t.messages.length - 1];", "const last = thread.messages[thread.messages.length - 1];")
s = s.replace("const isActive = active?.id === t.id;", "const isActive = active?.id === thread.id;")
s = s.replace("key={t.id}\n                onClick={() => setOpenId(t.id)}", "key={thread.id}\n                onClick={() => setOpenId(thread.id)}")
s = s.replace("{initials(t.name)}", "{initials(thread.name)}")
s = s.replace("{t.online && (", "{thread.online && (")
s = s.replace('className="truncate text-[13px] font-semibold text-ink">{t.name}', 'className="truncate text-[13px] font-semibold text-ink">{thread.name}')
s = s.replace("{t.unread > 0 && (", "{thread.unread > 0 && (")
open(f, 'w', encoding='utf-8').write(s)

# plans.ts needs the translator
f = 'src/data/plans.ts'
s = open(f, encoding='utf-8').read()
if "from '../i18n'" not in s:
    lines = s.split('\n')
    idx = [i for i, l in enumerate(lines) if l.startswith('import ')]
    line = "import { t } from '../i18n';"
    lines.insert(max(idx) + 1 if idx else 0, line)
    s = '\n'.join(lines)
    open(f, 'w', encoding='utf-8').write(s)
print('ok')
