const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

let scriptPromise = null;

function loadRazorpayScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Checkout is only available in the browser'));
  }
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = CHECKOUT_SCRIPT;
      script.async = true;
      script.onload = () => resolve(window.Razorpay);
      script.onerror = () => reject(new Error('Failed to load payment checkout'));
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
}

export async function startAnniversaryCheckout({ productId, name, email, mobile, course, couponCode }) {
  const orderRes = await fetch('/api/anniversary-corporate-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, name, email, mobile, course, couponCode }),
  });
  const order = await orderRes.json().catch(() => ({}));
  if (!orderRes.ok) {
    throw new Error(order.error || 'Could not start checkout');
  }

  const Razorpay = await loadRazorpayScript();
  if (!order.keyId) {
    throw new Error('Payment is not configured on the server');
  }

  return new Promise((resolve, reject) => {
    const checkout = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'LearnStackHub',
      description: order.productLabel,
      order_id: order.orderId,
      prefill: { name, email, contact: mobile },
      theme: { color: '#2563eb' },
      notes: {
        campaign: 'anniversary_corporate_2027',
        course,
        productId,
      },
      handler: async (response) => {
        try {
          const verifyRes = await fetch('/api/anniversary-corporate-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              productId,
              name,
              email,
              mobile,
              course,
              couponCode,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verified = await verifyRes.json().catch(() => ({}));
          if (!verifyRes.ok) {
            throw new Error(verified.error || 'Payment verification failed');
          }
          resolve(verified);
        } catch (err) {
          reject(err);
        }
      },
      modal: {
        ondismiss: () => reject(new Error('Payment cancelled')),
      },
    });

    checkout.on('payment.failed', () => reject(new Error('Payment failed. Please try again.')));
    checkout.open();
  });
}