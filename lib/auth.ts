import { create } from 'zustand'

export type User = {
  id: number
  username: string
  email: string
  bio?: string
  avatar_url?: string
  followers_count?: number
  following_count?: number
  posts_count?: number
  is_verified?: boolean
  is_admin?: boolean
}

type AuthState = {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  setAuth: (u: User, access: string, refresh?: string | null) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  setAuth: (u, access, refresh = null) => {
    localStorage.setItem('accessToken', access)
    if (refresh) localStorage.setItem('refreshToken', refresh)
    localStorage.setItem('user', JSON.stringify(u))
    set({ user: u, accessToken: access, refreshToken: refresh })
  },
  logout: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    set({ user: null, accessToken: null, refreshToken: null })
  },
  hydrate: () => {
    if (typeof window === 'undefined') return
    const access = localStorage.getItem('accessToken')
    const refresh = localStorage.getItem('refreshToken')
    const userStr = localStorage.getItem('user')
    try {
      const u = userStr ? (JSON.parse(userStr) as User) : null
      set({ user: u, accessToken: access, refreshToken: refresh })
    } catch {
      // ignore
    }
  },
}))
