import type { Library, LibraryListResponse, Review, User } from '../types/library';

const API_BASE = '/api/v1';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers ?? {}),
    },
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  auth: {
    me: () => request<{ user: User | null }>('/auth/me'),
    login: (payload: { username: string; password: string }) =>
      request<{ user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    register: (payload: { username: string; email: string; password: string }) =>
      request<{ user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),
  },
  libraries: {
    list: (params?: { q?: string; type?: string; openNow?: boolean }) => {
      const qs = new URLSearchParams();
      if (params?.q?.trim()) qs.set('q', params.q.trim());
      if (params?.type && params.type !== 'All') qs.set('type', params.type);
      if (params?.openNow) qs.set('openNow', 'true');
      const query = qs.toString();
      return request<LibraryListResponse>(`/libraries${query ? `?${query}` : ''}`);
    },
    get: (id: string) => request<{ library: Library }>(`/libraries/${id}`),
    create: (formData: FormData) =>
      request<{ library: Library }>('/libraries', {
        method: 'POST',
        body: formData,
      }),
    update: (id: string, formData: FormData) =>
      request<{ library: Library }>(`/libraries/${id}`, {
        method: 'PUT',
        body: formData,
      }),
    remove: (id: string) =>
      request<{ message: string }>(`/libraries/${id}`, { method: 'DELETE' }),
  },
  reviews: {
    create: (libraryId: string, payload: { rating: number; body: string }) =>
      request<{ review: Review }>(`/libraries/${libraryId}/reviews`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    remove: (libraryId: string, reviewId: string) =>
      request<{ message: string }>(`/libraries/${libraryId}/reviews/${reviewId}`, {
        method: 'DELETE',
      }),
  },
};
