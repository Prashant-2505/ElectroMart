import axios from 'axios';

export const getAllUser = async () => axios.get('/api/admin/allUser');

export const deleteUser = async (id) =>
  axios.delete(`/api/admin/deleteUser?id=${encodeURIComponent(id)}`);

export const getAllUserOrder = async () => axios.get('/api/admin/allOrder');

export const updateOrderStatus = async (orderId, status) =>
  axios.patch(
    '/api/admin/order/updateStatus',
    { orderId, status },
    { headers: { 'Content-Type': 'application/json' } }
  );

export const getCacheStatus = async () => axios.get('/api/cache/status');

export const flushCache = async () => axios.post('/api/cache/status');