import React from 'react';
import type { CodeLevel } from '../types';

export interface LevelBriefProps {
  trackName: string;
  level: CodeLevel;
}

export const LevelBrief: React.FC<LevelBriefProps> = ({ trackName, level }) => (
  <aside className="arena-level-brief">
    <p className="arena-kicker">
      {trackName} · Level {level.order} · {level.tier}
    </p>
    <h2 className="arena-level-brief__title">{level.title}</h2>

    <section className="arena-level-brief__block">
      <h3 className="arena-level-brief__label">Objective</h3>
      <p className="arena-muted arena-level-brief__text">{level.objective}</p>
    </section>

    <section className="arena-level-brief__block">
      <h3 className="arena-level-brief__label">Instructions</h3>
      <ol className="arena-level-brief__list arena-muted">
        {level.instructions.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>

    <section className="arena-level-brief__block arena-level-brief__block--hint">
      <h3 className="arena-level-brief__label">Hint</h3>
      <p className="arena-muted arena-level-brief__text">{level.hint}</p>
    </section>
  </aside>
);