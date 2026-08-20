<template>
  <div class="login-container">
    <el-form
      ref="loginFormRef"
      :model="loginForm"
      :rules="loginRules"
      class="login-form"
      autocomplete="on"
      label-position="left"
    >
      <div class="title-container">
        <h3 class="title">体育后台管理系统</h3>
      </div>

      <el-form-item prop="username">
        <span class="svg-container">
          <svg-icon icon-class="user" />
        </span>
        <el-input
          ref="usernameRef"
          v-model="loginForm.username"
          placeholder="请输入用户名"
          name="username"
          type="text"
          tabindex="1"
          autocomplete="on"
        />
      </el-form-item>

      <el-form-item prop="password">
        <span class="svg-container">
          <svg-icon icon-class="password" />
        </span>
        <el-input
          :key="passwordType"
          ref="passwordRef"
          v-model="loginForm.password"
          :type="passwordType"
          placeholder="请输入密码"
          name="password"
          tabindex="2"
          autocomplete="on"
          @keyup.enter="handleLogin"
        />
        <span class="show-pwd" @click="showPwd">
          <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
        </span>
      </el-form-item>

      <el-button
        :loading="loading"
        type="primary"
        class="login-btn"
        @click.prevent="handleLogin"
      >
        登 录
      </el-button>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import { useUserStore } from '@/store/modules/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loginFormRef = ref<FormInstance>()
const usernameRef = ref()
const passwordRef = ref()
const passwordType = ref<'password' | 'text'>('password')
const loading = ref(false)

const loginForm = reactive({
  username: 'admin',
  password: '123456',
})

const validateUsername = (_rule: any, value: string, callback: any) => {
  if (!value || !value.trim()) {
    callback(new Error('请输入正确的用户名'))
  } else {
    callback()
  }
}

const validatePassword = (_rule: any, value: string, callback: any) => {
  if (!value || value.length < 6) {
    callback(new Error('密码不能少于 6 位'))
  } else {
    callback()
  }
}

const loginRules = reactive<Record<string, FormItemRule[]>>({
  username: [{ required: true, trigger: 'blur', validator: validateUsername }],
  password: [{ required: true, trigger: 'blur', validator: validatePassword }],
})

const showPwd = () => {
  passwordType.value = passwordType.value === 'password' ? 'text' : 'password'
  nextTick(() => {
    passwordRef.value?.focus()
  })
}

const handleLogin = () => {
  loginFormRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error('请填写完整登录信息')
      return
    }
    loading.value = true
    userStore
      .login(loginForm)
      .then(() => {
        router.push((route.query.redirect as string) || '/')
        loading.value = false
      })
      .catch(() => {
        loading.value = false
      })
  })
}

onMounted(() => {
  usernameRef.value?.focus()
})
</script>

<style lang="scss">
$bg: #283443;
$light_gray: #fff;
$cursor: #fff;

.login-container {
  // 让 form-item 内部使用 flex 布局，svg-icon 与 input 横向排列
  .el-form-item__content {
    display: flex;
    align-items: center;
  }

  .el-input {
    flex: 1;
    height: 48px;

    // 移除 Element Plus 默认 wrapper 背景/边框/阴影
    .el-input__wrapper {
      background: transparent;
      box-shadow: none;
      padding: 0;
      height: 48px;
    }

    .el-input__inner {
      background: transparent;
      border: 0;
      -webkit-appearance: none;
      border-radius: 0;
      padding: 0 5px 0 5px;
      color: $light_gray;
      height: 48px;
      line-height: 48px;
      caret-color: $cursor;

      &::placeholder {
        color: rgba(255, 255, 255, 0.45);
      }

      &:-webkit-autofill {
        box-shadow: 0 0 0px 1000px $bg inset !important;
        -webkit-text-fill-color: $cursor !important;
      }
    }
  }

  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.04);
    border-radius: 6px;
    color: #454545;
    transition: border-color 0.2s ease;

    &:focus-within {
      border-color: rgba(64, 158, 255, 0.6);
      background: rgba(255, 255, 255, 0.06);
    }
  }
}
</style>

<style lang="scss" scoped>
$bg: #2d3a4b;
$dark_gray: #889aa4;
$light_gray: #eee;

.login-container {
  min-height: 100%;
  width: 100%;
  background: linear-gradient(135deg, #2d3a4b 0%, #1f2d3d 100%);
  overflow: hidden;

  .login-form {
    position: relative;
    width: 460px;
    max-width: 90%;
    padding: 100px 35px 60px;
    margin: 0 auto;
    overflow: hidden;
  }

  .svg-container {
    padding: 6px 5px 6px 15px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
  }

  .title-container {
    position: relative;
    margin-bottom: 36px;

    .title {
      font-size: 26px;
      color: $light_gray;
      margin: 0;
      text-align: center;
      font-weight: 600;
      letter-spacing: 2px;
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 9px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }

  .login-btn {
    width: 100%;
    height: 48px;
    font-size: 16px;
    letter-spacing: 8px;
    border: 0;
    border-radius: 6px;
    margin-top: 8px;
  }
}
</style>
