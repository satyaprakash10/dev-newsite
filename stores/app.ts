import { defineStore } from 'pinia'
import type { Theme } from '~/types'

export const useAppStore = defineStore('app', {
  state: () => ({
    theme: 'light' as Theme,
    sidebarOpen: false,
  }),

  getters: {
    isSidebarOpen: (state) => state.sidebarOpen,
  },

  actions: {
    setTheme(theme: Theme) {
      this.theme = theme
    },
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
    },
  },
})
