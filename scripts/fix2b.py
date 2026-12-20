import sys

def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)
def sub(p, old, new):
    s = read(p)
    if old not in s:
        print('MISS', p, repr(old[:70])); sys.exit(1)
    write(p, s.replace(old, new, 1))

p = 'src/pages/Files.tsx'
sub(p, "import { num, t, tp } from '../i18n';", "import { count, fmtDay, t, tp } from '../i18n';")

# sizes stay one Latin run inside an Arabic sentence, or the unit jumps to the wrong side
sub(p, """const size = (bytes: number) => {
  if (!bytes) return '—';
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1000) return `${Math.round(bytes / 1000)} KB`;
  return `${bytes} B`;
};""",
"""const size = (bytes: number) => {
  if (!bytes) return '—';
  const say = (n: number, unit: string) => `\\u2066${n} ${unit}\\u2069`;
  if (bytes >= 1_000_000) return say(Number((bytes / 1_000_000).toFixed(1)), 'MB');
  if (bytes >= 1000) return say(Math.round(bytes / 1000), 'KB');
  return say(bytes, 'B');
};

const FILE_NOUN = { en: ['file', 'files'], ar: ['ملف', 'ملفان', 'ملفات', 'ملفاً'] } as const;
const FOLDER_NOUN = { en: ['folder', 'folders'], ar: ['مجلد', 'مجلدان', 'مجلدات', 'مجلداً'] } as const;
const ITEM_NOUN = { en: ['item', 'items'], ar: ['عنصر', 'عنصران', 'عناصر', 'عنصراً'] } as const;""")

sub(p, """            {tp('{f} files in {d} folders · {size} used · what you add is saved in this browser', {
              f: num(files.filter((f) => f.kind !== 'folder').length),
              d: num(files.filter((f) => f.kind === 'folder').length),
              size: size(totalSize),
            })}""",
"""            {tp('{f} in {d} · {size} used · what you add is saved in this browser', {
              f: count(files.filter((f) => f.kind !== 'folder').length, FILE_NOUN),
              d: count(files.filter((f) => f.kind === 'folder').length, FOLDER_NOUN),
              size: size(totalSize),
            })}""")

sub(p, """                    ? tp('{n} items', { n: num(files.filter((x) => x.parent === f.id).length) })
                    : size(f.size)}{' '}
                  · {f.modified}""",
"""                    ? tp('{n}', { n: count(files.filter((x) => x.parent === f.id).length, ITEM_NOUN) })
                    : size(f.size)}{' '}
                  · {fmtDay(new Date(f.modified))}""")

sub(p, """<span className="shrink-0 text-[11px] text-muted">{f.kind === 'folder' ? 'folder' : size(f.size)}</span>
                <span className="hidden shrink-0 text-[11px] text-muted sm:block">{f.modified}</span>""",
"""<span className="shrink-0 text-[11px] text-muted">{f.kind === 'folder' ? t('Folder') : size(f.size)}</span>
                <span className="hidden shrink-0 text-[11px] text-muted sm:block">{fmtDay(new Date(f.modified))}</span>""")

sub(p, """<dd className="m-0 font-semibold text-ink">{open.modified}</dd>""",
"""<dd className="m-0 font-semibold text-ink">{fmtDay(new Date(open.modified))}</dd>""")

sub(p, """?? 'Home'}""", """?? t('Home')}""")
print('files done')

# ---------- Inbox dates ----------
p = 'src/pages/Inbox.tsx'
s = read(p)
assert "{m.day.slice(5)} {m.time}" in s
s = s.replace("{m.day.slice(5)} {m.time}", "{fmtDayMonth(new Date(m.day))} · {m.time}")
s = s.replace("{open.from} · {open.email} · {open.day} {open.time}", "{open.from} · {open.email} · {fmtDay(new Date(open.day))} · {open.time}")
write(p, s)
print('inbox patched')

# ---------- Chat counts ----------
p = 'src/pages/Chat.tsx'
sub(p, """            {tp('{n} conversations · {u} unread · messages you send are saved in this browser', {
              n: num(threads.length),
              u: num(unread),
            })}""",
"""            {tp('{n} · {u} unread · messages you send are saved in this browser', {
              n: count(threads.length, CONVERSATION_NOUN),
              u: num(unread),
            })}""")
s = read(p)
s = s.replace("import { num, t, tp } from '../i18n';", "import { count, num, t, tp } from '../i18n';")
s = s.replace("export default function Chat()", "const CONVERSATION_NOUN = { en: ['conversation', 'conversations'], ar: ['محادثة', 'محادثتان', 'محادثات', 'محادثة'] } as const;\n\nexport default function Chat()", 1)
write(p, s)
print('chat done')
