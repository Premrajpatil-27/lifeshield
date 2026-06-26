// src/lib/api.ts
// Central API client — all backend calls go through here

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('lifeshield_token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'API Error');
  return data;
}

// ── Auth ──────────────────────────────────────────────────────
export const auth = {
  register: (body: { name: string; phone: string; password: string; bloodGroup?: string; city?: string }) =>
    request<{ success: boolean; token: string; user: any }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  login: (body: { phone: string; password: string }) =>
    request<{ success: boolean; token: string; user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  me: () => request<{ success: boolean; user: any }>('/auth/me'),
};

// ── Profile ───────────────────────────────────────────────────
export const profile = {
  get: () => request<{ success: boolean; user: any; stats: any }>('/profile'),
  update: (body: any) => request<{ success: boolean; user: any }>('/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    request<{ success: boolean; message: string }>('/profile/change-password', { method: 'PUT', body: JSON.stringify(body) }),
};

// ── Family ────────────────────────────────────────────────────
export const family = {
  list: () => request<{ success: boolean; members: any[] }>('/family'),
  add: (body: any) => request<{ success: boolean; member: any }>('/family', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: any) => request<{ success: boolean; member: any }>(`/family/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id: string) => request<{ success: boolean; message: string }>(`/family/${id}`, { method: 'DELETE' }),
};

// ── Documents ─────────────────────────────────────────────────
export const documents = {
  list: () => request<{ success: boolean; documents: any[] }>('/documents'),
  upload: (formData: FormData) => {
    const token = getToken();
    return fetch(`${BASE_URL}/documents`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(r => r.json());
  },
  remove: (id: string) => request<{ success: boolean; message: string }>(`/documents/${id}`, { method: 'DELETE' }),
};

// ── Emergency ─────────────────────────────────────────────────
export const emergency = {
  hospitals: (type?: string) => request<{ success: boolean; hospitals: any[] }>(`/emergency/hospitals${type ? `?type=${type}` : ''}`),
  doctors: (params?: { hospitalId?: number; specialty?: string }) => {
    const qs = new URLSearchParams();
    if (params?.hospitalId) qs.set('hospitalId', String(params.hospitalId));
    if (params?.specialty) qs.set('specialty', params.specialty);
    const q = qs.toString();
    return request<{ success: boolean; doctors: any[] }>(`/emergency/doctors${q ? `?${q}` : ''}`);
  },
  medicalColleges: () => request<{ success: boolean; colleges: any[] }>('/emergency/medical-colleges'),
  sosNumbers: () => request<{ success: boolean; numbers: any[] }>('/emergency/sos-numbers'),
  shareLocation: (body: { lat: number; lng: number; accuracy?: number }) =>
    request<{ success: boolean; message: string; location: any }>('/emergency/share-location', { method: 'POST', body: JSON.stringify(body) }),
  notifyFamily: (body: { message?: string; lat?: number; lng?: number }) =>
    request<{ success: boolean; message: string; notifiedCount: number }>('/emergency/notify-family', { method: 'POST', body: JSON.stringify(body) }),
};

// ── Health ────────────────────────────────────────────────────
export const health = {
  listReports: () => request<{ success: boolean; reports: any[] }>('/health/reports'),
  uploadReport: (formData: FormData) => {
    const token = getToken();
    return fetch(`${BASE_URL}/health/reports`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(r => r.json());
  },
  analyzeReport: (id: string) => request<{ success: boolean; analysis: string; report: any }>(`/health/reports/${id}/analyze`, { method: 'POST' }),
  deleteReport: (id: string) => request<{ success: boolean; message: string }>(`/health/reports/${id}`, { method: 'DELETE' }),
};

// ── Community ─────────────────────────────────────────────────
export const community = {
  donors: (blood?: string) => request<{ success: boolean; donors: any[] }>(`/community/donors${blood ? `?blood=${blood}` : ''}`),
  registerDonor: (body: { blood: string; city?: string; area?: string }) =>
    request<{ success: boolean; donor: any }>('/community/donors', { method: 'POST', body: JSON.stringify(body) }),
  toggleAvailability: (available: boolean) =>
    request<{ success: boolean; donor: any }>('/community/donors/availability', { method: 'PATCH', body: JSON.stringify({ available }) }),
  requests: () => request<{ success: boolean; requests: any[] }>('/community/requests'),
  postRequest: (body: { blood: string; contact: string; hospital?: string; units?: number; message?: string }) =>
    request<{ success: boolean; request: any }>('/community/requests', { method: 'POST', body: JSON.stringify(body) }),
  events: () => request<{ success: boolean; events: any[] }>('/community/events'),
  attendEvent: (id: string) => request<{ success: boolean; attending: boolean; attendeeCount: number }>(`/community/events/${id}/attend`, { method: 'POST' }),
};

// ── Notices (Nashik Mahanagar Palika) ───────────────────────────
export const notices = {
  list: (params?: { type?: string; area?: string }) => {
    const qs = new URLSearchParams();
    if (params?.type) qs.set('type', params.type);
    if (params?.area) qs.set('area', params.area);
    const q = qs.toString();
    return request<{ success: boolean; notices: any[] }>(`/notices${q ? `?${q}` : ''}`);
  },
  create: (body: { type: string; title: string; description?: string; area: string; ward?: string; startDate: string; endDate?: string; severity?: string }) =>
    request<{ success: boolean; notice: any }>('/notices', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: any) => request<{ success: boolean; notice: any }>(`/notices/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id: string) => request<{ success: boolean; message: string }>(`/notices/${id}`, { method: 'DELETE' }),
  deactivate: (id: string) => request<{ success: boolean; notice: any }>(`/notices/${id}/deactivate`, { method: 'PATCH' }),
};

// ── Token helpers ─────────────────────────────────────────────
export const setToken = (token: string) => localStorage.setItem('lifeshield_token', token);
export const clearToken = () => localStorage.removeItem('lifeshield_token');
export const isLoggedIn = () => !!getToken();
