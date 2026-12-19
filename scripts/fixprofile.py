f = 'src/pages/Profile.tsx'
s = open(f, encoding='utf-8').read()

old = """          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}"""
new = """          {TABS.map((key) => (
            <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
              {t(key)}
            </button>
          ))}"""
assert old in s
s = s.replace(old, new)

s = s.replace("""        {tab === t('Teams') && (
          <div className="kv-list">
            {TEAMS.map((t) => (
              <div className="kv" key={t.name}>
                <span>{t.name} · {t.members} members</span>
                <strong>{t.role}</strong>
              </div>
            ))}
          </div>
        )}""",
"""        {tab === 'Teams' && (
          <div className="kv-list">
            {TEAMS.map((team) => (
              <div className="kv" key={team.name}>
                <span>
                  {team.name} · {tp('{n} members', { n: num(team.members) })}
                </span>
                <strong>{t(team.role)}</strong>
              </div>
            ))}
          </div>
        )}""")
open(f, 'w', encoding='utf-8').write(s)
print('ok')
