export const config = {
  maxDuration: 15,
};

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  try {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }

    const { isRazorpayConfigured, parseJsonBody, verifyPaymentSignature } = await import(
      '../_lib/razorpay.js'
    );
    const {
      resolveAnniversaryPricing,
      saveAnniversaryBooking,
      validateAnniversaryBooking,
    } = await import('../_lib/anniversaryCorporate2027.js');
    const { getFirebaseAdminApp } = await import('../_lib/firebaseAdmin.js');
    const { getFirestore } = await import('firebase-admin/firestore');

    if (!isRazorpayConfigured()) {
      res.status(503).json({ error: 'Payments are temporarily unavailable.' });
      return;
    }

    const body = parseJsonBody(req);
    if (!body) {
      res.status(400).json({ error: 'Invalid JSON body' });
      return;
    }

    const orderId = String(body.razorpay_order_id || body.orderId || '').trim();
    const paymentId = String(body.razorpay_payment_id || body.paymentId || '').trim();
    const signature = String(body.razorpay_signature || body.signature || '').trim();
    const productId = String(body.productId || '').trim();

    const validation = validateAnniversaryBooking({
      productId,
      name: body.name,
      email: body.email,
      mobile: body.mobile,
      course: body.course,
    });

    if (!orderId || !paymentId || !signature || !validation.ok) {
      res.status(400).json({ error: 'Missing or invalid payment details' });
      return;
    }

    if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
      res.status(400).json({ error: 'Payment could not be verified', code: 'INVALID_SIGNATURE' });
      return;
    }

    const app = getFirebaseAdminApp();
    if (!app) {
      res.status(503).json({ error: 'Booking storage is unavailable. Contact support with your payment ID.' });
      return;
    }

    const db = getFirestore(app);
    const { product, name, email, mobile, course } = validation.data;
    const pricing = resolveAnniversaryPricing(product, body.couponCode);
    if (!pricing.ok) {
      res.status(400).json({ error: pricing.error || 'Invalid coupon' });
      return;
    }

    const saved = await saveAnniversaryBooking(db, {
      name,
      email,
      mobile,
      course,
      productId: product.id,
      productLabel: product.label,
      amountPaise: pricing.amountPaise,
      originalAmountPaise: pricing.originalAmountPaise,
      couponCode: pricing.couponCode,
      discountPercent: pricing.discountPercent,
      orderId,
      paymentId,
    });

    res.status(200).json({
      ok: true,
      duplicate: saved.duplicate,
      productId: product.id,
      paymentId,
      pricing: {
        amountPaise: pricing.amountPaise,
        originalAmountPaise: pricing.originalAmountPaise,
        couponCode: pricing.couponCode,
        discountPercent: pricing.discountPercent,
      },
      message:
        product.id === 'qualifier_test'
          ? 'Qualifier test slot reserved.'
          : 'Training seat reserved.',
    });
  } catch (error) {
    console.error('anniversary-corporate-verify failed:', error?.message || error);
    res.status(503).json({ error: 'Verification failed. Email careers@learnstackhub.com with your payment ID.' });
  }
}