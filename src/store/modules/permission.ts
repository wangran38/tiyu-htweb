import { defineStore } from 'pinia'
import type { RouteRecordRaw } from 'vue-router'
import { constantRoutes, asyncRoutes } from '@/router'
import { getMenu } from '@/api/admin/menu'
import Layout from '@/layout/index.vue'

// Vite 动态加载 src/views 下所有 .vue，替代旧 webpack 的 require
const modules = import.meta.glob('/src/views/**/*.vue')

// component 形如 "system/admin/index" 或 "system/group" → 解析到对应懒加载组件
function loadView(component: string) {
  // 先按字面拼接，再回退尝试 /index.vue（适配后端 component 字段缺省 index 的情况）
  const direct = `/src/views/${component}.vue`
  if (modules[direct]) return modules[direct]
  const asIndex = `/src/views/${component}/index.vue`
  if (modules[asIndex]) return modules[asIndex]
  return () => import('@/views/404.vue')
}

interface MenuItem {
  pathname: string
  title: string
  component: string
  icon?: string
  Children?: MenuItem[]
}

// 把后端菜单数据拼装成路由
function generaMenu(routes: RouteRecordRaw[], data: MenuItem[]) {
  data.forEach((item) => {
    const menu = {
      path: item.pathname,
      name: item.title,
      component: item.component === '' ? Layout : loadView(item.component),
      children: [] as RouteRecordRaw[],
      meta: { title: item.title, icon: item.icon || '' },
    } as RouteRecordRaw
    if (item.Children && item.Children.length) {
      generaMenu(menu.children as RouteRecordRaw[], item.Children)
    }
    routes.push(menu)
  })
  return routes
}

export const usePermissionStore = defineStore('permission', {
  state: () => ({
    routes: [] as RouteRecordRaw[],
    addRoutes: [] as RouteRecordRaw[],
  }),
  actions: {
    async generateRoutes(token: string) {
      const res = await getMenu({ token })
      const menuData: MenuItem[] = (res.data || []) as MenuItem[]
      const tempAsyncRoutes: RouteRecordRaw[] = [...asyncRoutes]
      const accessedRoutes = generaMenu(tempAsyncRoutes, menuData)
      this.addRoutes = accessedRoutes
      this.routes = constantRoutes.concat(accessedRoutes)
      return accessedRoutes
    },
  },
})
