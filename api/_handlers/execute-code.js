const MAX_CODE_CHARS = 20000;
const MAX_STDIN_CHARS = 8000;

const LANGUAGE_IDS = {
  java: 62,
  javascript: 63,
  python: 71,
};

const JUDGE0_CE_DEFAULT =
  'https://ce.judge0.com/submissions?base64_encoded=false&wait=true';
const JUDGE0_RAPIDAPI_URL =
  'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&wait=true';

function parseBody(req) {
  const raw = req.body;
  if (raw == null) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw || '{}');
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object') return raw;
  return {};
}

function safeJson(text) {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

function buildSubmissionPayload(code, languageId, stdin) {
  return {
    source_code: code,
    language_id: languageId,
    stdin,
  };
}

function normalizeJudge0Response(data) {
  const compileErr = (data?.compile_output || '').trim();
  const runtimeErr = (data?.stderr || '').trim();
  const messageErr = (data?.message || '').trim();
  const statusDesc = (data?.status?.description || '').trim();
  const stdout = data?.stdout || '';
  const errorText = [compileErr, runtimeErr, messageErr].filter(Boolean).join('\n');
  const success = data?.status?.id === 3;

  return {
    success,
    output: stdout,
    error: errorText || (!success && statusDesc ? statusDesc : ''),
    executionTime: Number(data?.time) || 0,
  };
}

async function postJudge0(url, headers, payload) {
  const upstream = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const text = await upstream.text();
  const data = safeJson(text);
  return { ok: upstream.ok, status: upstream.status, data, raw: text };
}

async function runWithProviders(payload) {
  const ceUrl = process.env.JUDGE0_CE_URL || JUDGE0_CE_DEFAULT;
  const attempts = [
    () =>
      postJudge0(ceUrl, { 'Content-Type': 'application/json' }, payload),
  ];

  const rapidKey = process.env.JUDGE0_RAPIDAPI_KEY?.trim();
  if (rapidKey) {
    attempts.push(() =>
      postJudge0(
        process.env.JUDGE0_RAPIDAPI_URL || JUDGE0_RAPIDAPI_URL,
        {
          'Content-Type': 'application/json',
          'X-RapidAPI-Key': rapidKey,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
        },
        payload,
      ),
    );
  }

  let lastFailure = null;
  for (const attempt of attempts) {
    try {
      const result = await attempt();
      if (result.ok && result.data) {
        return { kind: 'ok', body: normalizeJudge0Response(result.data) };
      }
      lastFailure =
        result.data?.error ||
        result.data?.message ||
        (result.ok ? 'Invalid execution response' : `Upstream HTTP ${result.status}`);
    } catch (err) {
      lastFailure = err instanceof Error ? err.message : 'Network error';
    }
  }

  return { kind: 'error', message: lastFailure || 'Execution unavailable' };
}

export const config = {
  maxDuration: 30,
};

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = parseBody(req);
  if (body === null) {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  const language = String(body.language || '').trim().toLowerCase();
  const code = String(body.code || '');
  const stdin = String(body.input || '');

  if (!language || !LANGUAGE_IDS[language]) {
    res.status(400).json({ error: 'Unsupported language' });
    return;
  }
  if (!code.trim()) {
    res.status(400).json({ error: 'Code is required' });
    return;
  }
  if (code.length > MAX_CODE_CHARS) {
    res.status(413).json({ error: 'Code is too large' });
    return;
  }
  if (stdin.length > MAX_STDIN_CHARS) {
    res.status(413).json({ error: 'Input is too large' });
    return;
  }

  const payload = buildSubmissionPayload(code, LANGUAGE_IDS[language], stdin);
  const outcome = await runWithProviders(payload);

  if (outcome.kind === 'ok') {
    res.status(200).json(outcome.body);
    return;
  }

  res.status(503).json({
    success: false,
    output: '',
    error: '',
    message: 'Code execution is temporarily unavailable. Please try again in a few minutes.',
  });
}