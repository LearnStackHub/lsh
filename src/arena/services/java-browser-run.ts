export interface JavaBrowserRunResult {
  success: boolean;
  output: string;
  error: string;
  usedBrowser: boolean;
  /** infra = runtime failed to load; compile/runtime = your code */
  failureKind?: 'infra' | 'compile' | 'runtime';
}

const CHEERPJ_LOADER = 'https://cjrtnc.leaningtech.com/5.1/loader.js';
const CHEERPJ_JAVA_VERSION = 17;

let cheerpjReady: Promise<void> | null = null;

type CheerpjGlobal = {
  cheerpjInit: (opts?: { version?: number }) => Promise<void>;
  cheerpOSAddStringFile: (path: string, data: string) => void;
  cheerpjRunMain: (className: string, classPath: string, ...args: string[]) => Promise<number>;
};

function cheerpj(): CheerpjGlobal {
  return globalThis as unknown as CheerpjGlobal;
}

function loadCheerpjScript(): Promise<void> {
  if (cheerpj().cheerpjInit) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${CHEERPJ_LOADER}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Could not load the Java runtime.')));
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

async function ensureCheerpj(): Promise<void> {
  if (!cheerpjReady) {
    cheerpjReady = loadCheerpjScript().then(async () => {
      await cheerpj().cheerpjInit({ version: CHEERPJ_JAVA_VERSION });
    });
  }
  await cheerpjReady;
}

function deriveMainClass(source: string, defaultFile = 'Main.java'): string {
  const pkg = source.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1];
  const classMatch =
    source.match(/public\s+class\s+(\w+)/) || source.match(/class\s+(\w+)/);
  const simple = classMatch?.[1] ?? defaultFile.replace(/\.java$/i, '');
  return pkg ? `${pkg}.${simple}` : simple;
}

/** CheerpJ prints System.out into #console when present. */
function attachConsoleCapture(): { read: () => string; detach: () => void } {
  const el = document.createElement('pre');
  el.id = 'console';
  el.setAttribute('data-cheerpj-capture', 'true');
  el.style.cssText =
    'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
  document.body.appendChild(el);
  return {
    read: () => el.textContent?.trim() ?? '',
    detach: () => {
      if (el.parentNode) el.parentNode.removeChild(el);
    },
  };
}

/** Compile and run Java in the browser. */
export async function runJavaInBrowser(source: string): Promise<JavaBrowserRunResult> {
  const trimmed = source.trim();
  if (!trimmed) {
    return { success: false, output: '', error: 'No Java code to run.', usedBrowser: true };
  }

  const capture = attachConsoleCapture();
  try {
    await ensureCheerpj();
    const mainClass = deriveMainClass(trimmed);
    const simpleName = mainClass.split('.').pop() ?? 'Main';
    const sourcePath = `/str/${simpleName}.java`;

    cheerpj().cheerpOSAddStringFile(sourcePath, trimmed);

    const compileRc = await cheerpj().cheerpjRunMain(
      'com.sun.tools.javac.Main',
      '',
      '-d',
      '/files/out',
      sourcePath,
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

    capture.detach();
    const runCapture = attachConsoleCapture();
    const runRc = await cheerpj().cheerpjRunMain(mainClass, '/files/out');
    const out = runCapture.read();
    runCapture.detach();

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
    return {
      success: false,
      output: '',
      error: err instanceof Error ? err.message : 'Java runtime failed to start.',
      usedBrowser: true,
      failureKind: 'infra',
    };
  } finally {
    capture.detach();
    document.querySelectorAll('[data-cheerpj-capture="true"]').forEach((n) => n.remove());
  }
}