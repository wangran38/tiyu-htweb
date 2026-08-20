<template>
  <span>
    <svg-icon v-if="icon" :icon-class="icon" class="sub-el-icon" />
    <span v-if="title">{{ title }}</span>
  </span>
</template>

<script setup lang="ts">
defineProps<{
  icon?: string
  title?: string
}>()
</script>

<style scoped>
.sub-el-icon {
  color: currentColor;
  width: 1em;
  height: 1em;
}
</style>
