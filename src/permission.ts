import router from '@/router'
import { useUserStore } from '@/store/modules/user'
import { usePermissionStore } from '@/store/modules/permission'
import { getToken } from '@/utils/auth'
import getPageTitle from '@/utils/get-page-title'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login']

// 注意：移除了第三个参数 next，符合 Vue Router 4 规范
router.beforeEach(async (to) => {
  NProgress.start()
  document.title = getPageTitle(to.meta?.title as string | undefined)

  const hasToken = getToken()

  if (hasToken) {
    if (to.path === '/login') {
      NProgress.done()
      return '/' // 已登录状态访问登录页，重定向到首页
    } else {
      const userStore = useUserStore()
      if (userStore.name) {
        return true // 已获取用户信息，直接放行
      } else {
        try {
          await userStore.getInfo()
          const permissionStore = usePermissionStore()
          const accessRoutes = await permissionStore.generateRoutes(userStore.token)

          // 动态注册路由节点
          accessRoutes.forEach((r) => router.addRoute(r))

          // 重新触发路由匹配，确保刚添加的动态路由生效
          return { ...to, replace: true }
        } catch (error) {
          userStore.resetToken()
          NProgress.done()
          return `/login?redirect=${to.path}`
        }
      }
    }
  } else {
    if (whiteList.includes(to.path)) {
      return true // 白名单路由直接放行
    } else {
      NProgress.done()
      return `/login?redirect=${to.path}` // 未登录跳转至登录页
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})