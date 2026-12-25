export interface JavaBrowserRunResult {
  success: boolean;
  output: string;
  error: string;
  usedBrowser: boolean;
  failureKind?: 'infra' | 'compile' | 'runtime';
}

const CHEERPJ_LOADER = 'https://cjrtnc.leaningtech.com/5.1/loader.js';
const COMPILE_CLASSPATH = '/app/tools.jar:/files/';

const INIT_TIMEOUT_MS = 120_000;
const COMPILE_TIMEOUT_MS = 120_000;
const RUN_TIMEOUT_MS = 45_000;

let cheerpjReady: Promise<void> | null = null;
let displayReady = false;

type CheerpjGlobal = {
  cheerpjInit: (opts?: { status?: string }) => Promise<void>;
  cheerpOSAddStringFile: (path: string, data: string) => void;
  cheerpjAddStringFile?: (path: string, data: string | Uint8Array) => void;
  cheerpjCreateDisplay?: (w: number, h: number, el: HTMLElement | null) => void;
  cheerpjRunMain: (className: string, classPath: string, ...args: string[]) => Promise<number>;
};

function cheerpj(): CheerpjGlobal {
  return globalThis as unknown as CheerpjGlobal;
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Run cancelled', 'AbortError');
  }
}

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
  signal?: AbortSignal,
): Promise<T> {
  throwIfAborted(signal);
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Run cancelled', 'AbortError'));
    };
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (err) => {
        window.clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });
}

function resetCheerpjLoader() {
  cheerpjReady = null;
  displayReady = false;
}

function loadCheerpjScript(): Promise<void> {
  if (cheerpj().cheerpjInit) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${CHEERPJ_LOADER}"]`);
    if (existing) {
      if (cheerpj().cheerpjInit) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Could not load the Java runtime.')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = CHEERPJ_LOADER;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load the Java runtime.'));
    document.head.appendChild(script);
  });
}

function ensureDisplayHost() {
  if (displayReady) return;
  let host = document.getElementById('cheerpj-display-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'cheerpj-display-host';
    host.style.cssText =
      'position:fixed;left:-9999px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    document.body.appendChild(host);
  }
  cheerpj().cheerpjCreateDisplay?.(-1, -1, host);
  displayReady = true;
}

function writeSourceFile(path: string, source: string) {
  const bytes = new TextEncoder().encode(source);
  if (cheerpj().cheerpjAddStringFile) {
    cheerpj().cheerpjAddStringFile!(path, bytes);
  } else {
    cheerpj().cheerpOSAddStringFile(path, source);
  }
}

/** Warm the runtime when the user opens a Java editor (reduces first Run wait). */
export function preloadJavaRuntime(): void {
  if (typeof window === 'undefined') return;
  void ensureCheerpj().catch(() => {
    resetCheerpjLoader();
  });
}

async function ensureCheerpj(signal?: AbortSignal): Promise<void> {
  throwIfAborted(signal);
  if (!cheerpjReady) {
    cheerpjReady = withTimeout(
      loadCheerpjScript().then(async () => {
        await cheerpj().cheerpjInit({ status: 'none' });
        ensureDisplayHost();
      }),
      INIT_TIMEOUT_MS,
      'Java runtime took too long to load. Check your connection and try again.',
      signal,
    ).catch((err) => {
      resetCheerpjLoader();
      throw err;
    });
  }
  await withTimeout(
    cheerpjReady,
    INIT_TIMEOUT_MS,
    'Java runtime took too long to load. Check your connection and try again.',
    signal,
  );
}

function deriveMainClass(source: string, defaultFile = 'Main.java'): string {
  const pkg = source.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1];
  const classMatch =
    source.match(/public\s+class\s+(\w+)/) || source.match(/class\s+(\w+)/);
  const simple = classMatch?.[1] ?? defaultFile.replace(/\.java$/i, '');
  return pkg ? `${pkg}.${simple}` : simple;
}

function attachConsoleCapture(): { read: () => string; detach: () => void } {
  let el = document.getElementById('console') as HTMLPreElement | null;
  if (!el || el.getAttribute('data-cheerpj-capture') !== 'true') {
    el = document.createElement('pre');
    el.id = 'console';
    el.setAttribute('data-cheerpj-capture', 'true');
    el.style.cssText =
      'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    document.body.appendChild(el);
  }
  el.textContent = '';
  return {
    read: () => el?.textContent?.trim() ?? '',
    detach: () => {
      /* keep #console for CheerpJ; remove capture flag nodes only */
    },
  };
}

function mapRunError(err: unknown): { message: string; failureKind: 'infra' | 'compile' | 'runtime' } {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return { message: 'Run cancelled.', failureKind: 'infra' };
  }
  const message = err instanceof Error ? err.message : 'Java runtime failed to start.';
  return { message, failureKind: 'infra' };
}

/** Compile and run Java in the browser (JavaFiddle-style pipeline + /app/tools.jar). */
export async function runJavaInBrowser(
  source: string,
  signal?: AbortSignal,
): Promise<JavaBrowserRunResult> {
  const trimmed = source.trim();
  if (!trimmed) {
    return { success: false, output: '', error: 'No Java code to run.', usedBrowser: true };
  }

  const capture = attachConsoleCapture();
  try {
    await ensureCheerpj(signal);
    const mainClass = deriveMainClass(trimmed);
    const simpleName = mainClass.split('.').pop() ?? 'Main';
    const sourcePath = `/str/${simpleName}.java`;

    writeSourceFile(sourcePath, trimmed);

    const compileRc = await withTimeout(
      cheerpj().cheerpjRunMain(
        'com.sun.tools.javac.Main',
        COMPILE_CLASSPATH,
        sourcePath,
        '-d',
        '/files/',
        '-Xlint',
      ),
      COMPILE_TIMEOUT_MS,
      'Compilation took too long. Refresh the page and try again.',
      signal,
    );

    const compileLog = capture.read();
    if (compileRc !== 0) {
      return {
        success: false,
        output: '',
        error: compileLog || `Compilation failed (exit ${compileRc}).`,
        usedBrowser: true,
        failureKind: 'compile',
      };
    }

    const runRc = await withTimeout(
      cheerpj().cheerpjRunMain(mainClass, COMPILE_CLASSPATH),
      RUN_TIMEOUT_MS,
      'Program ran too long and was stopped.',
      signal,
    );
    const out = capture.read();

    if (runRc !== 0) {
      return {
        success: false,
        output: out,
        error: out ? '' : `Program exited with code ${runRc}.`,
        usedBrowser: true,
        failureKind: 'runtime',
      };
    }

    return {
      success: true,
      output: out || 'Program finished with no output.',
      error: '',
      usedBrowser: true,
    };
  } catch (err) {
    const mapped = mapRunError(err);
    if (mapped.failureKind === 'infra') {
      resetCheerpjLoader();
    }
    const log = capture.read();
    return {
      success: false,
      output: log,
      error: log && mapped.failureKind === 'infra' ? log : mapped.message,
      usedBrowser: true,
      failureKind: mapped.failureKind,
    };
  } finally {
    document.querySelectorAll('[data-cheerpj-capture="true"]').forEach((n) => {
      if (n.id !== 'console') n.remove();
    });
  }
}