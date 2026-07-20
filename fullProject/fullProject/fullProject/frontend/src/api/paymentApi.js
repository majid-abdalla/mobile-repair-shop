import { apiRequest } from './api';

export function getAllPayments() {
  return apiRequest('/payments');
}

export function getPaymentById(id) {
  return apiRequest(`/payments/${id}`);
}

export function createPayment(payment) {
  return apiRequest('/payments', {
    method: 'POST',
    body: JSON.stringify(payment),
  });
}

export function updatePayment(id, payment) {
  return apiRequest(`/payments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payment),
  });
}

export function deletePayment(id) {
  return apiRequest(`/payments/${id}`, { method: 'DELETE' });
}
