import { apiRequest } from './api';

export function getAllCustomers() {
  return apiRequest('/customers');
}

export function getCustomerById(id) {
  return apiRequest(`/customers/${id}`);
}

export function createCustomer(customer) {
  return apiRequest('/customers', {
    method: 'POST',
    body: JSON.stringify(customer),
  });
}

export function updateCustomer(id, customer) {
  return apiRequest(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(customer),
  });
}

export function deleteCustomer(id) {
  return apiRequest(`/customers/${id}`, { method: 'DELETE' });
}
