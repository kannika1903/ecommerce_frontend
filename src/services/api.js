// src/services/api.js
export const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const url = `${BASE}${path}`;
  const headers = options.headers || {};

  // attach JWT
  const token = localStorage.getItem("token");
  if (token) headers["Authorization"] = `Bearer ${token}`;

  if (!options.isForm) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }

  const fetchOptions = { ...options, headers };

  // Convert body to JSON string if not FormData
  if (options.body && !options.isForm) {
    fetchOptions.body = JSON.stringify(options.body);
  }

  const res = await fetch(url, fetchOptions);

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const err = data?.message || data?.error || res.statusText || "API Error";
    throw new Error(err);
  }

  return data;
}

export const api = {
  get: (path) => request(path, { method: "GET" }),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  del: (path) => request(path, { method: "DELETE" }),
  postForm: (path, form) =>
    request(path, { method: "POST", body: form, isForm: true }),

  putForm: (path, form) =>
    request(path, { method: "PUT", body: form, isForm: true }),
  
  
};



// Product Videos API
export const productVideoApi = {
  get: (productId) => api.get(`/product-videos/${productId}`),

  addUrl: (productId, payload) =>
    api.post(`/product-videos/${productId}/url`, payload),

  uploadFile: (productId, file) => {
    const fd = new FormData();
    fd.append("video", file);
    return api.postForm(`/product-videos/${productId}/upload`, fd);
  },

  delete: (videoId) => api.del(`/product-videos/delete/${videoId}`),
};
