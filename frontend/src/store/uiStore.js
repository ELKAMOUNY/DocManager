import { create } from 'zustand'

export const useUIStore = create((set) => ({
  sidebarActive: 'dashboard',
  setSidebarActive: (page) => set({ sidebarActive: page }),
}))
