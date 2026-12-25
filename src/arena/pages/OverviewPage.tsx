import React from 'react';
import { CODE_LEVELS, levelsForTrack } from '../data/levels';
import { loadCompletedLevelIds } from '../services/guest-store';
import { TRACKS } from '../data/tracks';
import type { TrackId } from '../types';

export interface OverviewPageProps {
  onCode: (trackId: TrackId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onCode }) => {
  const completed = loadCompletedLevelIds();
  const doneCount = completed.length;

  return (
    <div className="arena-overview">
      <div className="arena-grid-2" style={{ marginBottom: '0.85rem' }}>
        <div className="arena-card">
          <p className="arena-kicker">Your progress</p>
          <p className="arena-title" style={{ fontSize: '1.75rem' }}>
            {doneCount} / {CODE_LEVELS.length}
          </p>
          <p className="arena-muted">Levels completed on this device.</p>
        </div>
        <div className="arena-card">
          <p className="arena-kicker">Stacks</p>
          <p className="arena-title" style={{ fontSize: '1.75rem' }}>
            {TRACKS.length}
          </p>
          <p className="arena-muted">Front-end through Spring Boot.</p>
        </div>
      </div>

      <div className="arena-grid-2">
        {TRACKS.map((track) => {
          const trackLevels = levelsForTrack(track.id);
          const trackDone = trackLevels.filter((l) => completed.includes(l.id)).length;
          return (
            <article key={track.id} className="arena-card">
              <p className="arena-kicker">{track.shortName}</p>
              <h2 style={{ margin: '0.35rem 0', fontSize: '1.1rem' }}>{track.name}</h2>
              <p className="arena-muted">{track.tagline}</p>
              <p className="arena-muted" style={{ fontSize: '0.82rem', marginTop: '0.35rem' }}>
                {trackDone}/{track.levelCount} done · {track.preview} preview
              </p>
              <button
                type="button"
                className="arena-btn arena-btn-primary"
                style={{ marginTop: '0.75rem' }}
                onClick={() => onCode(track.id)}
              >
                {trackDone > 0 ? 'Continue' : 'Start'} track
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};