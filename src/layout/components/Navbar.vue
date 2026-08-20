<template>
  <div class="navbar">
    <hamburger
      :is-active="sidebarOpened"
      class="hamburger-container"
      @toggle-click="appStore.toggleSideBar"
    />

    <breadcrumb class="breadcrumb-container" />

    <div class="right-menu">
      <el-dropdown class="avatar-container" trigger="click" @command="handleCommand">
        <div class="avatar-wrapper">
          <img v-if="userStore.avatar" :src="userStore.avatar" class="user-avatar" />
          <span v-else class="user-avatar-placeholder">{{ avatarText }}</span>
          <el-icon class="caret-bottom"><CaretBottom /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="home">首页</el-dropdown-item>
            <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElDropdown, ElDropdownMenu, ElDropdownItem, ElIcon } from 'element-plus'
import { CaretBottom } from '@element-plus/icons-vue'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import Hamburger from '@/components/Hamburger/index.vue'
import Breadcrumb from '@/components/Breadcrumb/index.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const sidebarOpened = computed(() => appStore.sidebar.opened)
const avatarText = computed(() => userStore.name?.charAt(0) || 'U')

async function handleCommand(command: string | number | object) {
  if (command === 'home') {
    router.push('/')
  } else if (command === 'logout') {
    await userStore.logout()
    router.push('/login')
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;

    &:focus {
      outline: none;
    }

    .avatar-container {
      margin-right: 30px;

      .avatar-wrapper {
        margin-top: 5px;
        position: relative;
        display: flex;
        align-items: center;

        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
        }

        .user-avatar-placeholder {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: #409eff;
          color: #fff;
          font-size: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .caret-bottom {
          cursor: pointer;
          margin-left: 8px;
          font-size: 12px;
        }
      }
    }
  }
}
</style>
