<template>
  <div class="icon-select">
    <el-input
      :model-value="currentIcon"
      :placeholder="placeholder"
      readonly
      @click="handleOpen"
    >
      <template #prefix>
        <el-icon v-if="isElementIcon(currentIcon)">
          <component :is="currentIcon" />
        </el-icon>
      </template>
      <template #append>
        <el-button :icon="Grid" @click="handleOpen">选择图标</el-button>
      </template>
    </el-input>

    <el-dialog
      v-model="visible"
      title="选择图标（Element Plus 官方图标）"
      width="820px"
      append-to-body
      destroy-on-close
    >
      <el-input
        v-model="keyword"
        placeholder="输入图标名称搜索，如 Search、Edit"
        clearable
        :prefix-icon="Search"
        style="margin-bottom: 12px"
      />

      <div v-if="filteredIcons.length" class="icon-grid">
        <div
          v-for="name in filteredIcons"
          :key="name"
          class="icon-item"
          :class="{ active: name === currentIcon }"
          :title="name"
          @click="handleSelect(name)"
        >
          <el-icon :size="22"><component :is="name" /></el-icon>
          <span class="icon-name">{{ name }}</span>
        </div>
      </div>
      <el-empty v-else description="没有匹配的图标" />

      <template #footer>
        <el-button type="danger" plain @click="handleClear">清除图标</el-button>
        <el-button @click="visible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { Grid, Search } from '@element-plus/icons-vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
  }>(),
  {
    modelValue: '',
    placeholder: '点击选择图标',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const visible = ref(false)
const keyword = ref('')

const currentIcon = computed(() => props.modelValue || '')

// 仅保留合法的图标组件名（过滤掉 default 等非图标导出）
const allIcons = Object.keys(ElementPlusIconsVue).filter((name) => /^[A-Z]/.test(name))

const filteredIcons = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return allIcons
  return allIcons.filter((name) => name.toLowerCase().includes(kw))
})

const isElementIcon = (name?: string) => !!name && allIcons.includes(name)

const handleOpen = () => {
  visible.value = true
}

const handleSelect = (name: string) => {
  emit('update:modelValue', name)
  visible.value = false
}

const handleClear = () => {
  emit('update:modelValue', '')
  visible.value = false
}
</script>

<style scoped>
.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
  gap: 8px;
  max-height: 400px;
  overflow-y: auto;
  padding-right: 4px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 4px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.icon-item:hover {
  border-color: #409eff;
  color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.icon-item.active {
  border-color: #409eff;
  color: #409eff;
  background: #ecf5ff;
}

.icon-name {
  font-size: 12px;
  line-height: 1.2;
  color: #909399;
  text-align: center;
  word-break: break-all;
}

.icon-item:hover .icon-name,
.icon-item.active .icon-name {
  color: currentColor;
}
</style>