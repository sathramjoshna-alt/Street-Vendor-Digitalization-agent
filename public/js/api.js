/**
 * API client — all backend calls go through this module.
 * Configurable base URL for deployment (set window.API_BASE_URL if needed).
 */

const API_BASE = window.API_BASE_URL || '';

const API = {
  async post(endpoint, body) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.message || data.error || 'API request failed');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  },

  async get(endpoint) {
    const res = await fetch(`${API_BASE}${endpoint}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API request failed');
    return data;
  },

  getAdvisorAdvice: (body) => API.post('/api/advisor', body),
  generateProfile: (body) => API.post('/api/business-profile', body),
  searchSchemes: (body) => API.post('/api/schemes/search', body),
  generateMarketing: (body) => API.post('/api/marketing/generate', body),
  generateCustomerMessage: (body) => API.post('/api/customer-message', body),
  translateText: (body) => API.post('/api/translate', body),
  getHealth: () => API.get('/api/health'),
};
