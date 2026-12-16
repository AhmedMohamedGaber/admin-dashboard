import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore, DEMO_PASSWORD, hashPassword } from '../../store';
import { useI18n } from '../../i18n';
import { EASE } from '../../components/motion';
import mark from '../../assets/gaberx-mark.svg';

export type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset' | 'verify';

const COPY: Record<AuthMode, { title: string; sub: string; cta: string }> = {
  signin: { title: 'Welcome back', sub: 'Sign in to the GaberX workspace.', cta: 'Sign in' },
  signup: { title: 'Create your account', sub: 'Start with the demo workspace, no card needed.', cta: 'Create account' },
  forgot: { title: 'Forgot your password?', sub: 'This demo has no mail server. Set a new password for this browser instead.', cta: 'Set a new password' },
  reset: { title: 'Set a new password', sub: 'At least eight characters. It applies to this browser only and nothing is sent anywhere.', cta: 'Update password' },
  verify: { title: 'Verify your email', sub: 'This demo sends no email. Enter any six digits to see the verified state.', cta: 'Verify email' },
};

const MODES: AuthMode[] = ['signin', 'signup', 'forgot', 'reset', 'verify'];

function modeFromHash(): AuthMode {
  const h = window.location.hash.replace('#/', '');
  return (MODES as string[]).includes(h) ? (h as AuthMode) : 'signin';
}

export default function AuthScreen({ initialMode }: { initialMode: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const { signIn, settings, saveSettings } = useStore();

  useEffect(() => {
    const sync = () => setMode(modeFromHash());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const goMode = (m: AuthMode) => {
    setMode(m);
    window.location.hash = `#/${m}`;
  };
  const { lang, setLang } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(mode === 'signin' ? 'noor@gaberx.app' : '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const copy = COPY[mode];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDone(null);

    const emailOk = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email.trim());

    if (mode === 'signin') {
      if (!emailOk) return setError('Enter a valid email address.');
      if (password.length < 4) return setError('Password needs at least 4 characters.');
      setBusy(true);
      setTimeout(() => {
        const err = signIn(email, password);
        setBusy(false);
        if (err) setError(err);
      }, 420);
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) return setError('Tell us your name.');
      if (!emailOk) return setError('Enter a valid email address.');
      if (password.length < 8) return setError('Password needs at least 8 characters.');
      setDone('Account created in demo mode. Sign in to continue.');
      return;
    }

    if (mode === 'forgot') {
      /* No mail leaves the browser in this template, so the honest reset is the local one. */
      goMode('reset');
      return;
    }

    if (mode === 'reset') {
      if (password.length < 8) return setError('Password needs at least 8 characters.');
      if (password !== confirm) return setError('The two passwords do not match.');
      saveSettings({ credential: hashPassword(password), passwordChangedAt: new Date().toISOString() });
      setPassword('');
      setConfirm('');
      setDone('Password updated for this browser. Sign in with it.');
      goMode('signin');
      return;
    }

    if (code.replace(/\D/g, '').length !== 6) return setError('Enter the six-digit code.');
    setDone('Verified in demo mode. Nothing was sent anywhere.');
  };

  return (
    <div className="signin">
      <motion.div className="signin-blob" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease: EASE }} />
      <motion.div className="signin-card" initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: EASE }}>
        <div className="auth-top">
          <div className="brand" style={{ marginBottom: 0 }}>
            <img className="brand-mark brand-mark-img" src={mark} alt="" width={38} height={38} />
            <div>
              <div className="brand-name">GaberX</div>
              <div className="brand-sub">Admin console</div>
            </div>
          </div>
          <div className="segmented lang-switch" role="group" aria-label="Language">
            <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
            <button type="button" className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>AR</button>
          </div>
        </div>

        <h1 className="signin-title">{copy.title}</h1>
        <p className="signin-sub">{copy.sub}</p>

        <form onSubmit={submit} noValidate>
          {mode === 'signup' && (
            <label className="field">
              <span>Full name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Noor Haddad" />
            </label>
          )}

          {mode !== 'verify' && mode !== 'reset' && (
            <label className="field">
              <span>Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="you@gaberx.app" />
            </label>
          )}

          {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
            <label className="field">
              <span>{mode === 'reset' ? 'New password' : 'Password'}</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} placeholder="••••••••" />
            </label>
          )}

          {mode === 'reset' && (
            <label className="field">
              <span>Confirm new password</span>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="••••••••" />
            </label>
          )}

          {mode === 'verify' && (
            <label className="field">
              <span>Verification code</span>
              <input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" maxLength={6} />
            </label>
          )}

          {error && <p className="field-error" dir="auto">{error}</p>}
          {done && <p className="auth-done" dir="auto">{done}</p>}

          <button className="btn primary signin-btn" type="submit" disabled={busy}>
            {busy ? 'Signing in…' : copy.cta}
          </button>
        </form>

        <div className="auth-links">
          {mode === 'signin' && (
            <>
              <button type="button" className="link-btn" onClick={() => goMode('forgot')}>Forgot password?</button>
              <button type="button" className="link-btn" onClick={() => goMode('signup')}>Create an account</button>
              {settings.passwordChangedAt && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    saveSettings({ credential: hashPassword(DEMO_PASSWORD), passwordChangedAt: null });
                    setPassword('');
                    setError(null);
                    setDone('The demo password is back for this browser. Any email and four characters will get you in.');
                  }}
                >
                  Use the demo password again
                </button>
              )}
            </>
          )}
          {mode !== 'signin' && (
            <button type="button" className="link-btn" onClick={() => goMode('signin')}>Back to sign in</button>
          )}
        </div>

        <p className="signin-hint">
          {settings.passwordChangedAt
            ? 'Demo workspace: any email and the password set in this browser.'
            : 'Demo workspace: any email and a 4+ character password.'}
        </p>
      </motion.div>
    </div>
  );
}
