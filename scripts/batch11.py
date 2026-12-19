import json

d = {
    "Enter the six-digit code.": "أدخل الرمز المكوّن من ستة أرقام.",
    "Keep me signed in on this browser": "أبقني مسجّلاً على هذا المتصفح",
    "Demo workspace: any email and the password set in this browser.": "مساحة عمل تجريبية: أي بريد وكلمة المرور المعيّنة في هذا المتصفح.",
}
json.dump(d, open('/tmp/ar11.json', 'w'), ensure_ascii=False)

f = 'src/pages/auth/AuthScreen.tsx'
s = open(f, encoding='utf-8').read()

s = s.replace("""      if (!emailOk) return setError('Enter a valid email address.');""",
              """      if (!emailOk) return setError(t('Enter a valid email address.'));""")
s = s.replace("""    if (code.replace(/\\D/g, '').length !== 6) return setError('Enter the six-digit code.');""",
              """    if (code.replace(/\\D/g, '').length !== 6) return setError(t('Enter the six-digit code.'));""")
s = s.replace("""              <span>{mode === 'reset' ? t('New password') : 'Password'}</span>""",
              """              <span>{mode === 'reset' ? t('New password') : t('Password')}</span>""")

# a language switch on the sign-in screen, before anyone is signed in
s = s.replace("""        <h1 className="signin-title">{copy.title}</h1>""",
"""        <button
          type="button"
          className="signin-lang"
          onClick={() => setLang(getLang() === 'ar' ? 'en' : 'ar')}
          aria-label={t('Switch language')}
        >
          {getLang() === 'ar' ? 'EN' : 'ع'}
        </button>

        <h1 className="signin-title">{copy.title}</h1>""")

# the hook
if 'useI18n' not in s:
    s = s.replace("import { t } from '../../i18n';", "import { t, getLang } from '../../i18n';")
    s = s.replace("import { useEffect, useState } from 'react';",
                  "import { useEffect, useState } from 'react';\nimport { useI18n } from '../../i18n';")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
