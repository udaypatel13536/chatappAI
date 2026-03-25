import type { AuthResponse, MessagesResponse, Room, Member } from '../types'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000'

let _token: string | null = null
export function setToken(t: string | null) { _token = t }

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(opts.headers as Record<string, string> || {}),
  }
  if (_token) headers['Authorization'] = `Bearer ${_token}`

  const res = await fetch(`${API}${path}`, { ...opts, headers })

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(body.error || res.statusText)
  }
  return res.json()
}

export const authApi = {
  register: (username: string, password: string, email: string) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, email }),
    }),

  login: (username: string, password: string) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  me: () => request<{ user: import('../types').User }>('/api/auth/me'),
}

export const roomsApi = {
  list: () => request<Room[]>('/api/rooms'),

  create: (name: string, description?: string, isPrivate?: boolean) =>
    request<Room>('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({ name, description, isPrivate }),
    }),

  join: (roomId: string) =>
    request<{ message: string }>(`/api/rooms/${roomId}/join`, {
      method: 'POST',
    }),

  getMembers: (roomId: string) =>
    request<Member[]>(`/api/rooms/${roomId}/members`),

  getOnline: (roomId: string) =>
    request<{ online: string[]; count: number }>(`/api/rooms/${roomId}/online`),
}

export const messagesApi = {
  get: (roomId: string, opts: { before?: string; after?: string; limit?: number } = {}) => {
    const params = new URLSearchParams()
    if (opts.before) params.set('before', opts.before)
    if (opts.after) params.set('after', opts.after)
    if (opts.limit) params.set('limit', String(opts.limit))
    return request<MessagesResponse>(`/api/rooms/${roomId}/messages?${params}`)
  },

  delete: (roomId: string, msgId: string) =>
    request<{ message: string; id: string }>(
      `/api/rooms/${roomId}/messages/${msgId}`,
      { method: 'DELETE' }
    ),
}
