import { apiRequest } from './api';

export function getAllRepairs() {
  return apiRequest('/repairs');
}

export function getRepairById(id) {
  return apiRequest(`/repairs/${id}`);
}

export function getRepairsByCustomer(customerId) {
  return apiRequest(`/repairs/customer/${customerId}`);
}

export function createRepair(repair) {
  return apiRequest('/repairs', {
    method: 'POST',
    body: JSON.stringify(repair),
  });
}

export function updateRepair(id, repair) {
  return apiRequest(`/repairs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(repair),
  });
}

export function deleteRepair(id) {
  return apiRequest(`/repairs/${id}`, { method: 'DELETE' });
}
