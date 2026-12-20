f = 'src/pages/Notifications.tsx'
s = open(f, encoding='utf-8').read()
old = """            {TABS.map((key) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${tab === t ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
              >
                {t}
              </button>
            ))}"""
new = """            {TABS.map((key) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`border-0 rounded-full px-3 py-1 text-[12px] font-semibold ${tab === key ? 'bg-surface text-ink shadow-soft' : 'bg-transparent text-muted'}`}
              >
                {t(key)}
              </button>
            ))}"""
assert old in s
s = s.replace(old, new)
open(f, 'w', encoding='utf-8').write(s)
print('ok')
