import { motion } from 'framer-motion';
import { useState } from 'react';
import { useStore } from '../store';
import { EASE } from './motion';

export default function SignIn() {
  const { signIn } = useStore();
  const [email, setEmail] = useState('noor@gaberx.app');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    // Local demo auth: any valid email with a 4+ character password.
    setTimeout(() => {
      const err = signIn(email, password);
      setBusy(false);
      if (err) setError(err);
    }, 450);
  };

  return (
    <div className="signin">
      <motion.div
        className="signin-blob"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: EASE }}
      />
      <motion.div
        className="signin-card"
        initial={{ opacity: 0, y: 22, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <div className="brand" style={{ marginBottom: 26 }}>
          <div className="brand-mark">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
              <path d="M8 16V8l9 2.5V16" />
              <circle cx="6" cy="16" r="2" />
              <circle cx="15" cy="16" r="2" />
            </svg>
          </div>
          <div>
            <div className="brand-name">GaberX</div>
            <div className="brand-sub">Admin console</div>
          </div>
        </div>

        <h1 className="signin-title">Welcome back</h1>
        <p className="signin-sub">Sign in to the GaberX workspace.</p>

        <form onSubmit={submit} noValidate>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              aria-invalid={!!error}
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </label>

          {error && (
            <motion.p className="field-error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
              {error}
            </motion.p>
          )}

          <button className="btn primary signin-btn" type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="signin-hint">Demo workspace: any email and a 4+ character password.</p>
      </motion.div>
    </div>
  );
}
