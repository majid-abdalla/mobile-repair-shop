import { apiRequest } from './api';

export function getAllBrands() {
  return apiRequest('/device-brands');
}

export function getBrandById(id) {
  return apiRequest(`/device-brands/${id}`);
}

export function createBrand(brandName) {
  return apiRequest('/device-brands', {
    method: 'POST',
    body: JSON.stringify({ brandName }),
  });
}

export function updateBrand(id, brandName) {
  return apiRequest(`/device-brands/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ brandName }),
  });
}

export function deleteBrand(id) {
  return apiRequest(`/device-brands/${id}`, { method: 'DELETE' });
}
