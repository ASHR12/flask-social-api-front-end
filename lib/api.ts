import { useAuthStore } from './auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:5000'

type ApiResponse<T> = {
  success: boolean
  status_code: number
  message?: string
  data: T
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  auth = false
): Promise<T> {
  const url = `${BASE_URL}${path}`
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }

  if (auth) {
    const { accessToken } = useAuthStore.getState()
    if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`
  }

  const resp = await fetch(url, { ...options, headers })
  const contentType = resp.headers.get('content-type') || ''
  const isJSON = contentType.includes('application/json')
  const body = isJSON ? await resp.json() : null

  if (!resp.ok) {
    const msg = body?.message || body?.error || resp.statusText
    throw new Error(msg)
  }

  // Most endpoints return standardized success wrapper
  if (body && typeof body === 'object' && 'data' in body) {
    return (body as ApiResponse<T>).data
  }

  return body as T
}

export const api = {
  // Auth
  register: (payload: {
    username: string
    email: string
    password: string
    bio?: string
    avatar_url?: string
  }) =>
    apiFetch<{ access_token: string; refresh_token: string; user: any }>(
      `/api/auth/register`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  login: (payload: { username: string; password: string }) =>
    apiFetch<{ access_token: string; refresh_token: string; user: any }>(
      `/api/auth/login`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  me: () => apiFetch<any>(`/api/auth/me`, { method: 'GET' }, true),
  logout: () => apiFetch<unknown>(`/api/auth/logout`, { method: 'POST' }, true),
  refresh: () => {
    const { refreshToken } = useAuthStore.getState()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (refreshToken) headers['Authorization'] = `Bearer ${refreshToken}`
    return apiFetch<{ access_token: string }>(`/api/auth/refresh`, {
      method: 'POST',
      headers,
    })
  },

  // Posts
  listPosts: (
    params: {
      page?: number
      per_page?: number
      sort_by?: 'timestamp' | 'likes'
      order?: 'asc' | 'desc'
      user_id?: number
    } = {}
  ) => {
    const q = new URLSearchParams()
    if (params.page) q.set('page', String(params.page))
    if (params.per_page) q.set('per_page', String(params.per_page))
    if (params.sort_by) q.set('sort_by', params.sort_by)
    if (params.order) q.set('order', params.order)
    if (params.user_id) q.set('user_id', String(params.user_id))
    const qs = q.toString() ? `?${q.toString()}` : ''
    return apiFetch<any>(`/api/posts${qs}`)
  },
  createPost: (payload: {
    title: string
    content: string
    image_url?: string | null
  }) =>
    apiFetch<any>(
      `/api/posts`,
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  getPost: (id: number) => apiFetch<any>(`/api/posts/${id}`),
  updatePost: (
    id: number,
    payload: Partial<{
      title: string
      content: string
      image_url?: string | null
    }>
  ) =>
    apiFetch<any>(
      `/api/posts/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deletePost: (id: number) =>
    apiFetch<any>(`/api/posts/${id}`, { method: 'DELETE' }, true),
  like: (id: number) =>
    apiFetch<any>(`/api/posts/${id}/like`, { method: 'POST' }, true),
  unlike: (id: number) =>
    apiFetch<any>(`/api/posts/${id}/unlike`, { method: 'POST' }, true),
  comments: (id: number, params: { page?: number; per_page?: number } = {}) => {
    const q = new URLSearchParams()
    if (params.page) q.set('page', String(params.page))
    if (params.per_page) q.set('per_page', String(params.per_page))
    const qs = q.toString() ? `?${q.toString()}` : ''
    return apiFetch<any>(`/api/posts/${id}/comments${qs}`)
  },
  addComment: (id: number, payload: { content: string }) =>
    apiFetch<any>(
      `/api/posts/${id}/comments`,
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  feed: (params: { page?: number; per_page?: number } = {}) => {
    const q = new URLSearchParams()
    if (params.page) q.set('page', String(params.page))
    if (params.per_page) q.set('per_page', String(params.per_page))
    const qs = q.toString() ? `?${q.toString()}` : ''
    return apiFetch<any>(`/api/posts/feed${qs}`, { method: 'GET' }, true)
  },

  // Users
  userProfile: (id: number) => apiFetch<any>(`/api/users/${id}`),
  updateProfile: (
    id: number,
    payload: Partial<{ bio: string; avatar_url: string }>
  ) =>
    apiFetch<any>(
      `/api/users/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  follow: (id: number) =>
    apiFetch<any>(`/api/users/${id}/follow`, { method: 'POST' }, true),
  unfollow: (id: number) =>
    apiFetch<any>(`/api/users/${id}/unfollow`, { method: 'POST' }, true),
  followers: (
    id: number,
    params: { page?: number; per_page?: number } = {}
  ) => {
    const q = new URLSearchParams()
    if (params.page) q.set('page', String(params.page))
    if (params.per_page) q.set('per_page', String(params.per_page))
    const qs = q.toString() ? `?${q.toString()}` : ''
    return apiFetch<any>(`/api/users/${id}/followers${qs}`)
  },
  following: (
    id: number,
    params: { page?: number; per_page?: number } = {}
  ) => {
    const q = new URLSearchParams()
    if (params.page) q.set('page', String(params.page))
    if (params.per_page) q.set('per_page', String(params.per_page))
    const qs = q.toString() ? `?${q.toString()}` : ''
    return apiFetch<any>(`/api/users/${id}/following${qs}`)
  },
  searchUsers: (q: string, page = 1, per_page = 20) =>
    apiFetch<any>(
      `/api/users/search?q=${encodeURIComponent(
        q
      )}&page=${page}&per_page=${per_page}`
    ),
}
