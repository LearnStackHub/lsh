import { executeWithPiston } from '../../services/codeExecutor';
import type { CodeLevel, TrackId } from '../types';
import { buildPreviewDocument } from './code-preview';
import { simulateSpring, simulateSpringAi, simulateSpringBoot } from './console-preview';
import { runJavaInBrowser } from './java-browser-run';

export interface ArenaRunResult {
  success: boolean;
  lines: string[];
  note: string;
  webSrcDoc?: string;
}

function formatJavaRun(output: string, error: string, success: boolean, note: string): ArenaRunResult {
  const lines: string[] = [];
  const out = output.trim();
  const err = error.trim();
  if (out) lines.push(out);
  if (err) lines.push('', err.startsWith('[') ? err : `[error] ${err}`);
  if (!lines.length) lines.push('Program finished with no output.');
  return {
    success,
    lines,
    note: success ? note : 'Fix compile/runtime errors and run again.',
  };
}

async function runJavaForArena(
  source: string,
  stdin: string,
  signal?: AbortSignal,
): Promise<ArenaRunResult> {
  const browser = await runJavaInBrowser(source, signal);
  if (signal?.aborted) {
    return { success: false, lines: ['Run cancelled.'], note: '' };
  }
  if (browser.success) {
    return formatJavaRun(
      browser.output,
      browser.error,
      true,
      'Runs in your browser. The first run may take a little longer while the runtime loads.',
    );
  }

  if (browser.failureKind === 'compile' || browser.failureKind === 'runtime') {
    return formatJavaRun(browser.output, browser.error, false, '');
  }

  const remote = await executeWithPiston(source, 'java', stdin, signal);
  if (signal?.aborted) {
    return { success: false, lines: ['Run cancelled.'], note: '' };
  }
  if (remote.success) {
    return formatJavaRun(remote.output, remote.error, true, 'Run completed.');
  }
  const fallbackError = remote.error || 'Could not run your code. Check your connection and try again.';
  const lines = browser.error
    ? [browser.error, '', fallbackError]
    : [fallbackError];
  return {
    success: false,
    lines,
    note: 'Fix compile/runtime errors and run again.',
  };
}

/** Pull runnable SQL out of JDBC-style Java snippets or raw scripts. */
export function extractSqlForSandbox(source: string): string {
  const sqlLines = source
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^(SELECT|INSERT|CREATE|UPDATE|DELETE|WITH|DROP)/i.test(line));
  if (sqlLines.length) return sqlLines.join('\n');

  const quoted =
    source.match(/"(SELECT[\s\S]*?)"/i) ||
    source.match(/'(SELECT[\s\S]*?)'/i) ||
    source.match(/prepareStatement\s*\(\s*"([^"]+)"/i);
  if (quoted) return quoted[1].replace(/\\n/g, '\n');

  return source
    .split('\n')
    .filter((line) => !/^\s*(--|\/\/)/.test(line))
    .join('\n')
    .trim();
}

/** Live runners for code tracks (web preview, Java, SQL, Spring-style previews). */
export async function runArenaLive(
  level: CodeLevel,
  track: TrackId,
  source: string,
  stdin = '',
  signal?: AbortSignal,
): Promise<ArenaRunResult> {
  const trimmed = source.trim();
  if (!trimmed) {
    return { success: false, lines: ['Nothing to run — add some code first.'], note: '' };
  }

  if (level.preview === 'web') {
    return {
      success: true,
      lines: ['Preview refreshed.'],
      note: 'Live preview in your browser.',
      webSrcDoc: buildPreviewDocument(level, trimmed),
    };
  }

  if (level.preview === 'console' && track === 'java') {
    return runJavaForArena(trimmed, stdin, signal);
  }

  if (level.preview === 'sql' || track === 'jdbc') {
    try {
      const alasql = (await import('alasql')).default;
      const sql = extractSqlForSandbox(trimmed);
      const value = alasql(sql);
      const formatted = Array.isArray(value) ? JSON.stringify(value, null, 2) : String(value ?? 'Query executed.');
      return {
        success: true,
        lines: formatted.split('\n'),
        note: 'SQL ran in the live sandbox.',
      };
    } catch (err) {
      return {
        success: false,
        lines: [err instanceof Error ? err.message : 'SQL execution failed'],
        note: 'Use CREATE/SELECT statements or a quoted SELECT inside JDBC code.',
      };
    }
  }

  if (level.preview === 'http') {
    const preview =
      track === 'spring-boot'
        ? simulateSpringBoot(trimmed)
        : track === 'spring-ai'
          ? simulateSpringAi(trimmed)
          : simulateSpring(trimmed);
    return {
      success: preview.status === 'ok',
      lines: preview.lines,
      note: `${preview.note} Full Spring Boot apps need a project on your machine; use the Java track for real JVM runs.`,
    };
  }

  return { success: false, lines: ['No runner configured for this level.'], note: '' };
}

/** Whether this level uses optional stdin input in the UI. */
export function usesRemoteRunner(_level: CodeLevel, _track: TrackId): boolean {
  return false;
}

export function usesBrowserJava(level: CodeLevel, track: TrackId): boolean {
  return level.preview === 'console' && track === 'java';
}

export function usesSqlSandbox(level: CodeLevel, track: TrackId): boolean {
  return level.preview === 'sql' || track === 'jdbc';
}