import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** CSS track — 30 level questions. Checks: ../levels.ts (cssChecks). */
const TOPICS: readonly string[] = [
  'Card layout: padding and border-radius',
  'Color and background on .card',
  'Typography: font-size and line-height',
  'Margin and spacing between children',
  'Flexbox: align items in a row',
  'Flexbox: column direction',
  'justify-content for horizontal alignment',
  'gap between flex items',
  'Grid: two-column layout',
  'Grid template areas',
  'Hover styles on buttons',
  'Focus outline for accessibility',
  'Border and box-shadow',
  'Width, max-width, and centering',
  'Padding shorthand',
  'CSS variables for colors',
  'Class vs id selectors',
  'Descendant selectors',
  'Pseudo-classes :first-child',
  'Transitions on hover',
  'Responsive font with clamp',
  'Media query: mobile padding',
  'Object-fit for images',
  'Position relative for badges',
  'Z-index stacking',
  'Overflow hidden for cards',
  'List-style and nav links',
  'Button reset styles',
  'Dark-friendly color contrast',
  'Capstone card component styles',
];

const LEVEL_1 = briefFromSteps(
  'Style a card layout with basic CSS rules.',
  [
    'Edit styles.css — start from the .card rule in the starter.',
    'Adjust padding, border-radius, and colors until the preview looks clean.',
    'Add a comment /* level-1 */ so the level marker check passes.',
  ],
  'The preview pane injects your CSS into sample HTML automatically.',
);

export const CSS_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit styles.css in the editor.',
      `Focus on: ${topic}.`,
      `Include level-${level} in a comment or selector name for the tests.`,
      'Use Run code to refresh the live preview.',
    ],
    hint: 'Every exercise needs a valid rule block { property: value; }.',
  }),
  { 1: LEVEL_1 },
);