import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** React track — 30 level questions (arena mini-React: return { title, subtitle }). */
const TOPICS: readonly string[] = [
  'First component object return',
  'Props via title and subtitle fields',
  'PascalCase component names',
  'Multiple card components',
  'Reusable list item shape',
  'Conditional subtitle text',
  'Numeric title formatting',
  'Nested object fields',
  'Default-like subtitle values',
  'Component per level naming',
  'State-shaped return objects',
  'Event labels in subtitle',
  'User profile card data',
  'Course tile metadata',
  'Badge text in title',
  'Pricing snippet in subtitle',
  'Status chips as strings',
  'Icon labels as text',
  'Interview question cards',
  'Track progress summaries',
  'Empty state messages',
  'Loading placeholder copy',
  'Error message objects',
  'Success toast content',
  'Form field labels',
  'Multi-line subtitle hints',
  'Accessibility labels in text',
  'Compose two components',
  'Review return shape',
  'Capstone dashboard card',
];

const LEVEL_1 = briefFromSteps(
  'Create your first preview component object.',
  [
    'Define a PascalCase function (e.g. ArenaCard1).',
    'Return an object with title and subtitle keys.',
    'Run code to render the card in the mini React preview.',
  ],
  'This track does not use JSX — return plain objects with title and subtitle.',
);

export const REACT_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit App.jsx (function component in the editor).',
      `Focus: ${topic}.`,
      'Use PascalCase function name, return { title, subtitle }.',
      'Run code to see the rendered card preview.',
    ],
    hint: 'Checks look for function Name, return {, and title: field.',
  }),
  { 1: LEVEL_1 },
);