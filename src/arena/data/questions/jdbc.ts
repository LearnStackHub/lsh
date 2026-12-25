import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** JDBC & SQL track — 30 level questions. */
const TOPICS: readonly string[] = [
  'CREATE TABLE and SELECT basics',
  'INSERT rows safely',
  'WHERE filters',
  'ORDER BY sorting',
  'LIMIT result size',
  'JOIN two tables',
  'LEFT JOIN null handling',
  'Aggregate COUNT(*)',
  'GROUP BY with HAVING',
  'IN clause filters',
  'LIKE pattern search',
  'UPDATE with WHERE',
  'DELETE with WHERE',
  'Primary key idea in DDL',
  'Foreign key comment in SQL',
  'PreparedStatement placeholder',
  'setString on parameters',
  'setInt on parameters',
  'Avoid string concat in SQL',
  'Batch insert pattern text',
  'Transaction commit comment',
  'Index suggestion comment',
  'Unique constraint in DDL',
  'Subquery in FROM',
  'EXISTS-style filter',
  'CASE expression in SELECT',
  'COALESCE for defaults',
  'Union two SELECTs',
  'Review JDBC + SQL together',
  'Capstone safe query',
];

const LEVEL_1 = briefFromSteps(
  'Run SQL and use parameterized JDBC-style code.',
  [
    'Keep CREATE TABLE, INSERT, and SELECT in the starter.',
    'Use PreparedStatement and setBoolean/setString — not "+" SQL concat.',
    'Include jdbc-1 in a comment for the level marker.',
  ],
  'Run code executes SQL lines; JDBC Java lines are checked as patterns.',
);

export const JDBC_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit query.sql / JDBC snippet in the editor.',
      `Focus: ${topic}.`,
      'Keep SELECT and PreparedStatement (or setString/setInt) in your answer.',
      `Add jdbc-${level} in a comment.`,
    ],
    hint: 'Use CREATE/SELECT in the sandbox; keep parameterized JDBC style in Java lines.',
  }),
  { 1: LEVEL_1 },
);