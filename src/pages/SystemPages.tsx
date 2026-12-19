import { useState } from 'react';
import { t } from '../i18n';

function Frame({
  code,
  title,
  body,
  children,
}: {
  code?: string;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page system-page">
      <div className="system-card">
        {code && <span className="system-code">{code}</span>}
        <h1>{title}</h1>
        <p>{body}</p>
        <div className="system-actions">{children}</div>
      </div>
    </div>
  );
}

export function ServerError() {
  return (
    <Frame
      code="500"
      title={t('Something broke on our side')}
      body="The page could not load. Nothing you did caused this. Try again, and if it keeps happening the workspace owner has been notified."
    >
      <button className="btn primary" onClick={() => window.location.reload()}>{t('Reload the page')}</button>
      <a className="btn" href="#/overview">{t('Back to overview')}</a>
    </Frame>
  );
}

export function Maintenance() {
  return (
    <Frame
      title={t('Back in a few minutes')}
      body="The workspace is being updated. Data is safe, and any change you made before the update is kept. This page checks again on its own."
    >
      <button className="btn primary" onClick={() => window.location.reload()}>{t('Check again')}</button>
    </Frame>
  );
}

export function ComingSoon() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  return (
    <Frame
      title={t('This part is being built')}
      body="Reports land next. Leave an address and you get one email the day it opens, nothing else."
    >
      {done ? (
        <p className="muted-note">{t('You are on the list.')}</p>
      ) : (
        <form
          className="system-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (email.includes('@')) setDone(true);
          }}
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('you@company.com')}
            aria-label={t('Email address')}
            required
          />
          <button className="btn primary" type="submit">{t('Tell me')}</button>
        </form>
      )}
      <a className="btn" href="#/overview">{t('Back to overview')}</a>
    </Frame>
  );
}
