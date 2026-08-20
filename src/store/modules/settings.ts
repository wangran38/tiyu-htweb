import { defineStore } from 'pinia'
import defaultSettings from '@/settings'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    ...defaultSettings,
  }),
  actions: {
    changeSetting({ key, value }: { key: string; value: any }) {
      ;(this as any)[key] = value
    },
  },
})
