import { apiRequest } from './api';

export function register(data) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function login(data) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updatePassword(data) {
  return apiRequest('/auth/password', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
