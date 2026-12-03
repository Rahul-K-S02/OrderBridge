const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) {
    resolve();
    return;
  }
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve();
  script.onerror = () => reject(new Error('Unable to load Razorpay checkout'));
  document.body.appendChild(script);
});

export async function openRazorpayCheckout(checkoutOrder, verifyPayment) {
  await loadRazorpay();
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: checkoutOrder.keyId,
      amount: checkoutOrder.amount,
      currency: checkoutOrder.currency,
      name: 'OrderBridge',
      description: `Order #${checkoutOrder.orderId}`,
      order_id: checkoutOrder.razorpayOrderId,
      handler: async (response) => {
        try {
          resolve(await verifyPayment({
            orderId: checkoutOrder.orderId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }));
        } catch (error) {
          reject(error);
        }
      },
      modal: {
        ondismiss: () => reject(new Error('Payment checkout was closed')),
      },
    });
    checkout.on('payment.failed', (response) => {
      reject(new Error(response.error?.description || 'Payment failed'));
    });
    checkout.open();
  });
}
