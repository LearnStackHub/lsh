import { LEVELS_PER_TRACK, TRACK_ORDER } from '../../constants';
import type { TrackId } from '../../types';
import { CSS_QUESTIONS } from './css';
import { HTML_QUESTIONS } from './html';
import { JAVASCRIPT_QUESTIONS } from './javascript';
import { JAVA_QUESTIONS } from './java';
import { JDBC_QUESTIONS } from './jdbc';
import { REACT_QUESTIONS } from './react';
import { SPRING_AI_QUESTIONS } from './spring-ai';
import { SPRING_BOOT_QUESTIONS } from './spring-boot';
import { SPRING_QUESTIONS } from './spring';
import type { LevelBrief, LevelQuestion } from './types';

export type { LevelBrief, LevelQuestion } from './types';

/** All track question banks — 30 levels each. */
export const TRACK_QUESTIONS: Record<TrackId, LevelQuestion[]> = {
  html: HTML_QUESTIONS,
  css: CSS_QUESTIONS,
  javascript: JAVASCRIPT_QUESTIONS,
  react: REACT_QUESTIONS,
  java: JAVA_QUESTIONS,
  jdbc: JDBC_QUESTIONS,
  spring: SPRING_QUESTIONS,
  'spring-boot': SPRING_BOOT_QUESTIONS,
  'spring-ai': SPRING_AI_QUESTIONS,
};

for (const trackId of TRACK_ORDER) {
  const list = TRACK_QUESTIONS[trackId];
  if (list.length !== LEVELS_PER_TRACK) {
    throw new Error(
      `[arena/questions] Track "${trackId}" must have ${LEVELS_PER_TRACK} levels, found ${list.length}.`,
    );
  }
}

export function getLevelQuestion(track: TrackId, level: number): LevelQuestion {
  const list = TRACK_QUESTIONS[track];
  const item = list[level - 1];
  if (!item || item.level !== level) {
    throw new Error(`[arena/questions] Missing question for track="${track}" level=${level}`);
  }
  return item;
}

/** Used when building CodeLevel rows in levels.ts */
export function levelBrief(track: TrackId, order: number): LevelBrief {
  const q = getLevelQuestion(track, order);
  return {
    objective: q.objective,
    instructions: q.instructions,
    hint: q.hint,
  };
}