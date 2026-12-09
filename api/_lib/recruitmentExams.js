import { FieldValue } from 'firebase-admin/firestore';
import { ASSESSMENT_RETAKE_COOLDOWN_MS } from '../../src/recruitment/config.js';

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizeMobile(mobile) {
  return String(mobile || '').replace(/\D/g, '').slice(0, 10);
}

export { normalizeEmail, normalizeMobile };

/** Register pre-check: validates and normalizes email + mobile only (no name, PAN, etc.). */
export function validateRegistrationContact(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body' };
  }

  const email = normalizeEmail(body.email);
  const mobile = normalizeMobile(body.mobile);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid email' };
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { ok: false, error: 'Enter a valid mobile number' };
  }

  return { ok: true, email, mobile };
}

function getSubmissionTimeMs(data) {
  const ts = data?.submittedAt || data?.createdAt;
  if (ts?.toDate) {
    return ts.toDate().getTime();
  }
  if (ts instanceof Date) {
    return ts.getTime();
  }
  return 0;
}

function isEarlyRetakeApproved(data) {
  return data?.retakeAllowed === true;
}

/** Fields only — never load pan photo / answers / proctoring logs for duplicate checks. */
const RETAKE_LOOKUP_SELECT = ['submittedAt', 'createdAt', 'retakeAllowed', 'status'];

function pickLatestContactDoc(docs) {
  if (!docs.length) return null;
  const latest = docs.reduce((best, entry) => {
    if (!best) return entry;
    return getSubmissionTimeMs(entry.data()) > getSubmissionTimeMs(best.data()) ? entry : best;
  }, null);
  return latest ? { id: latest.id, data: latest.data() } : null;
}

function isMissingFirestoreIndex(error) {
  const code = String(error?.code || '');
  return code === '9' || code === 'failed-precondition';
}

async function findLatestByContact(db, field, value) {
  const path = field === 'email' ? 'candidate.email' : 'candidate.mobile';
  const collection = db.collection('recruitmentExams');

  const runLookup = async (query) => {
    const snapshot = await query.select(...RETAKE_LOOKUP_SELECT).get();
    return pickLatestContactDoc(snapshot.docs);
  };

  try {
    const latest = await runLookup(
      collection.where(path, '==', value).orderBy('submittedAt', 'desc').limit(1)
    );
    if (latest) return latest;
    return null;
  } catch (error) {
    if (!isMissingFirestoreIndex(error)) {
      throw error;
    }
  }

  return runLookup(collection.where(path, '==', value).limit(12));
}

async function checkContactRetakeEligibility(db, field, value, label) {
  const latest = await findLatestByContact(db, field, value);
  if (!latest) {
    return null;
  }

  if (isEarlyRetakeApproved(latest.data)) {
    return null;
  }

  if (latest.data.status === 'registered') {
    return null;
  }

  const submittedMs = getSubmissionTimeMs(latest.data);
  if (!submittedMs) {
    return {
      field,
      error: `This ${label} was already used for Assessment L1. Contact careers@learnstackhub.com if you need help.`,
    };
  }

  const eligibleAtMs = submittedMs + ASSESSMENT_RETAKE_COOLDOWN_MS;
  if (Date.now() >= eligibleAtMs) {
    return null;
  }

  return {
    field,
    error: `This ${label} was already used for Assessment L1. You can try again after 3 months from your last attempt, unless LearnStackHub approves an earlier retake.`,
    eligibleAt: new Date(eligibleAtMs).toISOString(),
  };
}

/** Registration / submit: block only when email or mobile matches a recent attempt (3‑month rule + admin retake). */
export async function findRegistrationDuplicate(db, email, mobile) {
  const normalizedEmail = normalizeEmail(email);
  const normalizedMobile = normalizeMobile(mobile);

  const [emailBlock, mobileBlock] = await Promise.all([
    checkContactRetakeEligibility(db, 'email', normalizedEmail, 'email'),
    checkContactRetakeEligibility(db, 'mobile', normalizedMobile, 'mobile number'),
  ]);

  return emailBlock || mobileBlock;
}


export async function setRecruitmentRetakeAllowed(db, submissionId, adminEmail) {
  const id = String(submissionId || '').trim();
  if (!id) {
    throw new Error('Missing submission id');
  }

  const ref = db.collection('recruitmentExams').doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) {
    return { ok: false, error: 'Submission not found' };
  }

  await ref.set(
    {
      retakeAllowed: true,
      retakeAllowedAt: FieldValue.serverTimestamp(),
      retakeAllowedBy: String(adminEmail || '').slice(0, 120),
    },
    { merge: true }
  );

  return { ok: true };
}

