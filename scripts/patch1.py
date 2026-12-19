import re

# --- App.tsx: language switch in the topbar, next to the theme button
f = 'src/App.tsx'
s = open(f, encoding='utf-8').read()
s = s.replace("  const { t } = useI18n();", "  const { t, lang, setLang } = useI18n();", 1)
anchor = """            <motion.button
              className="icon-btn"
              onClick={toggleTheme}"""
lang_btn = """            <button
              className="icon-btn lang-switch"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              aria-label={t('Switch language')}
              title={t('Switch language')}
            >
              <span className="lang-switch-text">{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>

"""
assert anchor in s
s = s.replace(anchor, lang_btn + anchor, 1)
open(f, 'w', encoding='utf-8').write(s)

# --- UiKit: the map parameter shadows t()
f = 'src/pages/UiKit.tsx'
s = open(f, encoding='utf-8').read()
old = """            {TONES.map((t) => (
              <Chip key={t} tone={t}>{t.replace('_', ' ')}</Chip>
            ))}"""
new = """            {TONES.map((tone) => (
              <Chip key={tone} tone={tone}>{t(tone).replace('_', ' ')}</Chip>
            ))}"""
assert old in s
s = s.replace(old, new)
open(f, 'w', encoding='utf-8').write(s)
print('done')
