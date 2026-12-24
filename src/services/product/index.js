import axios from 'axios';

export const addProduct = async (payload) => {
  return axios.post('/api/admin/product/addProduct', payload, {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const getAllProducts = async (subCategoryId) => {
  return axios.post(
    '/api/user/getAllProduct',
    JSON.stringify(subCategoryId || 'all'),
    { headers: { 'Content-Type': 'application/json' } }
  );
};

export const getSingleProduct = async (productId) => {
  return axios.post('/api/user/getSingleProduct', JSON.stringify(productId), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const getLimitedProduct = async () => {
  return axios.get('/api/user/getLimitedProduct');
};

export const getSearchedProduct = async (keyword) => {
  return axios.post('/api/user/getProductBySearch', JSON.stringify(keyword), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const getFilterProduct = async (
  newMinValue,
  newMaxValue,
  subCategoryId,
  keyword,
  sort
) => {
  return axios.post(
    '/api/user/getProductByFilter',
    { newMinValue, newMaxValue, subCategoryId, keyword, sort },
    { headers: { 'Content-Type': 'application/json' } }
  );
};