/** One level’s learner-facing copy (Objective, Instructions, Hint). */
export interface LevelQuestion {
  level: number;
  objective: string;
  instructions: string[];
  hint: string;
}

export type LevelBrief = Omit<LevelQuestion, 'level'>;