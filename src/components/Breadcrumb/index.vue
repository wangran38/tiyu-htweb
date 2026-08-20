<template>
  <el-breadcrumb class="app-breadcrumb" separator="/">
    <transition-group name="breadcrumb">
      <el-breadcrumb-item
        v-for="(item, index) in levelList"
        :key="item.path"
      >
        <span
          v-if="item.redirect === 'noRedirect' || index === levelList.length - 1"
          class="no-redirect"
        >{{ item.title }}</span>
        <a v-else @click.prevent="handleLink(item)">{{ item.title }}</a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { RouteRecordNormalized } from 'vue-router'
import { ElBreadcrumb, ElBreadcrumbItem } from 'element-plus'

interface MetaLike {
  title?: string
  hidden?: boolean
  breadcrumb?: boolean
}

interface BreadcrumbItem {
  path: string
  redirect?: string
  title: string
}

const route = useRoute()
const router = useRouter()

const levelList = computed<BreadcrumbItem[]>(() => {
  const list: BreadcrumbItem[] = route.matched
    .filter((r) => {
      const m = r.meta as unknown as MetaLike | undefined
      return !!m?.title && m.breadcrumb !== false
    })
    .map((r) => ({
      path: r.path,
      redirect: typeof r.redirect === 'string' ? r.redirect : undefined,
      title: (r.meta as unknown as MetaLike).title as string,
    }))

  if (!isDashboard(route.matched[0])) {
    list.unshift({ path: '/dashboard', title: 'Dashboard' })
  }

  return list
})

function isDashboard(r: RouteRecordNormalized | undefined): boolean {
  const name = r?.name
  if (!name) return false
  return String(name).trim().toLowerCase() === 'dashboard'
}

function handleLink(item: BreadcrumbItem) {
  const { redirect, path } = item
  if (redirect) {
    router.push(redirect)
    return
  }
  router.push(path)
}
</script>

<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb {
  display: inline-block;
  font-size: 14px;
  line-height: 50px;
  margin-left: 8px;

  .no-redirect {
    color: #97a8be;
    cursor: text;
  }
}
</style>
