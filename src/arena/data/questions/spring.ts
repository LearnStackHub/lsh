import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** Spring REST track — 30 level questions (annotation preview + checks). */
const TOPICS: readonly string[] = [
  'First @RestController health route',
  'GET mapping for a resource',
  'POST mapping for create',
  'Path variable in mapping',
  'RequestParam query binding',
  'Response body as String',
  'DTO class mention in comment',
  'Service layer injection comment',
  '404-style message string',
  'Validation annotation note',
  'List return as JSON idea',
  'CORS comment for front-end',
  'Exception handler note',
  'HTTP status in comment',
  'Versioned /api/v1 path',
  'Nested resource paths',
  'Pagination query params',
  'Sort query param',
  'Filter query param',
  'Header Accept comment',
  'Content-Type JSON comment',
  'Idempotent PUT note',
  'PATCH partial update note',
  'DELETE mapping',
  'HATEOAS link comment',
  'OpenAPI tag comment',
  'Secured route comment',
  'Rate limit comment',
  'Review controller layout',
  'Capstone REST controller',
];

const LEVEL_1 = briefFromSteps(
  'Expose a simple REST health endpoint.',
  [
    'Keep @RestController on the class.',
    'Add @GetMapping for /api/health (or similar).',
    'Include spring-1 in a comment.',
  ],
  'Run code shows HTTP preview — full Spring needs a Boot project on your machine.',
);

export const SPRING_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit the Java controller snippet.',
      `Practice: ${topic}.`,
      'Use @RestController and @GetMapping or @PostMapping.',
      `Mark with spring-${level} in a comment.`,
    ],
    hint: 'Every mapping needs a method body underneath.',
  }),
  { 1: LEVEL_1 },
);