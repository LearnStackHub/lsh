export const config = {
  maxDuration: 60,
};

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  try {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }

    const { getAssessmentClosedMessage, isAssessmentOpen } = await import(
      '../../src/recruitment/config.js'
    );
    if (!isAssessmentOpen()) {
      res.status(403).json({ error: getAssessmentClosedMessage() });
      return;
    }

    const { getFirebaseAdminApp } = await import('../_lib/firebaseAdmin.js');
    const { getFirestore } = await import('firebase-admin/firestore');
    const { parseJsonBody } = await import('../_lib/razorpay.js');
    const { validateExamSubmitPayload, completeRecruitmentExam } = await import(
      '../_lib/recruitmentExams.js'
    );

    const app = getFirebaseAdminApp();
    if (!app) {
      res.status(503).json({ error: 'Assessment is temporarily unavailable. Please try again shortly.' });
      return;
    }

    const body = parseJsonBody(req);
    if (body == null) {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const validation = validateExamSubmitPayload(body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const db = getFirestore(app);
    const result = await completeRecruitmentExam(db, validation.data);

    if (!result.ok) {
      res.status(result.status || 400).json({ error: result.error || 'Could not submit exam' });
      return;
    }

    res.status(200).json({ ok: true, submissionId: result.id });
  } catch (error) {
    const message = String(error?.message || error || '');
    console.error('recruitment-exam failed:', message);

    res.status(503).json({
      error: 'We could not save your submission. Please try again in a few minutes.',
    });
  }
}