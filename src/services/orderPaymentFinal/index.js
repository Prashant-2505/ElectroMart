import axios from 'axios';

export const orderPaymentFinal = async ({ cart, shippingAddress, payment }) => {
  return axios.post(
    '/api/finalPayment',
    { cart, shippingAddress, payment },
    { headers: { 'Content-Type': 'application/json' } }
  );
};
