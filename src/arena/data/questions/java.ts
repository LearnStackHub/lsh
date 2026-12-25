import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** Java track — 30 level questions. */
const TOPICS: readonly string[] = [
  'Hello world with println',
  'Variables and concatenation',
  'int arithmetic and output',
  'if / else branching',
  'for loop counting',
  'while loop iteration',
  'Arrays and indexing',
  'Enhanced for loop',
  'Methods with parameters',
  'Return values from methods',
  'String length and charAt',
  'Compare strings with equals',
  'switch on integers',
  'Scanner-ready stdin (optional)',
  'Nested loops pattern',
  'Boolean logic',
  'Ternary operator',
  'Method overloading idea',
  'Simple POJO fields',
  'toString-style formatting',
  'Array min / max scan',
  'Count occurrences',
  'FizzBuzz-style branch',
  'Prime check skeleton',
  'Palindrome check chars',
  'Matrix row sum',
  'Bubble sort step',
  'Binary search concept',
  'Review OOP print patterns',
  'Capstone console program',
];

const LEVEL_1 = briefFromSteps(
  'Run your first Java program and print to the console.',
  [
    'Keep public class Main and public static void main in Main.java.',
    'Use System.out.println with text that includes L1.',
    'Click Run code to compile and run Java; read the output panel for errors.',
  ],
  'Keep class name Main unless you also update the public class line.',
);

export const JAVA_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit Main.java; keep class Main and a main method.',
      `Practice: ${topic}.`,
      `Print with System.out.println and include L${level} in output or code.`,
      'Click Run code and check the output panel if something fails.',
    ],
    hint: 'Fix brace matching first; compile errors appear in the output panel.',
  }),
  { 1: LEVEL_1 },
);