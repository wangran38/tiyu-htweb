<template>
  <div v-if="!isHidden">
    <!-- single visible child (or none): render as a flat menu item -->
    <template v-if="showAsSingle">
      <app-link
        v-if="singleChildMeta"
        :to="resolvePath(singleChild?.path ?? '')"
      >
        <el-menu-item
          :index="resolvePath(singleChild?.path ?? '')"
          :class="{ 'submenu-title-noDropdown': !isNest }"
        >
          <item
            :icon="singleChildMeta.icon || itemMeta?.icon"
            :title="singleChildMeta.title"
          />
        </el-menu-item>
      </app-link>
    </template>

    <!-- multiple visible children: render as a submenu (recursive) -->
    <el-sub-menu v-else :index="resolvePath(item.path)">
      <template #title>
        <item
          v-if="itemMeta"
          :icon="itemMeta.icon"
          :title="itemMeta.title"
        />
      </template>
      <sidebar-item
        v-for="child in visibleChildren"
        :key="child.path"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
      />
    </el-sub-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { ElMenuItem, ElSubMenu } from 'element-plus'
import { isExternal } from '@/utils/validate'
import Item from './Item.vue'
import AppLink from './Link.vue'

interface MetaLike {
  title?: string
  icon?: string
  hidden?: boolean
  activeMenu?: string
  breadcrumb?: boolean
}

const props = withDefaults(
  defineProps<{
    item: RouteRecordRaw
    isNest?: boolean
    basePath?: string
  }>(),
  {
    isNest: false,
    basePath: '',
  },
)

const itemMeta = computed<MetaLike | undefined>(
  () => props.item.meta as unknown as MetaLike | undefined,
)
const isHidden = computed(() => !!itemMeta.value?.hidden)
const alwaysShow = computed(
  () => (props.item as { alwaysShow?: boolean }).alwaysShow === true,
)

// visible (non-hidden) children
const visibleChildren = computed<RouteRecordRaw[]>(
  () =>
    (props.item.children || []).filter((c) => {
      const m = c.meta as unknown as MetaLike | undefined
      return !m?.hidden
    }),
)

// the single child to render flat (mirrors old onlyOneChild logic)
const singleChild = computed<RouteRecordRaw | null>(() => {
  const list = visibleChildren.value
  if (list.length === 1) return list[0]
  if (list.length === 0) {
    // show the parent itself as a leaf
    return { ...props.item, path: '', noShowingChildren: true } as unknown as RouteRecordRaw
  }
  return null
})

const singleChildMeta = computed<MetaLike | undefined>(
  () => singleChild.value?.meta as unknown as MetaLike | undefined,
)

// render flat only when: a single visible child without its own children
// (or parent has no children at all), and not forced to always show submenu
const showAsSingle = computed(() => {
  const child = singleChild.value
  if (!child) return false
  const noGrandChildren =
    !child.children ||
    (child as { noShowingChildren?: boolean }).noShowingChildren
  return noGrandChildren && !alwaysShow.value
})

function resolvePath(routePath: string): string {
  if (isExternal(routePath)) return routePath
  if (isExternal(props.basePath)) return props.basePath
  if (routePath.startsWith('/')) return routePath
  const base = props.basePath.endsWith('/')
    ? props.basePath.slice(0, -1)
    : props.basePath
  return `${base}/${routePath}`
}
</script>
