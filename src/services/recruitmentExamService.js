import {
  ASSESSMENT_REGISTER_FALLBACK,
  ASSESSMENT_SUBMIT_FALLBACK,
  sanitizeAssessmentError,
} from '../recruitment/assessmentUserMessages';

const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const MAX_ATTEMPTS = 3;

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function messageFromResponse(data, response, kind) {
  const fallback = kind === 'submit' ? ASSESSMENT_SUBMIT_FALLBACK : ASSESSMENT_REGISTER_FALLBACK;
  const serverMessage = typeof data?.error === 'string' ? data.error.trim() : '';

  if (response.status === 409 || response.status === 403) {
    return sanitizeAssessmentError(serverMessage || fallback, fallback);
  }

  if (response.status === 400 && serverMessage) {
    return sanitizeAssessmentError(serverMessage, fallback);
  }

  if (response.status === 404) {
    return import.meta.env.DEV
      ? 'Registration API is not running or is outdated. Stop the dev server (Ctrl+C) and run npm run dev again.'
      : ASSESSMENT_REGISTER_FALLBACK;
  }

  return sanitizeAssessmentError(serverMessage || fallback, fallback);
}

async function postJsonWithRetry(path, body, kind) {
  const fallback = kind === 'submit' ? ASSESSMENT_SUBMIT_FALLBACK : ASSESSMENT_REGISTER_FALLBACK;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let response;
    try {
      response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      if (attempt >= MAX_ATTEMPTS) {
        throw new Error(fallback);
      }
      await wait(800 * attempt);
      continue;
    }

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      return data;
    }

    if (RETRYABLE_STATUS.has(response.status) && attempt < MAX_ATTEMPTS) {
      await wait(800 * attempt);
      continue;
    }

    throw new Error(messageFromResponse(data, response, kind));
  }

  throw new Error(fallback);
}

export async function checkRecruitmentRegistration({ email, mobile }) {
  return postJsonWithRetry('/api/recruitment-register-check', { email, mobile }, 'register');
}

/** Saves candidate details + PAN to Firestore before the exam (returns registrationId). */
export async function saveRecruitmentRegistration(payload) {
  return postJsonWithRetry('/api/recruitment-register', payload, 'register');
}

export async function submitRecruitmentExam(payload) {
  return postJsonWithRetry('/api/recruitment-exam', payload, 'submit');
}