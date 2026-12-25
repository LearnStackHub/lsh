import type { LevelBrief, LevelQuestion } from './types';

/** Appends standard Run code / Run checks steps when missing. */
export function finalizeInstructions(coreSteps: string[]): string[] {
  const hasRunCode = coreSteps.some((s) => /run code/i.test(s));
  const hasChecks = coreSteps.some((s) => /run checks/i.test(s));
  return [
    ...coreSteps,
    ...(hasRunCode ? [] : ['Use Run code when you want to preview or execute your work.']),
    ...(hasChecks ? [] : ['Run checks and ensure every test case passes to earn XP.']),
  ];
}

export function toQuestion(level: number, brief: LevelBrief): LevelQuestion {
  return { level, ...brief };
}

export function briefFromSteps(objective: string, coreSteps: string[], hint: string): LevelBrief {
  return {
    objective,
    instructions: finalizeInstructions(coreSteps),
    hint,
  };
}

/** Build levels 3…30 from a topic list; levels 1–2 use custom briefs in each track file. */
export function scaledBriefs(
  topics: readonly string[],
  buildCore: (level: number, topic: string) => { objective: string; coreSteps: string[]; hint: string },
  customFirst?: Record<number, LevelBrief>,
): LevelQuestion[] {
  if (topics.length !== 30) {
    throw new Error(`Track must define exactly 30 topics, got ${topics.length}`);
  }
  return topics.map((topic, index) => {
    const level = index + 1;
    if (customFirst?.[level]) {
      const b = customFirst[level];
      return toQuestion(level, {
        objective: b.objective,
        instructions: b.instructions,
        hint: b.hint,
      });
    }
    const { objective, coreSteps, hint } = buildCore(level, topic);
    return toQuestion(level, briefFromSteps(objective, coreSteps, hint));
  });
}