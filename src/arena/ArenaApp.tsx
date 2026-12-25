import React, { useState } from 'react';
import { Code2 } from 'lucide-react';
import { ArenaSubNav } from './components/ArenaSubNav';
import { CodeTracksPage } from './pages/CodeTracksPage';
import { OverviewPage } from './pages/OverviewPage';
import type { ArenaRoute, TrackId } from './types';
import './arena.css';

export default function ArenaApp() {
  const [route, setRoute] = useState<ArenaRoute>('overview');
  const [codeTrack, setCodeTrack] = useState<TrackId>('html');

  const go = (next: ArenaRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTrack = (track: TrackId) => {
    setCodeTrack(track);
    go('code');
  };

  return (
    <div className="arena-shell">
      {route === 'overview' && (
        <header style={{ marginBottom: '1rem' }}>
          <p className="arena-kicker">
            <Code2 size={14} aria-hidden style={{ display: 'inline', verticalAlign: 'middle' }} /> Hands-on practice
          </p>
          <h1 className="arena-title">Code tracks</h1>
          <p className="arena-muted">
            Nine guided paths from HTML through Spring AI — write code, see a live preview, pass checks. Progress saves in this browser.
          </p>
        </header>
      )}

      <ArenaSubNav route={route} onNavigate={go} />

      {route === 'overview' && <OverviewPage onCode={openTrack} />}
      {route === 'code' && <CodeTracksPage initialTrack={codeTrack} onBack={() => go('overview')} />}
    </div>
  );
}