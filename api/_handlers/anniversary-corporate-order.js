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

    const { createRazorpayOrder, isRazorpayConfigured, parseJsonBody } = await import('../_lib/razorpay.js');
    const { validateAnniversaryBooking, resolveAnniversaryPricing } = await import(
      '../_lib/anniversaryCorporate2027.js'
    );
    if (!isRazorpayConfigured()) {
      res.status(503).json({ error: 'Payments are temporarily unavailable. Please try again later.' });
      return;
    }

    const body = parseJsonBody(req);
    if (!body) {
      res.status(400).json({ error: 'Invalid JSON body' });
      return;
    }

    const validation = validateAnniversaryBooking(body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { product, name, email, mobile, course, productId } = validation.data;
    const couponCodeRaw = body.couponCode;

    const pricing = resolveAnniversaryPricing(product, couponCodeRaw);
    if (!pricing.ok) {
      res.status(400).json({ error: pricing.error });
      return;
    }

    const receipt = `ann_${Date.now()}`.slice(0, 40);
    const order = await createRazorpayOrder({
      amountPaise: pricing.amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        campaign: 'anniversary_corporate_2027',
        productId,
        course,
        email,
        mobile,
        name: name.slice(0, 60),
        couponCode: pricing.couponCode || '',
        originalAmountPaise: String(pricing.originalAmountPaise),
      },
    });

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID?.trim() || process.env.VITE_RAZORPAY_KEY_ID?.trim(),
      productId,
      productLabel: product.label,
      booking: { name, email, mobile, course },
      pricing: {
        amountPaise: pricing.amountPaise,
        originalAmountPaise: pricing.originalAmountPaise,
        couponCode: pricing.couponCode,
        discountPercent: pricing.discountPercent,
      },
    });
  } catch (error) {
    console.error('anniversary-corporate-order failed:', error?.message || error);
    res.status(503).json({ error: 'Could not start checkout. Please try again.' });
  }
}