function sanitizeProctoringErrors(items, maxItems = 60) {
  if (!Array.isArray(items)) return [];

  return items.slice(0, maxItems).map((item) => {
    const entry = {
      type: String(item?.type || '').slice(0, 40),
      message: String(item?.message || '').slice(0, 240),
      at: String(item?.at || ''),
    };

    if (item?.faceCount != null && Number.isFinite(Number(item.faceCount))) {
      entry.faceCount = Number(item.faceCount);
    }
    if (item?.confidence != null && Number.isFinite(Number(item.confidence))) {
      entry.confidence = Math.round(Number(item.confidence) * 100) / 100;
    }
    if (item?.strike != null && Number.isFinite(Number(item.strike))) {
      entry.strike = Number(item.strike);
    }
    if (item?.warningIssued === true) {
      entry.warningIssued = true;
    }

    return entry;
  }).filter((item) => item.type && item.message);
}

function normalizeWebcamSecurity(webcam) {
  const source = webcam && typeof webcam === 'object' ? webcam : {};

  return {
    checks: Number(source.checks || 0),
    faceVisibleChecks: Number(source.faceVisibleChecks || 0),
    noFaceEvents: Number(source.noFaceEvents || 0),
    multipleFaceEvents: Number(source.multipleFaceEvents || 0),
    cameraOffEvents: Number(source.cameraOffEvents || 0),
    darkFrameEvents: Number(source.darkFrameEvents || 0),
    mobileDetectedEvents: Number(source.mobileDetectedEvents || 0),
    faceErrors: sanitizeProctoringErrors(source.faceErrors),
    mobileErrors: sanitizeProctoringErrors(source.mobileErrors),
  };
}

function validateCandidateAndPan(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body' };
  }

  const name = String(body.name || '').trim();
  const email = normalizeEmail(body.email);
  const mobile = normalizeMobile(body.mobile);
  const experience = String(body.experience || '').trim();
  const studiedInGovt = body.studiedInGovt === 'yes' || body.studiedInGovt === true;
  const govtInstitutionName = String(body.govtInstitutionName || '').trim();
  const hasLshCertificate = body.hasLshCertificate === 'yes' || body.hasLshCertificate === true;
  const lshCertificateId = String(body.lshCertificateId || '').trim();
  const panPhotoDataUrl = String(body.panPhotoDataUrl || '').trim();

  if (name.length < 2) return { ok: false, error: 'Enter a valid name' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid email' };
  if (!/^[6-9]\d{9}$/.test(mobile)) return { ok: false, error: 'Enter a valid mobile number' };
  const allowedExperience = ['fresher', '0-1', '1-2', '2-3', '3-5', '5+'];
  if (!allowedExperience.includes(experience)) {
    return { ok: false, error: 'Select a valid experience range' };
  }
  if (studiedInGovt && !govtInstitutionName) {
    return { ok: false, error: 'Enter government institution name' };
  }
  if (hasLshCertificate && !lshCertificateId) {
    return { ok: false, error: 'Enter certificate ID' };
  }
  if (!panPhotoDataUrl.startsWith('data:image/')) {
    return { ok: false, error: 'PAN photo is required' };
  }
  if (panPhotoDataUrl.length > 480_000) {
    return { ok: false, error: 'Photo file is too large. Retake or upload a smaller image.' };
  }

  return {
    ok: true,
    data: {
      candidate: {
        name,
        email,
        mobile,
        experience,
        studiedInGovt,
        govtInstitutionName: studiedInGovt ? govtInstitutionName : '',
        hasLshCertificate,
        lshCertificateId: hasLshCertificate ? lshCertificateId : '',
      },
      panPhotoDataUrl,
    },
  };
}

/** Registration step — details + PAN photo (saved before the exam starts). */
export function validateRegistrationPayload(body) {
  return validateCandidateAndPan(body);
}

function scoreExamAnswers(answers, questions) {
  let correct = 0;
  questions.forEach((q, index) => {
    if (Number(answers[index]) === Number(q.correctAnswer)) {
      correct += 1;
    }
  });
  const total = questions.length;
  const percentage = total ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percentage };
}

/** Exam submit step — answers + proctoring only (PAN already stored at registration). */
export function validateExamSubmitPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body' };
  }

  const registrationId = String(body.registrationId || '').trim();
  if (!registrationId) {
    return { ok: false, error: 'Registration session missing. Please register again from the start.' };
  }

  const answers = body.answers && typeof body.answers === 'object' ? body.answers : {};
  const questions = Array.isArray(body.questions) ? body.questions : [];

  if (questions.length < 1) {
    return { ok: false, error: 'Exam answers missing' };
  }

  const score = scoreExamAnswers(answers, questions);

  return {
    ok: true,
    data: {
      registrationId,
      answers,
      score,
      security: {
        tabSwitchCount: Number(body.security?.tabSwitchCount || 0),
        securityWarnings: Number(body.security?.securityWarnings || 0),
        autoSubmitted: Boolean(body.security?.autoSubmitted),
        reason: String(body.security?.reason || ''),
        webcam: normalizeWebcamSecurity(body.security?.webcam),
      },
      timeTakenSeconds: Number(body.timeTakenSeconds || 0),
    },
  };
}

