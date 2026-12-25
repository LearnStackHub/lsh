import {
  preloadJavaRuntime,
  runJavaInBrowser,
} from '../arena/services/java-browser-run';

export interface JavaRunResult {
  success: boolean;
  output: string;
  error: string;
}

export { preloadJavaRuntime };

/** Java runs entirely in the browser (no server round-trip). */
export async function runJavaFree(
  source: string,
  _input = '',
  signal?: AbortSignal,
): Promise<JavaRunResult> {
  const browser = await runJavaInBrowser(source, signal);
  if (signal?.aborted) {
    return { success: false, output: '', error: 'Run cancelled.' };
  }
  return {
    success: browser.success,
    output: browser.output,
    error: browser.error,
  };
}