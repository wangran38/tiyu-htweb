import { defineStore } from 'pinia'
import Cookies from 'js-cookie'

const sidebarStatus = Cookies.get('sidebarStatus') || '1'

export const useAppStore = defineStore('app', {
  state: () => ({
    sidebar: {
      opened: sidebarStatus === '1',
      withoutAnimation: false,
    },
    device: 'desktop' as string,
  }),
  actions: {
    toggleSideBar() {
      this.sidebar.opened = !this.sidebar.opened
      Cookies.set('sidebarStatus', this.sidebar.opened ? '1' : '0')
    },
    closeSideBar(withoutAnimation: boolean) {
      Cookies.set('sidebarStatus', '0')
      this.sidebar.opened = false
      this.sidebar.withoutAnimation = withoutAnimation
    },
    toggleDevice(device: string) {
      this.device = device
    },
  },
})
