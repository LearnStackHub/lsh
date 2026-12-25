import { briefFromSteps, scaledBriefs } from './helpers';
import type { LevelQuestion } from './types';

/** Spring AI track — 30 level questions. */
const TOPICS: readonly string[] = [
  'ChatClient field and ping route',
  'UserMessage in a prompt',
  'System prompt string comment',
  'Prompt template with variables',
  'ChatModel bean comment',
  'RestController /api/ai/chat',
  'Streaming response comment',
  'OpenAI API key property comment',
  'Model name property',
  'Temperature setting comment',
  'Token limit comment',
  'RAG document retriever note',
  'Vector store comment',
  'Embedding model comment',
  'Function calling tool note',
  'Structured JSON output note',
  'Error handling for AI calls',
  'Retry backoff comment',
  'Rate limit guard comment',
  'PII redaction comment',
  'Conversation memory comment',
  'Multi-turn messages list',
  'Prompt engineering checklist',
  'Evaluation metric comment',
  'Guardrails system prompt',
  'Fallback model comment',
  'Observability span comment',
  'Cost tracking comment',
  'Review ChatClient wiring',
  'Capstone AI endpoint',
];

const LEVEL_1 = briefFromSteps(
  'Sketch a Spring AI chat endpoint.',
  [
    'Reference ChatClient (comment or field) in the class.',
    'Keep @RestController and a GET or POST mapping.',
    'Include spring-ai-1 in a comment.',
  ],
  'Production apps inject ChatClient; here we verify types and mappings exist.',
);

export const SPRING_AI_QUESTIONS: LevelQuestion[] = scaledBriefs(
  TOPICS,
  (level, topic) => ({
    objective: `Level ${level}: ${topic}.`,
    coreSteps: [
      'Edit the Spring AI Java snippet.',
      `Practice: ${topic}.`,
      'Mention ChatClient, Prompt, or UserMessage where relevant.',
      `Add spring-ai-${level} in a comment.`,
    ],
    hint: 'Pair AI types with @Bean or @RestController routes.',
  }),
  { 1: LEVEL_1 },
);