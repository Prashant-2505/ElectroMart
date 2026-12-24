import Razorpay from 'razorpay';

let razorpayInstance = null;

export function isRazorpayConfigured() {
  const keyId = process.env.RAZORPAY_API_KEY || process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_SECRET_KEY || process.env.RAZORPAY_APT_SECRET;
  return Boolean(keyId && keySecret);
}

export function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_API_KEY || process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_SECRET_KEY || process.env.RAZORPAY_APT_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are not configured.');
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
}