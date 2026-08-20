<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <div style="padding: 24px;">
    <h1>tiyu-htweb</h1>
    <p>Vue3 + Vite + Element Plus 起手式</p>
    <el-button type="primary" @click="count++">
      点击 {{ count }}
    </el-button>
  </div>
</template>
