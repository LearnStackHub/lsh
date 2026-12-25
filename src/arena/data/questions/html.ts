import { briefFromSteps, scaledBriefs, toQuestion } from './helpers';
import type { LevelQuestion } from './types';

/**
 * HTML track — 30 level questions.
 * Edit topics or override levels 1–2 below; checks live in ../levels.ts (htmlChecks).
 */
const TOPICS: readonly string[] = [
  'Basic elements: h1, paragraph, and button',
  'Heading hierarchy: h1, h2, and h3',
  'Semantic article and section structure',
  'Lists: unordered and ordered',
  'Links and anchor text',
  'Images with alt text',
  'Forms: labels and inputs',
  'Tables for tabular data',
  'Button types and accessibility',
  'Strong and emphasis tags',
  'Navigation landmarks',
  'Footer and header regions',
  'Figure and caption',
  'Blockquote for citations',
  'Code and preformatted text',
  'Metadata: title and lang ideas',
  'ARIA-friendly labels',
  'Fieldset and legend in forms',
  'Select and option elements',
  'Textarea for long input',
  'Progress and meter elements',
  'Details and summary disclosure',
  'Time and semantic dates',
  'Data attributes on elements',
  'Responsive image basics',
  'Accessible link text patterns',
  'Card layout composition',
  'Multi-section landing block',
  'Review page structure',
  'Capstone semantic page',
];

const LEVEL_1 = briefFromSteps(
  'Practice basic HTML elements and semantic markup.',
  [
    'Read the exercise requirements carefully.',
    'Edit the provided starter HTML code in the editor.',
    'Add an <h1> heading, a <p> paragraph, and a Play Now button.',
    'Keep all elements inside the existing .card container.',
    'Run the checks and ensure all test cases pass to earn XP.',
  ],
  'Use appropriate semantic HTML elements and maintain the existing container structure.',
);

const LEVEL_2 = briefFromSteps(
  'Use heading levels (h1, h2, h3) in the right order.',
  [
    'The starter already includes an <h1> — do not remove it.',
    'Add an <h2> and an <h3> inside the .card container.',
    'Write short, meaningful heading text for each level.',
  ],
  'Only one <h1> per card; subtopics use <h2> and <h3> below it.',
);

export const HTML_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Open index.html and work only inside the .card container unless told otherwise.',
      `Practice: ${topic}.`,
      `Include visible text with "level ${level}" or "exercise ${level}" so automated checks pass.`,
      'Use Run code to preview markup in the browser.',
    ],
    hint: 'Prefer semantic tags over extra <div> wrappers; keep markup valid and nested correctly.',
  }),
  { 1: LEVEL_1, 2: LEVEL_2 },
);

// Explicit export for quick lookup: HTML_QUESTIONS[n-1] === level n
export function htmlQuestion(level: number): LevelQuestion {
  return HTML_QUESTIONS[level - 1] ?? toQuestion(level, LEVEL_1);
}