<template>
  <span>
    <el-icon v-if="isElementIcon" class="sub-el-icon">
      <component :is="icon" />
    </el-icon>
    <svg-icon v-else-if="icon" :icon-class="icon" class="sub-el-icon" />
    <span v-if="title">{{ title }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const props = defineProps<{
  icon?: string
  title?: string
}>()

// Element Plus 官方图标名集合，用于区分本地 svg 图标与官方图标
const elementIconNames = Object.keys(ElementPlusIconsVue).filter((name) => /^[A-Z]/.test(name))
const isElementIcon = computed(() => !!props.icon && elementIconNames.includes(props.icon))
</script>

<style scoped>
.sub-el-icon {
  color: currentColor;
  width: 1em;
  height: 1em;
}
</style>