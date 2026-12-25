// Petit client API pour parler au backend Flask.
const API_URL = import.meta.env.VITE_API_URL || ''; // vide = proxy Vite en dev

// Préfixe une image servie par le backend (ex: "/images/x.jpg")
export const img = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${API_URL}${path}`;
};

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Une erreur est survenue');
  return data;
}

// --- Public ---
export const api = {
  getConfig: () => request('/config'),
  getCategories: () => request('/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v != null)
    ).toString();
    return request(`/products${qs ? '?' + qs : ''}`);
  },
  getProduct: (slug) => request(`/products/${slug}`),
  addReview: (slug, body) =>
    request(`/products/${slug}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  validatePromo: (code) =>
    request('/promo/validate', { method: 'POST', body: JSON.stringify({ code }) }),
  createOrder: (body) =>
    request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  createPayment: (reference) =>
    request('/payments/create', { method: 'POST', body: JSON.stringify({ reference }) }),
  paymentStatus: (reference) => request(`/payments/status/${reference}`),
  trackOrder: (ref) => request(`/orders/${ref}`),
  contact: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
  subscribe: (email) => request('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),

  // --- Admin ---
  adminLogin: (body) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify(body) }),
  adminStats: (token) => request('/admin/stats', { headers: auth(token) }),
  adminOrders: (token) => request('/admin/orders', { headers: auth(token) }),
  adminUpdateOrder: (token, id, body) =>
    request(`/admin/orders/${id}`, { method: 'PATCH', headers: auth(token), body: JSON.stringify(body) }),
  adminMessages: (token) => request('/admin/messages', { headers: auth(token) }),

  // Produits (back-office)
  adminProducts: (token) => request('/admin/products', { headers: auth(token) }),
  adminCreateProduct: (token, body) =>
    request('/admin/products', { method: 'POST', headers: auth(token), body: JSON.stringify(body) }),
  adminUpdateProduct: (token, id, body) =>
    request(`/admin/products/${id}`, { method: 'PATCH', headers: auth(token), body: JSON.stringify(body) }),
  adminDeleteProduct: (token, id) =>
    request(`/admin/products/${id}`, { method: 'DELETE', headers: auth(token) }),
  adminUpload: async (token, file) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API_URL}/api/admin/upload`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Échec de l\'upload');
    return data;
  },

  // Avis (modération)
  adminReviews: (token) => request('/admin/reviews', { headers: auth(token) }),
  adminDeleteReview: (token, id) =>
    request(`/admin/reviews/${id}`, { method: 'DELETE', headers: auth(token) }),
  adminSubscribers: (token) => request('/admin/subscribers', { headers: auth(token) }),
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });