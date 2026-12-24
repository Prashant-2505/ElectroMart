import axios from 'axios';

export const addCategory = async (name) => {
  return axios.post(
    '/api/admin/category/addCategory',
    { name },
    { headers: { 'Content-Type': 'application/json' } }
  );
};

export const addSubCategory = async (name, parentCategory, photos) => {
  return axios.post(
    '/api/admin/category/addSubCategory',
    { name, parentCategory, photos },
    { headers: { 'Content-Type': 'application/json' } }
  );
};

export const updatSubCategory = async (id, name, parentCategory, photos) => {
  return axios.post(
    '/api/admin/category/updateSubCategory',
    { id, name, parentCategory, photos },
    { headers: { 'Content-Type': 'application/json' } }
  );
};

export const fetchCategory = async ({ type, parentCategory, limit }) => {
  if (limit === '0' || limit === false) {
    return type === 'category'
      ? axios.get('/api/admin/category/getAllCategory')
      : axios.post(
          '/api/admin/category/getAllSubCategory',
          JSON.stringify(parentCategory || ''),
          { headers: { 'Content-Type': 'application/json' } }
        );
  }
  return type === 'category'
    ? axios.post(
        '/api/admin/category/getLimitedcategory',
        JSON.stringify(limit),
        { headers: { 'Content-Type': 'application/json' } }
      )
    : axios.post(
        '/api/admin/category/getLimitedSubCategory',
        { parentCategory, limit },
        { headers: { 'Content-Type': 'application/json' } }
      );
};

export const deleteCategory = async (id, type) => {
  const endpoint =
    type === 'category'
      ? `/api/admin/category/deleteCategory?id=${encodeURIComponent(id)}`
      : `/api/admin/category/deleteSubCategory?id=${encodeURIComponent(id)}`;
  return axios.delete(endpoint);
};

export const fetchSingleCategory = async (id) => {
  return axios.post('/api/admin/category/getSingleCategory', JSON.stringify(id), {
    headers: { 'Content-Type': 'application/json' },
  });
};