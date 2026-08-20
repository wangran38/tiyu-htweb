import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'

export const constantRoutes: RouteRecordRaw[] = [
  { path: '/login', component: () => import('@/views/login/index.vue'), meta: { hidden: true } },
  { path: '/404', component: () => import('@/views/404.vue'), meta: { hidden: true } },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: 'Dashboard', icon: 'dashboard' },
      },
    ],
  },
]

export const asyncRoutes: RouteRecordRaw[] = [
  { path: '/:pathMatch(.*)*', redirect: '/404', meta: { hidden: true } },
]

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: constantRoutes,
})

// 重置路由：移除动态路由，仅保留静态路由
export function resetRouter() {
  const constantNames = new Set<string>()
  const collect = (rs: RouteRecordRaw[]) =>
    rs.forEach((r) => {
      if (r.name) constantNames.add(String(r.name))
      if (r.children) collect(r.children)
    })
  collect(constantRoutes)
  router.getRoutes().forEach((r) => {
    if (r.name && !constantNames.has(String(r.name))) router.removeRoute(r.name)
  })
}

export default router
