import axios from 'axios';

export const ProductAddToCart = async ({
  product_id,
  quantity,
  color,
  price,
  productName,
}) => {
  const res = await axios.post(
    '/api/user/productAddToCart',
    { product_id, quantity, color, price, productName },
    { headers: { 'Content-Type': 'application/json' } }
  );
  return res;
};