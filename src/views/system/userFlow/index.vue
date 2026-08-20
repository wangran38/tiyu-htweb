<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input v-model="listQuery.username" placeholder="会员用户名" style="width: 200px;" clearable @keyup.enter="handleFilter" />
      <el-input-number v-model="listQuery.user_id" placeholder="会员 ID" :min="0" controls-position="right" style="width: 160px;" />
      <el-select v-model="listQuery.type" placeholder="类型" clearable style="width: 140px;">
        <el-option label="积分" value="point" />
        <el-option label="等级" value="level" />
        <el-option label="状态" value="status" />
      </el-select>
      <el-button type="primary" @click="handleFilter">查找</el-button>
      <el-button @click="handleReset">清空</el-button>
    </div>

    <el-table :data="list" border style="width: 100%; margin-top: 16px;">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="user_id" label="会员 ID" width="100" />
      <el-table-column prop="username" label="会员用户名" width="140" />
      <el-table-column prop="type" label="类型" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.type === 'point'" type="warning">积分</el-tag>
          <el-tag v-else-if="row.type === 'level'" type="primary">等级</el-tag>
          <el-tag v-else-if="row.type === 'status'" type="info">状态</el-tag>
          <el-tag v-else>{{ row.type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="change" label="变化量" width="100">
        <template #default="{ row }">
          <span :style="{ color: row.change > 0 ? '#67c23a' : '#f56c6c' }">
            {{ row.change > 0 ? '+' : '' }}{{ row.change }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="before" label="变化前" width="100" />
      <el-table-column prop="after" label="变化后" width="100" />
      <el-table-column prop="reason" label="原因" min-width="200" show-overflow-tooltip />
      <el-table-column prop="operator" label="操作人" width="120" />
      <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
      <el-table-column prop="created_at" label="时间" width="180">
        <template #default="{ row }">
          {{ formatTime(row.created_at) }}
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        v-show="total > 0"
        v-model:current-page="listQuery.page"
        v-model:page-size="listQuery.limit"
        :page-sizes="[10, 20, 30, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="getList"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getUserFlowlist } from '@/api/admin/userFlow'

const list = ref<any[]>([])
const total = ref(0)
const listQuery = reactive({
  page: 1,
  limit: 20,
  user_id: 0,
  username: '',
  type: '',
  sort: '-id'
})

const formatTime = (t: any) => {
  if (!t) return '—'
  const d = new Date(t)
  if (isNaN(d.getTime())) return '—'
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const getList = async () => {
  const res = await getUserFlowlist(listQuery)
  list.value = res.data.listdata || []
  total.value = res.data.totalnum || 0
}

const handleFilter = () => {
  listQuery.page = 1
  getList()
}

const handleReset = () => {
  listQuery.user_id = 0
  listQuery.username = ''
  listQuery.type = ''
  handleFilter()
}

const handleSizeChange = (size: number) => {
  listQuery.limit = size
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
