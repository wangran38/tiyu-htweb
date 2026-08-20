<template>
  <div class="editor-wrapper">
    <QuillEditor
      v-model:content="content"
      :options="options"
      style="height: 320px"
      content-type="html"
      @update:content="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void
}>()

const content = ref(props.modelValue || '')

const options = {
  placeholder: '请输入比赛规则',
  modules: {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ header: 1 }, { header: 2 }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ script: 'sub' }, { script: 'super' }],
      [{ indent: '-1' }, { indent: '+1' }],
      [{ direction: 'rtl' }],
      [{ size: ['small', false, 'large', 'huge'] }],
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      [{ color: [] }, { background: [] }],
      [{ font: [] }],
      [{ align: [] }],
      ['clean'],
      ['link', 'image', 'video'],
    ],
  },
}

watch(
  () => props.modelValue,
  (val) => {
    if (val !== content.value) {
      content.value = val || ''
    }
  }
)

const handleChange = (val: string) => {
  emit('update:modelValue', val || '')
}

defineExpose({
  clear: () => {
    content.value = ''
  },
})
</script>

<style lang="scss" scoped>
.editor-wrapper {
  :deep(.ql-container) {
    min-height: 240px;
  }
}
</style>
