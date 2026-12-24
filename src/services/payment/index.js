import axios from 'axios';

export const productPayment = async ({ cart }) => {
  return axios.post(
    '/api/razorpay',
    { cart },
    { headers: { 'Content-Type': 'application/json' } }
  );
};

export const productPaymentVerify = async ({
  razorpay_payment_id,
  razorpay_order_id,
  razorpay_signature,
}) => {
  return axios.post(
    '/api/paymentverify',
    { razorpay_payment_id, razorpay_order_id, razorpay_signature },
    { headers: { 'Content-Type': 'application/json' } }
  );
};
