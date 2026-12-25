export type TrackId =
  | 'html'
  | 'css'
  | 'javascript'
  | 'react'
  | 'java'
  | 'jdbc'
  | 'spring'
  | 'spring-boot'
  | 'spring-ai';

export type PreviewKind = 'web' | 'console' | 'sql' | 'http';

export type ArenaRoute = 'overview' | 'code';

export interface CodeCheck {
  id: string;
  label: string;
  test: (source: string) => boolean;
}

export interface CodeLevel {
  id: string;
  track: TrackId;
  order: number;
  tier: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  objective: string;
  instructions: string[];
  hint: string;
  starter: string;
  filename: string;
  xp: number;
  preview: PreviewKind;
  companionHtml?: string;
  companionCss?: string;
  checks: CodeCheck[];
}

export interface TrackMeta {
  id: TrackId;
  order: number;
  name: string;
  shortName: string;
  tagline: string;
  preview: PreviewKind;
  levelCount: number;
}