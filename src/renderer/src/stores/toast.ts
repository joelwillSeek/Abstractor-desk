import { create } from 'zustand'

interface ToastState {
  toast: { id: number; message: string; icon: string } | null
  show: (message: string, icon?: string) => void
  clear: () => void
}

export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  show: (message, icon = 'info') => set({ toast: { id: Date.now(), message, icon } }),
  clear: () => set({ toast: null })
}))
