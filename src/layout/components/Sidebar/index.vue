<template>
  <div :class="{ 'has-logo': showLogo }">
    <logo v-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="menuBg"
        :text-color="menuText"
        :active-text-color="menuActiveText"
        :collapse-transition="false"
        mode="vertical"
      >
        <sidebar-item
          v-for="route in routes"
          :key="route.path"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMenu, ElScrollbar } from 'element-plus'
import { useAppStore } from '@/store/modules/app'
import { usePermissionStore } from '@/store/modules/permission'
import { useSettingsStore } from '@/store/modules/settings'
import SidebarItem from './SidebarItem.vue'
import Logo from './Logo.vue'

interface MetaLike {
  title?: string
  icon?: string
  hidden?: boolean
  activeMenu?: string
}

const appStore = useAppStore()
const permissionStore = usePermissionStore()
const settingsStore = useSettingsStore()
const route = useRoute()

const routes = computed(() => permissionStore.routes)
const isCollapse = computed(() => !appStore.sidebar.opened)
const showLogo = computed(() => settingsStore.sidebarLogo)

const activeMenu = computed(() => {
  const meta = route.meta as unknown as MetaLike | undefined
  if (meta?.activeMenu) return meta.activeMenu
  return route.path
})

// menu colors must mirror the SCSS $ variables in styles/variables.scss
const menuBg = '#304156'
const menuText = '#bfcbd9'
const menuActiveText = '#409eff'
</script>
