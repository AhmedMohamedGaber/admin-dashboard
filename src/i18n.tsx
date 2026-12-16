import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'ar';

type Dict = Record<string, string>;

const en: Dict = {
  'nav.workspace': 'Workspace',
  'nav.overview': 'Overview',
  'nav.analytics': 'Analytics',
  'nav.customers': 'Customers',
  'nav.orders': 'Orders',
  'nav.notifications': 'Notifications',
  'nav.activity': 'Activity',
  'nav.profile': 'Profile',
  'nav.settings': 'Settings',
  'nav.account': 'Account',
  'common.search': 'Search customers, orders, emails…',
  'common.language': 'Language',
  'common.english': 'English',
  'common.arabic': 'Arabic',
  'common.save': 'Save changes',
  'common.cancel': 'Cancel',
  'common.signout': 'Sign out',
  'common.back': 'Back',
  'common.today': 'Today',
  'common.markAllRead': 'Mark all read',
  'common.empty': 'Nothing here yet',
  'breadcrumb.home': 'Home',
};

const ar: Dict = {
  'nav.workspace': 'مساحة العمل',
  'nav.overview': 'نظرة عامة',
  'nav.analytics': 'التحليلات',
  'nav.customers': 'العملاء',
  'nav.orders': 'الطلبات',
  'nav.notifications': 'الإشعارات',
  'nav.activity': 'النشاط',
  'nav.profile': 'الملف الشخصي',
  'nav.settings': 'الإعدادات',
  'nav.account': 'الحساب',
  'common.search': 'ابحث عن عميل أو طلب أو بريد…',
  'common.language': 'اللغة',
  'common.english': 'الإنجليزية',
  'common.arabic': 'العربية',
  'common.save': 'حفظ التغييرات',
  'common.cancel': 'إلغاء',
  'common.signout': 'تسجيل الخروج',
  'common.back': 'رجوع',
  'common.today': 'اليوم',
  'common.markAllRead': 'تعليم الكل كمقروء',
  'common.empty': 'لا يوجد شيء بعد',
  'breadcrumb.home': 'الرئيسية',
};

const DICTS: Record<Lang, Dict> = { en, ar };
const KEY = 'gaberx-lang';

type Ctx = {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  setLang: (l: Lang) => void;
  t: (key: string, fallback?: string) => string;
};

const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  /* The dictionary, the dir/lang plumbing and the stored preference all stay in place.
   * The Arabic pass re-enables the switch; until it lands, the app renders English so a
   * stored "ar" from an earlier build cannot put an English page in a mirrored frame. */
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem(KEY);
    const wanted: Lang = stored === 'ar' || stored === 'en' ? stored : 'en';
    return wanted;
  });

  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';

  /* Until the Arabic pass lands the rendered language is pinned to English, while the
   * stored preference is left untouched so the switch can come back reading it. */
  const applied: Lang = 'en';
  const appliedDir: 'ltr' | 'rtl' = (applied as Lang) === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = applied;
    document.documentElement.dir = appliedDir;
    localStorage.setItem(KEY, applied);
  }, [applied, appliedDir]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);

  const t = useCallback(
    (key: string, fallback?: string) => DICTS[lang][key] ?? DICTS.en[key] ?? fallback ?? key,
    [lang],
  );

  const value = useMemo<Ctx>(() => ({ lang, dir, setLang, t }), [lang, dir, setLang, t]);

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
