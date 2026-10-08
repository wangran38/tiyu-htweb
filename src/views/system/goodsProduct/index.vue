<template>
  <div class="app-container">
    <!-- 1. 筛选工具栏 -->
    <div class="filter-container">
      <el-input
        v-model="listQuery.title"
        placeholder="商品名称（支持模糊）"
        style="width: 180px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.shop_id"
        placeholder="商户ID"
        style="width: 110px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.category_id"
        placeholder="分类ID"
        style="width: 110px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />

      <el-select
        v-model="listQuery.status"
        placeholder="商品状态"
        clearable
        style="width: 130px"
        class="filter-item"
      >
        <el-option label="上架" :value="1" />
        <el-option label="下架" :value="2" />
      </el-select>

      <!-- 创建时间段 -->
      <el-date-picker
        v-model="listQuery.dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始时间"
        end-placeholder="结束时间"
        value-format="YYYY-MM-DD"
        style="width: 240px"
        class="filter-item"
      />

      <el-button class="filter-item" type="primary" :icon="Search" @click="handleFilter">
        查找
      </el-button>
      <el-button class="filter-item" type="primary" :icon="Refresh" @click="resetData">
        清空
      </el-button>
    </div>

    <!-- 2. 数据表格 -->
    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column label="ID" prop="id" align="center" width="70" />

      <!-- 商品图片 -->
      <el-table-column label="商品图片" align="center" width="90">
        <template #default="{ row }">
          <el-image
            v-if="row.image_url"
            :src="row.image_url"
            :preview-src-list="[row.image_url]"
            preview-teleported
            fit="cover"
            style="width: 50px; height: 50px; border-radius: 4px"
          />
          <span v-else>—</span>
        </template>
      </el-table-column>

      <el-table-column label="商品名称" prop="title" align="center" min-width="160" show-overflow-tooltip />

      <el-table-column label="商户ID" prop="shop_id" align="center" width="80" />
      <el-table-column label="商户名称" prop="shop_name" align="center" min-width="120" show-overflow-tooltip />
      <el-table-column label="分类ID" prop="category_id" align="center" width="80" />
      <el-table-column label="分类名称" prop="category_name" align="center" min-width="110" show-overflow-tooltip />

      <el-table-column label="售价" align="center" width="100">
        <template #default="{ row }">
          <span style="font-weight: bold; color: #f56c6c;">￥{{ row.price?.toFixed(2) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="原价" align="center" width="100">
        <template #default="{ row }">
          <span v-if="row.original_price">￥{{ row.original_price?.toFixed(2) }}</span>
          <span v-else>—</span>
        </template>
      </el-table-column>

      <el-table-column label="库存" prop="stock" align="center" width="80" />

      <el-table-column label="销量" prop="sales" align="center" width="80" />

      <el-table-column label="商品状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="getStatusTag(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="创建时间" align="center" width="160">
        <template #default="{ row }">
          {{ row.created_at ? formatTime(row.created_at) : '—' }}
        </template>
      </el-table-column>

      <!-- 操作栏 -->
      <el-table-column label="操作" align="center" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="info" size="small" @click="handleDetail(row)">详细</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 3. 分页 -->
    <el-pagination
      v-show="total > 0"
      class="pagination"
      v-model:current-page="listQuery.page"
      v-model:page-size="listQuery.limit"
      :total="total"
      :page-sizes="[10, 20, 30, 50]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="getList"
    />

    <!-- 4. 详细信息查看弹窗 -->
    <el-dialog v-model="detailVisible" title="商品详细信息" width="760px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商品ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ detailData.title || '—' }}</el-descriptions-item>

        <el-descriptions-item label="商户ID">{{ detailData.shop_id }}</el-descriptions-item>
        <el-descriptions-item label="商户名称">{{ detailData.shop_name || '—' }}</el-descriptions-item>

        <el-descriptions-item label="分类ID">{{ detailData.category_id || '—' }}</el-descriptions-item>
        <el-descriptions-item label="分类名称">{{ detailData.category_name || '—' }}</el-descriptions-item>

        <el-descriptions-item label="售价">
          <span style="color: #f56c6c; font-weight: bold;">￥{{ detailData.price?.toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="原价">{{ detailData.original_price ? '￥' + detailData.original_price.toFixed(2) : '—' }}</el-descriptions-item>

        <el-descriptions-item label="库存">{{ detailData.stock ?? '—' }}</el-descriptions-item>
        <el-descriptions-item label="销量">{{ detailData.sales ?? '—' }}</el-descriptions-item>

        <el-descriptions-item label="商品状态">
          <el-tag :type="getStatusTag(detailData.status)">{{ getStatusText(detailData.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="排序权重">{{ detailData.sort ?? '—' }}</el-descriptions-item>

        <el-descriptions-item label="商品图片" :span="2">
          <el-image
            v-if="detailData.image_url"
            :src="detailData.image_url"
            :preview-src-list="[detailData.image_url]"
            preview-teleported
            fit="cover"
            style="width: 120px; height: 120px; border-radius: 4px"
          />
          <span v-else>—</span>
        </el-descriptions-item>

        <el-descriptions-item label="商品描述" :span="2">{{ detailData.description || '—' }}</el-descriptions-item>

        <el-descriptions-item label="创建时间" :span="2">{{ formatTime(detailData.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间" :span="2">{{ formatTime(detailData.updated_at) }}</el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button type="primary" @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { getlist } from '@/api/admin/goodsProduct'

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)

const listQuery = reactive({
  limit: 20,
  page: 1,
  order: '',
  title: undefined as string | undefined,
  shop_id: undefined as number | undefined,
  category_id: undefined as number | undefined,
  status: undefined as number | undefined,
  dateRange: [] as string[],
})

const detailVisible = ref(false)
const detailData = ref<any>({})

const formatTime = (ts: any) => {
  if (!ts) return '—'
  let d: Date
  if (typeof ts === 'number') {
    d = ts > 1e12 ? new Date(ts) : new Date(ts * 1000)
  } else {
    d = new Date(ts)
  }
  if (isNaN(d.getTime())) return '—'
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const getStatusTag = (status: number) => {
  const map: Record<number, string> = { 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 1: '上架', 2: '下架' }
  return map[status] || '未知'
}

const getList = () => {
  listLoading.value = true
  const params: any = {}

  params.limit = listQuery.limit
  params.page = listQuery.page
  if (listQuery.order) params.order = listQuery.order

  params.status = (listQuery.status !== undefined && listQuery.status !== null && listQuery.status !== 0)
    ? Number(listQuery.status)
    : -1

  if (listQuery.title) params.title = listQuery.title.trim()
  if (listQuery.shop_id) params.shop_id = Number(listQuery.shop_id)
  if (listQuery.category_id) params.category_id = Number(listQuery.category_id)

  if (listQuery.dateRange && listQuery.dateRange.length === 2) {
    params.start_time = listQuery.dateRange[0] + ' 00:00:00'
    params.end_time = listQuery.dateRange[1] + ' 23:59:59'
  }

  getlist(params)
    .then((response: any) => {
      list.value = response.data.list || response.data.listdata || []
      total.value = response.data.total || response.data.totalnum || 0
      listLoading.value = false
    })
    .catch(() => {
      listLoading.value = false
    })
}

const handleFilter = () => {
  listQuery.page = 1
  getList()
}

const handleSizeChange = (val: number) => {
  listQuery.limit = val
  listQuery.page = 1
  getList()
}

const resetData = () => {
  listQuery.limit = 20
  listQuery.page = 1
  listQuery.order = ''
  listQuery.title = undefined
  listQuery.shop_id = undefined
  listQuery.category_id = undefined
  listQuery.status = undefined
  listQuery.dateRange = []
  getList()
}

const handleDetail = (row: any) => {
  detailData.value = { ...row }
  detailVisible.value = true
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.app-container {
  padding: 20px;

  .filter-container {
    margin-bottom: 20px;

    .filter-item {
      margin-right: 10px;
      margin-bottom: 10px;
    }
  }

  .pagination {
    margin-top: 20px;
    justify-content: center;
  }
}
</style>
