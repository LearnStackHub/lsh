import { runJavaInBrowser } from '../arena/services/java-browser-run';
import { executeWithPiston } from './codeExecutor';

export interface JavaRunResult {
  success: boolean;
  output: string;
  error: string;
}

/**
 * Free Java execution only: browser runtime first, then optional public CE API (no paid keys).
 */
export async function runJavaFree(
  source: string,
  input = '',
  signal?: AbortSignal,
): Promise<JavaRunResult> {
  const browser = await runJavaInBrowser(source, signal);
  if (signal?.aborted) {
    return { success: false, output: '', error: 'Run cancelled.' };
  }
  if (browser.success) {
    return { success: true, output: browser.output, error: browser.error };
  }
  if (browser.failureKind === 'compile' || browser.failureKind === 'runtime') {
    return { success: false, output: browser.output, error: browser.error };
  }

  const remote = await executeWithPiston(source, 'java', input, signal);
  if (signal?.aborted) {
    return { success: false, output: '', error: 'Run cancelled.' };
  }
  if (remote.success) {
    return { success: true, output: remote.output, error: remote.error };
  }

  const err =
    remote.error ||
    browser.error ||
    'Java could not run right now. Try again in a few minutes.';
  return { success: false, output: browser.output || remote.output, error: err };
}