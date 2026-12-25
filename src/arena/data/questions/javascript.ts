import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** JavaScript track — 30 level questions. Checks: ../levels.ts (jsChecks). */
const TOPICS: readonly string[] = [
  'Button click with addEventListener',
  'Functions and named handlers',
  'querySelector and DOM updates',
  'Changing textContent',
  'Toggle classes on click',
  'Reading input values',
  'Simple counters with variables',
  'Arrays and forEach',
  'Object literals for config',
  'Template strings in messages',
  'Event delegation basics',
  'Keyboard Enter handler',
  'Prevent default on forms',
  'setTimeout for delayed UI',
  'JSON.stringify for debug output',
  'Arrow functions in callbacks',
  'Strict equality checks',
  'Switch on button actions',
  'Local state in closures',
  'Simple validation messages',
  'Creating elements with createElement',
  'appendChild to lists',
  'Removing list items',
  'Data attributes read/write',
  'Fetch-ready URL strings',
  'Error try/catch in handlers',
  'Module-style init pattern',
  'Refactor into small functions',
  'Combine DOM + events review',
  'Capstone interactive widget',
];

const LEVEL_1 = briefFromSteps(
  'Wire up a button click with JavaScript and the DOM.',
  [
    'Read script.js and note the #run button in the companion HTML.',
    'Use a function and addEventListener so the button does something.',
    'Include L1 in your code (string or comment) for the level marker check.',
  ],
  'querySelector and addEventListener are enough — call init() at the bottom.',
);

export const JAVASCRIPT_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit script.js; the preview loads it with the starter HTML page.',
      `Practice: ${topic}.`,
      `Include L${level} in your source so checks can verify the level.`,
      'Use Run code to execute JS in the sandboxed preview.',
    ],
    hint: 'Use function declarations or arrows; touch document or addEventListener.',
  }),
  { 1: LEVEL_1 },
);