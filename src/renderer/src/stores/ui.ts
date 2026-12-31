import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Page, Platform } from '../../../shared/types'

export type Dialog =
  | { type: 'add-tool' }
  | { type: 'shortcuts' }
  | { type: 'sudo'; id: string; action: 'start' | 'stop' }
  | { type: 'edit' | 'logs' | 'delete' | 'approve'; id: string }

interface UiState {
  page: Page
  /** Kept open with a button. When false it is a strip of icons that opens on hover. */
  sidebarOpen: boolean
  platformFilter: Platform | 'all'
  dialog: Dialog | null
  setPage: (page: Page) => void
  setSidebarOpen: (open: boolean) => void
  setPlatformFilter: (filter: Platform | 'all') => void
  openDialog: (dialog: Dialog) => void
  closeDialog: () => void
}

const wide = () => window.matchMedia('(min-width: 64rem)').matches

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      page: 'quick-launch',
      sidebarOpen: false,
      platformFilter: 'all',
      dialog: null,
      // On narrow windows the sidebar covers the page, so choosing a page closes it.
      setPage: (page) => set((state) => ({ page, sidebarOpen: wide() && state.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setPlatformFilter: (platformFilter) => set({ platformFilter }),
      openDialog: (dialog) => set({ dialog }),
      closeDialog: () => set({ dialog: null })
    }),
    // Remembered on this device between starts. Only the sidebar: the rest starts fresh.
    { name: 'ui', partialize: (state) => ({ sidebarOpen: state.sidebarOpen }) }
  )
)
