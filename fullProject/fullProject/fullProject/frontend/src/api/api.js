const API_BASE = 'http://localhost:8080/api';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = 'Something went wrong';
    const contentType = response.headers.get('content-type');
    try {
      if (contentType?.includes('application/json')) {
        const error = await response.json();
        if (error.message) {
          message = error.message;
        } else if (typeof error === 'object') {
          message = Object.values(error).join(', ');
        }
      } else {
        const text = await response.text();
        if (text) message = text;
      }
    } catch {
      message = response.statusText || message;
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;

  return response.json();
}