/** @deprecated Single-shot submit; prefer register + exam complete. */
export function validateRecruitmentPayload(body) {
  const base = validateCandidateAndPan(body);
  if (!base.ok) return base;

  const answers = body.answers && typeof body.answers === 'object' ? body.answers : {};
  const questions = Array.isArray(body.questions) ? body.questions : [];
  if (questions.length < 1) {
    return { ok: false, error: 'Exam answers missing' };
  }

  return {
    ok: true,
    data: {
      ...base.data,
      answers,
      score: scoreExamAnswers(answers, questions),
      security: {
        tabSwitchCount: Number(body.security?.tabSwitchCount || 0),
        securityWarnings: Number(body.security?.securityWarnings || 0),
        autoSubmitted: Boolean(body.security?.autoSubmitted),
        reason: String(body.security?.reason || ''),
        webcam: normalizeWebcamSecurity(body.security?.webcam),
      },
      timeTakenSeconds: Number(body.timeTakenSeconds || 0),
    },
  };
}

async function findOpenRegistrationSession(db, email, mobile) {
  const [byEmail, byMobile] = await Promise.all([
    findLatestByContact(db, 'email', email),
    findLatestByContact(db, 'mobile', mobile),
  ]);

  const candidates = [byEmail, byMobile].filter(Boolean);
  for (const entry of candidates) {
    if (entry.data?.status === 'registered') {
      return entry;
    }
  }
  return null;
}

export async function saveRecruitmentRegistration(db, payload) {
  const email = payload.candidate.email;
  const mobile = payload.candidate.mobile;
  const open = await findOpenRegistrationSession(db, email, mobile);
  const now = FieldValue.serverTimestamp();

  if (open) {
    await db
      .collection('recruitmentExams')
      .doc(open.id)
      .set(
        {
          candidate: payload.candidate,
          panPhotoDataUrl: payload.panPhotoDataUrl,
          status: 'registered',
          registeredAt: now,
        },
        { merge: true }
      );
    return { id: open.id };
  }

  const ref = db.collection('recruitmentExams').doc();
  await ref.set({
    candidate: payload.candidate,
    panPhotoDataUrl: payload.panPhotoDataUrl,
    status: 'registered',
    createdAt: now,
    registeredAt: now,
  });

  return { id: ref.id };
}

function registrationStartedAtMs(data) {
  const ts = data.registeredAt || data.createdAt;
  if (ts && typeof ts.toDate === 'function') {
    return ts.toDate().getTime();
  }
  if (ts && typeof ts._seconds === 'number') {
    return ts._seconds * 1000;
  }
  return null;
}

export async function completeRecruitmentExam(db, examPayload) {
  const registrationId = examPayload.registrationId;
  const ref = db.collection('recruitmentExams').doc(registrationId);
  const snapshot = await ref.get();

  if (!snapshot.exists) {
    return { ok: false, status: 404, error: 'Registration not found. Please register again.' };
  }

  const existing = snapshot.data() || {};
  if (existing.status === 'submitted') {
    return { ok: false, status: 409, error: 'This exam was already submitted.' };
  }

  if (existing.status && existing.status !== 'registered') {
    return { ok: false, status: 400, error: 'This registration cannot accept an exam submission.' };
  }

  const { getExamSubmitDeadlineMs } = await import('../../src/recruitment/config.js');
  const startedMs = registrationStartedAtMs(existing);
  if (startedMs != null && Date.now() > getExamSubmitDeadlineMs(startedMs)) {
    return {
      ok: false,
      status: 403,
      error:
        'The submission window for this exam session has expired. If you saw a submission error earlier, contact support with your registered email.',
    };
  }

  const now = FieldValue.serverTimestamp();
  await ref.set(
    {
      answers: examPayload.answers,
      score: examPayload.score,
      security: examPayload.security,
      timeTakenSeconds: examPayload.timeTakenSeconds,
      status: 'submitted',
      submittedAt: now,
    },
    { merge: true }
  );

  return { ok: true, id: registrationId };
}

export async function saveRecruitmentExam(db, payload) {
  const ref = db.collection('recruitmentExams').doc();
  const now = FieldValue.serverTimestamp();

  await ref.set({
    ...payload,
    status: 'submitted',
    submittedAt: now,
    createdAt: now,
  });

  return { id: ref.id };
}

