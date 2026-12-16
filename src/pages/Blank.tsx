import { Card } from '../components/ui';

export default function Blank() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Blank page</h1>
          <p className="page-sub">A starting point for a new screen: the shell, the spacing and the tokens, nothing else</p>
        </div>
      </div>
      <Card title="Start here" subtitle="Copy this page when you add a new one">
        <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
          The page uses the same header, card and spacing tokens as the rest of the app. Add your content inside the card and it inherits the type scale, the surface treatment and the responsive rules.
        </p>
      </Card>
    </div>
  );
}
