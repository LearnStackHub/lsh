import { RESUME_STORAGE_KEY } from './resumeDefaults';
import { resumePlainText } from './resumeInsights';

export const CHECK_TEXT_KEY = 'lsh-resume-check-text-v1';
export const CHECK_JD_KEY = 'lsh-resume-check-jd-v1';

export function loadStored(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

export function loadBuilderDraft() {
  try {
    const raw = localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function loadBuilderDraftText() {
  const draft = loadBuilderDraft();
  return draft ? resumePlainText(draft) : '';
}
