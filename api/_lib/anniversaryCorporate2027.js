const COLLECTION = 'anniversaryCorporateBookings2027';

const PRODUCTS = {
  qualifier_test: {
    id: 'qualifier_test',
    amountPaise: 39900,
    label: 'LSH Anniversary — Qualifier test slot (25 Jan 2027)',
  },
  training_direct: {
    id: 'training_direct',
    amountPaise: 1899900,
    label: 'LSH Anniversary — Corporate training seat (Feb 2027)',
  },
};

const COURSE_IDS = new Set(['java-fullstack-ai', 'aws-devops-ai', 'react']);

/** Anniversary cohort coupons — validated server-side only. */
const ANNIVERSARY_COUPONS = {
  LSH2027T: {
    percentOff: 25,
    /** Invalid from 2 January 2027 00:00 IST onwards. */
    validUntilMs: Date.parse('2027-01-01T23:59:59.999+05:30'),
  },
};

const MIN_CHECKOUT_PAISE = 100;

export function normalizeAnniversaryCouponCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

export function validateAnniversaryCoupon(couponCodeRaw, nowMs = Date.now()) {
  const code = normalizeAnniversaryCouponCode(couponCodeRaw);
  if (!code) {
    return { ok: true, code: '', percentOff: 0 };
  }

  const config = ANNIVERSARY_COUPONS[code];
  if (!config) {
    return { ok: false, error: 'Invalid coupon code' };
  }
  if (nowMs > config.validUntilMs) {
    return { ok: false, error: 'This coupon expired on 1 January 2027' };
  }

  return { ok: true, code, percentOff: config.percentOff };
}

export function resolveAnniversaryPricing(product, couponCodeRaw, nowMs = Date.now()) {
  const originalAmountPaise = product.amountPaise;
  const couponCheck = validateAnniversaryCoupon(couponCodeRaw, nowMs);
  if (!couponCheck.ok) {
    return couponCheck;
  }

  if (!couponCheck.code) {
    return {
      ok: true,
      amountPaise: originalAmountPaise,
      originalAmountPaise,
      couponCode: '',
      discountPercent: 0,
    };
  }

  const amountPaise = Math.max(
    MIN_CHECKOUT_PAISE,
    Math.round((originalAmountPaise * (100 - couponCheck.percentOff)) / 100)
  );

  return {
    ok: true,
    amountPaise,
    originalAmountPaise,
    couponCode: couponCheck.code,
    discountPercent: couponCheck.percentOff,
  };
}

export function getAnniversaryProduct(productId) {
  return PRODUCTS[String(productId || '').trim()] || null;
}

export function validateAnniversaryBooking(body) {
  const productId = String(body?.productId || '').trim();
  const product = getAnniversaryProduct(productId);
  if (!product) {
    return { ok: false, error: 'Invalid booking type' };
  }

  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const mobile = String(body?.mobile || '').replace(/\D/g, '');
  const course = String(body?.course || '').trim();

  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: 'Enter your full name (2–80 characters)' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid email address' };
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { ok: false, error: 'Enter a valid 10-digit Indian mobile number' };
  }
  if (!COURSE_IDS.has(course)) {
    return { ok: false, error: 'Select a course track' };
  }

  return {
    ok: true,
    data: { product, name, email, mobile, course, productId: product.id },
  };
}

export async function saveAnniversaryBooking(db, payload) {
  const docId = String(payload.paymentId || '').trim();
  if (!docId) throw new Error('Missing payment id');

  const ref = db.collection(COLLECTION).doc(docId);
  const existing = await ref.get();
  if (existing.exists) {
    return { duplicate: true, id: docId };
  }

  await ref.set({
    name: payload.name,
    email: payload.email,
    mobile: payload.mobile,
    course: payload.course,
    productId: payload.productId,
    productLabel: payload.productLabel,
    amountPaise: payload.amountPaise,
    originalAmountPaise: payload.originalAmountPaise ?? payload.amountPaise,
    couponCode: payload.couponCode || '',
    discountPercent: payload.discountPercent ?? 0,
    currency: 'INR',
    orderId: payload.orderId,
    paymentId: payload.paymentId,
    status: 'paid',
    createdAt: new Date(),
    campaign: 'anniversary_corporate_2027',
  });

  return { duplicate: false, id: docId };
}

export { COLLECTION as ANNIVERSARY_BOOKINGS_COLLECTION };