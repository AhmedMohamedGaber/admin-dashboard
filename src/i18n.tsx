import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AR } from './i18n-ar';

export type Lang = 'en' | 'ar';

/* The rendered language lives at module scope so any file can call t() without a
 * hook: pages, table columns, chart labels and the seeded data all go through one
 * function. The provider below flips it and re-renders the tree, and the module-level
 * constants that hold labels are read at render time, not at import time. */
const KEY = 'gaberx-lang';

/* Read the stored choice at module load, so the strings that are built once (seeded
 * data, label tables) are built in the language the reader left the app in. */
const stored = (): Lang => {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'ar' || value === 'en' ? value : 'en';
  } catch {
    return 'en';
  }
};

let current: Lang = stored();

export const getLang = (): Lang => current;
export const isRTL = (): boolean => current === 'ar';

/** Translate one English source string. Unknown strings fall through unchanged, so a
 *  name, a product title or a value that should stay as it is needs no entry. */
/* An Arabic sentence that ends in a Latin word ("... إلى باقة Label.") drags its full stop
 * into the Latin run, where it renders at the wrong end. A right-to-left mark before the
 * closing punctuation keeps the stop with the Arabic sentence it belongs to. */
const keepStop = (s: string): string =>
  current === 'ar' ? s.replace(/([^\u0600-\u06FF\s])([.،؛!؟]+)$/, '$1\u200F$2') : s;

export function t(text: string): string {
  if (current === 'en') return text;
  return keepStop(AR[text] ?? text);
}

/** Translate a template with {placeholders}, for strings that carry a number or a name. */
export function tp(template: string, vars: Record<string, string | number>): string {
  const base = current === 'en' ? template : AR[template] ?? template;
  return keepStop(base.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`)));
}

/** A counted noun in the shape Arabic needs: one, two, three-to-ten, eleven-to-ninety-nine.
 *  Arabic drops the numeral for one and two ("قبل دقيقة", "قبل دقيقتين"), English does not. */
export type CountForms = { en: readonly [string, string]; ar: readonly [string, string, string, string] };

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

const locale = (): string => (current === 'ar' ? 'ar' : 'en-US');

const nf = new Map<string, Intl.NumberFormat>();
/** Numbers in the reader's language: Arabic-Indic digits and Arabic separators in Arabic. */
export function num(value: number, opts: Intl.NumberFormatOptions = {}): string {
  const key = JSON.stringify(opts);
  let f = nf.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale(), opts);
    nf.set(key, f);
  }
  return f.format(value);
}

const df = new Map<string, Intl.DateTimeFormat>();
function dateFmt(value: string | number | Date, opts: Intl.DateTimeFormatOptions): string {
  const key = JSON.stringify(opts);
  let f = df.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale(), opts);
    df.set(key, f);
  }
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? '' : f.format(d);
}

/** 12 Mar 2027 / ١٢ مارس ٢٠٢٧ */
export const fmtDay = (iso: string | number | Date) =>
  dateFmt(iso, { day: '2-digit', month: 'short', year: 'numeric' });
/** 12 Mar / ١٢ مارس */
export const fmtDayMonth = (iso: string | number | Date) => dateFmt(iso, { day: 'numeric', month: 'short' });
/** March 2027 / مارس ٢٠٢٧ */
export const fmtMonthYear = (iso: string | number | Date) => dateFmt(iso, { month: 'long', year: 'numeric' });
/** Mon / الاثنين */
export const fmtWeekdayShort = (iso: string | number | Date) => dateFmt(iso, { weekday: 'short' });
/** Monday / الاثنين */
export const fmtWeekdayLong = (iso: string | number | Date) => dateFmt(iso, { weekday: 'long' });
/** Monday, 12 March / الاثنين، ١٢ مارس */
export const fmtWeekdayDayMonth = (iso: string | number | Date) =>
  dateFmt(iso, { weekday: 'long', day: 'numeric', month: 'long' });
/** 14:05 / ١٤:٠٥ */
export const fmtTime = (value: string | number | Date) =>
  dateFmt(value, { hour: '2-digit', minute: '2-digit', hour12: false });
/** 2:05 PM / ٢:٠٥ م */
export const fmtTime12 = (value: string | number | Date) =>
  dateFmt(value, { hour: 'numeric', minute: '2-digit' });

/* The amount is the same in both languages; only the shape changes. In Arabic the sign
 * follows the number, so an Arabic sentence reads "97,210.00 $" with the figure on the
 * right of the symbol, and the grouping is the one the reader's locale uses. */
export function money(value: number): string {
  const figure = new Intl.NumberFormat(locale(), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  /* A non-breaking space keeps the currency mark on the same line as the figure in
   * Arabic, where the sign follows the number. */
  return current === 'ar' ? `${figure}\u00A0$` : `$${figure}`;
}

/** The same amount where space is tight: $1.2k / ١٫٢ ألف */
export function moneyCompact(value: number): string {
  if (current === 'ar') {
    if (Math.abs(value) >= 1000) return `${num(value / 1000, { maximumFractionDigits: 1 })} ألف $`;
    return `${num(Math.round(value))} $`;
  }
  return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${Math.round(value)}`;
}

type Ctx = {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
};

const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang] = useState<Lang>(stored);

  /* The module-level language is set before the children render, so every t() call in
   * this render already reads the new language. */
  current = lang;
  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dir;
    html.dataset.lang = lang;
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* private mode: the choice still holds for this tab */
    }
    document.title = lang === 'ar' ? 'GaberX — لوحة التحكم' : 'GaberX Admin — Dashboard';
  }, [lang, dir]);

  /* The switch persists the choice and reloads. A reload is what keeps the strings that
   * are built once at module load (seeded notifications, label tables, the date formats
   * inside them) in the same language as the rest of the page, with no half-translated
   * screen in between. The direction flips first so the mirror is visible immediately. */
  const setLang = useCallback((l: Lang) => {
    try {
      /* The seeded mail, chat and notification text is stored as words, not keys, so a
       * language switch drops those three stores and lets them reseed in the new
       * language. Orders, products and settings are untouched. */
      localStorage.removeItem('gaberx-mail-v1');
      localStorage.removeItem('gaberx-chat-v1');
      localStorage.removeItem('gaberx-notifs-v1');
      /* The board and the calendar also seed their titles as words, so they are dropped
       * for the same reason: a stored Arabic column title must not survive into English. */
      localStorage.removeItem('gaberx-board-v1');
      localStorage.removeItem('gaberx-events-v1');
      localStorage.setItem(KEY, l);
    } catch {
      /* private mode: the reload still reads the default */
    }
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    window.location.reload();
  }, []);
  const toggleLang = useCallback(() => setLang(lang === 'ar' ? 'en' : 'ar'), [lang, setLang]);

  const value = useMemo<Ctx>(
    () => ({ lang, dir, setLang, toggleLang, t: (key: string) => (lang === 'ar' ? AR[key] ?? key : key) }),
    [lang, dir, setLang, toggleLang],
  );

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
