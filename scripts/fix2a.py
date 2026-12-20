import json, re, sys

def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)
def sub(p, old, new):
    s = read(p)
    if old not in s:
        print('MISS', p, old[:70]); sys.exit(1)
    write(p, s.replace(old, new, 1))

# ---------- i18n: counted nouns + relative time ----------
p = 'src/i18n.tsx'
s = read(p)
anchor = "const locale = (): string =>"
add = '''/** A counted noun in the shape Arabic needs: one, two, three-to-ten, eleven-to-ninety-nine.
 *  Arabic drops the numeral for one and two ("قبل دقيقة", "قبل دقيقتين"), English does not. */
export type CountForms = { en: [string, string]; ar: [string, string, string, string] };

export function count(n: number, forms: CountForms): string {
  if (current === 'en') return `${n} ${forms.en[n === 1 ? 0 : 1]}`;
  const tens = n % 100;
  if (n === 1) return forms.ar[0];
  if (n === 2) return forms.ar[1];
  if (tens >= 3 && tens <= 10) return `${num(n)} ${forms.ar[2]}`;
  if (tens >= 11 && tens <= 99) return `${num(n)} ${forms.ar[3]}`;
  return `${num(n)} ${forms.ar[0]}`;
}

const MINUTE: CountForms = { en: ['minute', 'minutes'], ar: ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'] };
const HOUR: CountForms = { en: ['hour', 'hours'], ar: ['ساعة', 'ساعتين', 'ساعات', 'ساعة'] };
const DAY: CountForms = { en: ['day', 'days'], ar: ['يوم', 'يومين', 'أيام', 'يوماً'] };

/** "12m ago" / "قبل ١٢ دقيقة", with the Arabic dual and plural handled. */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const at = Date.parse(iso);
  if (Number.isNaN(at)) return '';
  const secs = Math.round((now - at) / 1000);
  if (secs < 45) return t('just now');
  const say = (n: number, forms: CountForms, suffix: string) =>
    current === 'ar' ? `قبل ${count(n, forms)}` : `${n}${suffix} ago`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return say(mins, MINUTE, 'm');
  const hours = Math.round(mins / 60);
  if (hours < 24) return say(hours, HOUR, 'h');
  const days = Math.round(hours / 24);
  if (days < 7) return say(days, DAY, 'd');
  return fmtDayMonth(new Date(at));
}

'''
s = s.replace(anchor, add + anchor, 1)
write(p, s)

# ---------- Notifications: use the shared relative time ----------
p = 'src/pages/Notifications.tsx'
s = read(p)
old = """const when = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return t('just now');
  if (mins < 60) return tp('{n}m ago', { n: num(mins) });
  const hours = Math.round(mins / 60);
  if (hours < 24) return tp('{n}h ago', { n: num(hours) });
  const days = Math.round(hours / 24);
  return tp('{n}d ago', { n: num(days) });
};

"""
assert old in s
s = s.replace(old, '')
s = s.replace("import { num, t, tp } from '../i18n';", "import { num, t, timeAgo, tp } from '../i18n';")
s = s.replace('{when(n.at)}', '{timeAgo(n.at)}')
write(p, s)

# ---------- panels: same helper ----------
p = 'src/components/panels.tsx'
s = read(p)
old = """  const secs = Math.round((now - at) / 1000);
  if (secs < 45) return t('just now');
  const mins = Math.round(secs / 60);
  if (mins < 60) return tp('{n}m ago', { n: num(mins) });
  const hours = Math.round(mins / 60);
  if (hours < 24) return tp('{n}h ago', { n: num(hours) });
  const days = Math.round(hours / 24);
  if (days < 7) return tp('{n}d ago', { n: num(days) });
  return fmtDayMonth(new Date(at));
}"""
assert old in s
s = s.replace(old, """  return timeAgo(iso, now);
}""")
s = s.replace("import { fmtDayMonth, num, t, tp } from '../i18n';", "import { num, t, timeAgo, tp } from '../i18n';")
write(p, s)

print('i18n + notifications + panels done')
