import { apiRequest } from './api';

export function getAllModels() {
  return apiRequest('/device-models');
}

export function getModelById(id) {
  return apiRequest(`/device-models/${id}`);
}

export function getModelsByBrand(brandId) {
  return apiRequest(`/device-models/brand/${brandId}`);
}

export function createModel(modelName, brandId) {
  return apiRequest('/device-models', {
    method: 'POST',
    body: JSON.stringify({ modelName, brand: { id: brandId } }),
  });
}

export function updateModel(id, modelName, brandId) {
  return apiRequest(`/device-models/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ modelName, brand: { id: brandId } }),
  });
}

export function deleteModel(id) {
  return apiRequest(`/device-models/${id}`, { method: 'DELETE' });
}
