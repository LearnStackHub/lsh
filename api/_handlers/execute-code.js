const MAX_CODE_CHARS = 20000;
const MAX_STDIN_CHARS = 8000;

const LANGUAGE_IDS = {
  java: 62,
  javascript: 63,
  python: 71,
};

/** Free public Judge0 CE (no API key). Override with JUDGE0_CE_URL for self-hosted instances. */
const JUDGE0_CE_DEFAULT =
  'https://ce.judge0.com/submissions?base64_encoded=false&wait=true';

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
  if (language === 'java') {
    res.status(400).json({
      success: false,
      output: '',
      error: '',
      message: 'Java runs in your browser on LearnStackHub. Use Code tracks or Practice Lab.',
    });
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

  const ceUrl = process.env.JUDGE0_CE_URL || JUDGE0_CE_DEFAULT;
  const payload = {
    source_code: code,
    language_id: LANGUAGE_IDS[language],
    stdin,
  };

  try {
    const upstream = await fetch(ceUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const text = await upstream.text();
    const data = safeJson(text);

    if (upstream.ok && data) {
      res.status(200).json(normalizeJudge0Response(data));
      return;
    }

    res.status(503).json({
      success: false,
      output: '',
      error: '',
      message: 'Code execution is temporarily unavailable. Please try again in a few minutes.',
    });
  } catch {
    res.status(503).json({
      success: false,
      output: '',
      error: '',
      message: 'Code execution is temporarily unavailable. Please try again in a few minutes.',
    });
  }
}