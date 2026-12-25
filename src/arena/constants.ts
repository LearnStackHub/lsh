import type { TrackId } from './types';

export const ARENA_STORAGE = {
  codeCompleted: 'lsh_arena_code_done_v1',
} as const;

export const TRACK_ORDER: TrackId[] = [
  'html',
  'css',
  'javascript',
  'react',
  'java',
  'jdbc',
  'spring',
  'spring-boot',
  'spring-ai',
];

export const LEVELS_PER_TRACK = 30;

export const BRAND = {
  product: 'LearnStackHub Code Tracks',
  sharePrefix: 'LearnStackHub',
} as const;