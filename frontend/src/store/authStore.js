import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authAPI } from '../api/endpoints'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:            null,
      isAuthenticated: false,

      login: async (username, password) => {
        const { data } = await authAPI.login({ username, password })
        localStorage.setItem('access_token',  data.access)
        localStorage.setItem('refresh_token', data.refresh)
        set({ user: data.user, isAuthenticated: true })
        return data
      },

      logout: async () => {
        try {
          const refresh = localStorage.getItem('refresh_token')
          await authAPI.logout(refresh)
        } catch {}
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        set({ user: null, isAuthenticated: false })
      },

      updateUser: (user) => set({ user }),
    }),
    {
      name: 'docmanager-auth',
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    }
  )
)
