<template>
  <div class="dashboard-container">
    <el-card class="welcome-card" shadow="never">
      <div class="dashboard-text">Dashboard</div>
      <div class="welcome-text">欢迎使用管理系统</div>
      <div v-if="userStore.name" class="user-text">当前用户：{{ userStore.name }}</div>
    </el-card>

    <el-row :gutter="20" class="stat-row">
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-title">管理员</div>
          <div class="stat-value">--</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-title">用户组</div>
          <div class="stat-value">--</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-title">菜单规则</div>
          <div class="stat-value">--</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
</script>

<style lang="scss" scoped>
.dashboard-container {
  margin: 30px;

  .welcome-card {
    text-align: center;
    padding: 20px 0;
  }

  .dashboard-text {
    font-size: 30px;
    line-height: 46px;
    color: #303133;
    font-weight: bold;
  }

  .welcome-text {
    font-size: 18px;
    color: #606266;
    margin-top: 10px;
  }

  .user-text {
    font-size: 14px;
    color: #909399;
    margin-top: 10px;
  }

  .stat-row {
    margin-top: 20px;

    .stat-title {
      font-size: 14px;
      color: #909399;
    }

    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #409eff;
      margin-top: 8px;
    }
  }
}
</style>
