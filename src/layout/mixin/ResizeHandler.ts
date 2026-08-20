import { onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store/modules/app'

// refer to Bootstrap's responsive design
const WIDTH = 992

/**
 * Responsive sidebar/device handler.
 *
 * - On mount: if the viewport is mobile, switch device to 'mobile' and
 *   collapse the sidebar (without animation).
 * - On window resize: recompute device; collapse sidebar when going mobile.
 * - On route change while mobile & sidebar open: close the sidebar.
 */
export function useResizeHandler() {
  const appStore = useAppStore()
  const route = useRoute()

  function isMobile(): boolean {
    const rect = document.body.getBoundingClientRect()
    return rect.width - 1 < WIDTH
  }

  function resizeHandler() {
    if (document.hidden) return
    const mobile = isMobile()
    appStore.toggleDevice(mobile ? 'mobile' : 'desktop')
    if (mobile) {
      appStore.closeSideBar(true)
    }
  }

  watch(
    () => route.path,
    () => {
      if (appStore.device === 'mobile' && appStore.sidebar.opened) {
        appStore.closeSideBar(false)
      }
    },
  )

  onMounted(() => {
    if (isMobile()) {
      appStore.toggleDevice('mobile')
      appStore.closeSideBar(true)
    }
    window.addEventListener('resize', resizeHandler)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', resizeHandler)
  })
}