function toIsoString(value) {
  if (!value) return null;
  if (typeof value.toDate === 'function') {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return null;
}

export function mapSubmissionSummary(id, data) {
  const candidate = data.candidate || {};
  const score = data.score || {};

  return {
    id,
    name: candidate.name || '',
    email: candidate.email || '',
    mobile: candidate.mobile || '',
    experience: candidate.experience || '',
    studiedInGovt: Boolean(candidate.studiedInGovt),
    govtInstitutionName: candidate.govtInstitutionName || '',
    hasLshCertificate: Boolean(candidate.hasLshCertificate),
    lshCertificateId: candidate.lshCertificateId || '',
    scoreCorrect: Number(score.correct || 0),
    scoreTotal: Number(score.total || 0),
    scorePercentage: Number(score.percentage || 0),
    timeTakenSeconds: Number(data.timeTakenSeconds || 0),
    tabSwitchCount: Number(data.security?.tabSwitchCount || 0),
    securityWarnings: Number(data.security?.securityWarnings || 0),
    autoSubmitted: Boolean(data.security?.autoSubmitted),
    securityReason: data.security?.reason || '',
    webcamChecks: Number(data.security?.webcam?.checks || 0),
    webcamFaceVisible: Number(data.security?.webcam?.faceVisibleChecks || 0),
    webcamNoFaceEvents: Number(data.security?.webcam?.noFaceEvents || 0),
    webcamMultipleFaceEvents: Number(data.security?.webcam?.multipleFaceEvents || 0),
    webcamCameraOffEvents: Number(data.security?.webcam?.cameraOffEvents || 0),
    webcamMobileEvents: Number(data.security?.webcam?.mobileDetectedEvents || 0),
    webcamFaceErrorLogCount: Array.isArray(data.security?.webcam?.faceErrors)
      ? data.security.webcam.faceErrors.length
      : 0,
    webcamMobileErrorLogCount: Array.isArray(data.security?.webcam?.mobileErrors)
      ? data.security.webcam.mobileErrors.length
      : 0,
    status: data.status || (data.submittedAt ? 'submitted' : 'registered'),
    submittedAt:
      toIsoString(data.submittedAt) ||
      toIsoString(data.registeredAt) ||
      toIsoString(data.createdAt),
    hasPanPhoto: Boolean(data.panPhotoDataUrl),
    retakeAllowed: Boolean(data.retakeAllowed),
    retakeAllowedAt: toIsoString(data.retakeAllowedAt),
    retakeAllowedBy: data.retakeAllowedBy || '',
  };
}

export function mapSubmissionDetail(id, data) {
  const webcam = data.security?.webcam || {};

  return {
    ...mapSubmissionSummary(id, data),
    answers: data.answers || {},
    securityReason: data.security?.reason || '',
    panPhotoDataUrl: data.panPhotoDataUrl || '',
    webcamFaceErrors: Array.isArray(webcam.faceErrors) ? webcam.faceErrors : [],
    webcamMobileErrors: Array.isArray(webcam.mobileErrors) ? webcam.mobileErrors : [],
  };
}

/** Max rows returned to admin UI (most recent first). */
export const RECRUITMENT_ADMIN_LIST_LIMIT = 2000;

export async function countRecruitmentExams(db) {
  try {
    const snapshot = await db.collection('recruitmentExams').count().get();
    return snapshot.data().count;
  } catch (error) {
    console.warn('recruitmentExams count failed:', error?.message || error);
    return null;
  }
}

export async function listRecruitmentExams(db, limit = RECRUITMENT_ADMIN_LIST_LIMIT) {
  const mapDocs = (snapshot) =>
    snapshot.docs.map((entry) => mapSubmissionSummary(entry.id, entry.data()));

  const sortNewestFirst = (rows) =>
    rows.sort((a, b) => {
      const aTime = a.submittedAt ? Date.parse(a.submittedAt) : 0;
      const bTime = b.submittedAt ? Date.parse(b.submittedAt) : 0;
      return bTime - aTime;
    });

  // Full collection read (up to limit) so registered-only rows without submittedAt are included.
  const snapshot = await db.collection('recruitmentExams').limit(limit).get();
  return sortNewestFirst(mapDocs(snapshot));
}

export async function listRecruitmentExamsForAdmin(db, limit = RECRUITMENT_ADMIN_LIST_LIMIT) {
  const [submissions, totalCount] = await Promise.all([
    listRecruitmentExams(db, limit),
    countRecruitmentExams(db),
  ]);

  const total = totalCount ?? submissions.length;
  const submittedCount = submissions.filter((row) => row.status === 'submitted').length;
  const registeredCount = submissions.length - submittedCount;
  return {
    submissions,
    totalCount: total,
    submittedCount,
    registeredCount,
    limit,
    truncated: total > limit,
  };
}

export async function getRecruitmentExamById(db, id) {
  const snapshot = await db.collection('recruitmentExams').doc(id).get();
  if (!snapshot.exists) {
    return null;
  }
  return mapSubmissionDetail(snapshot.id, snapshot.data());
}
