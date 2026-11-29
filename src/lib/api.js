const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const TOKEN_KEY = 'cs_admin_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** An API failure. `details` holds per-field messages from validation errors. */
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details || {};
  }
}

// set by AuthContext so any 401 anywhere logs the admin out
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

/**
 * Calls the backend and returns the `data` field of its JSON reply.
 * Pass `body` as a plain object (sent as JSON) or FormData (for uploads).
 */
export async function api(path, { method = 'GET', body, signal, keepalive } = {}) {
  const token = tokenStore.get();
  const isForm = body instanceof FormData;

  const init = {
    method,
    signal,
    keepalive, // lets a request finish while the tab is closing
    headers: {
      ...(body && !isForm && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  };
  // GET/HEAD requests must not carry a body
  if (body && method !== 'GET') init.body = isForm ? body : JSON.stringify(body);

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Cannot reach the server — is comfortspace-backend running?');
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* empty or non-JSON body */
  }

  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(res.status, json?.message || `Request failed (${res.status})`, json?.details);
  }
  return json?.data;
}

/* ---- typed helpers ---- */
export const auth = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => api('/auth/me'),
};

const crud = (name) => ({
  list: () => api(`/admin/${name}`),
  get: (id) => api(`/admin/${name}/${id}`),
  create: (data) => api(`/admin/${name}`, { method: 'POST', body: data }),
  update: (id, data) => api(`/admin/${name}/${id}`, { method: 'PUT', body: data }),
  toggle: (id, data) => api(`/admin/${name}/${id}`, { method: 'PATCH', body: data }),
  remove: (id) => api(`/admin/${name}/${id}`, { method: 'DELETE' }),
  reorder: (ids) => api(`/admin/${name}/reorder`, { method: 'PATCH', body: { ids } }),
});

export const servicesApi = crud('services');
export const projectsApi = crud('projects');

export const uploadsApi = {
  /** Uploads files to Cloudinary via the backend → [{ url, publicId }] */
  upload: (files) => {
    const form = new FormData();
    [...files].forEach((f) => form.append('images', f));
    return api('/admin/uploads', { method: 'POST', body: form });
  },
  /** Deletes uploads that were never saved into a service or project. */
  discard: (ids, { keepalive = false } = {}) =>
    api('/admin/uploads', { method: 'DELETE', body: { ids }, keepalive }),
};

/* ---- project inquiries from the website ---- */
const qs = (params = {}) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null));
  const str = p.toString();
  return str ? `?${str}` : '';
};

export const leadsApi = {
  list: (params) => api(`/admin/leads${qs(params)}`),
  summary: () => api('/admin/leads/summary'),
  get: (id) => api(`/admin/leads/${id}`),
  update: (id, data) => api(`/admin/leads/${id}`, { method: 'PATCH', body: data }),
  remove: (id) => api(`/admin/leads/${id}`, { method: 'DELETE' }),
  /** Downloads the enquiries (optionally filtered) as a CSV file. */
  exportCsv: async (params) => {
    let res;
    try {
      res = await fetch(`${API_URL}/admin/leads/export.csv${qs(params)}`, {
        headers: { Authorization: `Bearer ${tokenStore.get()}` },
      });
    } catch {
      throw new ApiError(0, 'Cannot reach the server — is comfortspace-backend running?');
    }
    if (!res.ok) {
      if (res.status === 401) onUnauthorized();
      throw new ApiError(res.status, `Export failed (${res.status})`);
    }
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a');
    a.href = url;
    a.download = (res.headers.get('content-disposition') || '').match(/filename="([^"]+)"/)?.[1] || 'enquiries.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};

export const companyPdfApi = {
  get: () => api('/admin/company-pdf'),
  upload: (file, title) => {
    const form = new FormData();
    form.append('pdf', file);
    if (title) form.append('title', title);
    return api('/admin/company-pdf', { method: 'POST', body: form });
  },
  update: (data) => api('/admin/company-pdf', { method: 'PATCH', body: data }),
  remove: () => api('/admin/company-pdf', { method: 'DELETE' }),
  getFileUrl: () => `${API_URL}/company-pdf/file`,
};
