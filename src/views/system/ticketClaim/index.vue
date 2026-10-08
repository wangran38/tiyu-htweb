<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.keyword"
        placeholder="票根编号/核验码"
        clearable
        style="width: 220px"
        @keyup.enter="handleFilter"
      />
      <el-select v-model="listQuery.status" placeholder="核验状态" clearable style="width: 140px">
        <el-option label="核验成功" value="success" />
        <el-option label="核验失败" value="failed" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="handleFilter">查找</el-button>
      <el-button :icon="Refresh" @click="handleReset">清空</el-button>
    </div>

    <el-table v-loading="loading" :data="list" border fit style="width: 100%; margin-top: 16px">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="ticket_no" label="票根编号" min-width="180" show-overflow-tooltip />
      <el-table-column prop="claim_code" label="防伪码" min-width="180" show-overflow-tooltip />
      <el-table-column prop="username" label="核验用户" width="140" />
      <el-table-column prop="status" label="核验状态" width="110">
        <template #default="{ row }">
          <el-tag :type="row.status === 'success' || row.status === 1 ? 'success' : 'danger'">
            {{ row.status === 'success' || row.status === 1 ? '核验成功' : '核验失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="ip" label="核验 IP" width="150" />
      <el-table-column prop="created_at" label="核验时间" width="180" />
      <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
    </el-table>

    <el-pagination
      v-show="total > 0"
      v-model:current-page="listQuery.page"
      v-model:page-size="listQuery.limit"
      class="pagination"
      :page-sizes="[10, 20, 30, 50]"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="getList"
      @current-change="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Refresh, Search } from '@element-plus/icons-vue'
import { getTicketClaimList } from '@/api/admin/ticketClaim'

const list = ref<any[]>([])
const total = ref(0)
const loading = ref(false)
const listQuery = reactive({ page: 1, limit: 20, keyword: '', status: '' })

const getList = async () => {
  loading.value = true
  try {
    const response = await getTicketClaimList(listQuery)
    list.value = response.data?.listdata || []
    total.value = response.data?.totalnum || 0
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  listQuery.page = 1
  getList()
}

const handleReset = () => {
  listQuery.keyword = ''
  listQuery.status = ''
  handleFilter()
}

onMounted(getList)
</script>

<style scoped>
.filter-container { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.pagination { margin-top: 16px; }
</style>
