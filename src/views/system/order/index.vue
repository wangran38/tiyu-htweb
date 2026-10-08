<template>
  <div class="app-container">
    <!-- 1. 筛选工具栏 -->
    <div class="filter-container">
      <el-input
        v-model="listQuery.order_no"
        placeholder="订单号（支持模糊）"
        style="width: 180px"
        class="filter-item"
        clearable
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.shop_id"
        placeholder="商户ID"
        style="width: 110px"
        class="filter-item"
        clearable
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.user_id"
        placeholder="会员ID"
        style="width: 110px"
        class="filter-item"
        clearable
        @keyup.enter="handleFilter"
      />
      <!-- 【新增】会员名称搜索输入框 -->
      <el-input
        v-model="listQuery.user_name"
        placeholder="会员名称（模糊）"
        style="width: 140px"
        class="filter-item"
        clearable
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.verifier_id"
        placeholder="核销员ID"
        style="width: 110px"
        class="filter-item"
        clearable
        @keyup.enter="handleFilter"
      />

      <el-select
        v-model="listQuery.status"
        placeholder="订单状态"
        clearable
        style="width: 130px"
        class="filter-item"
      >
        <el-option label="待支付" :value="1" />
        <el-option label="待核销" :value="2" />
        <el-option label="已核销" :value="3" />
        <el-option label="已取消" :value="4" />
      </el-select>

      <el-select
        v-model="listQuery.pay_type"
        placeholder="支付模式"
        clearable
        style="width: 130px"
        class="filter-item"
      >
        <el-option label="在线支付" :value="1" />
        <el-option label="当面核销付" :value="2" />
      </el-select>

      <el-select
        v-model="listQuery.payment_method"
        placeholder="支付通道"
        clearable
        style="width: 130px"
        class="filter-item"
      >
        <el-option label="微信" value="wechat" />
        <el-option label="支付宝" value="alipay" />
      </el-select>
      
      <!-- 下单时间段组件 -->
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
      <el-table-column label="订单号" prop="order_no" align="center" width="180" show-overflow-tooltip />
      <el-table-column label="商户ID" prop="shop_id" align="center" width="80" />
      <el-table-column label="商户名称" prop="shop_name" align="center" min-width="130" show-overflow-tooltip />

      <el-table-column label="会员ID" prop="user_id" align="center" width="80" />
      <!-- 【新增】表格会员名称列 -->
      <el-table-column label="会员名称" align="center" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.user_name || row.username || row.nickname || '—' }}
        </template>
      </el-table-column>
      
      <el-table-column label="实付金额" align="center" width="100">
        <template #default="{ row }">
          <span style="font-weight: bold;">￥{{ Number(row.payable_amount || 0).toFixed(2) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="平台抽成(%)" prop="commission_rate" align="center" width="100">
        <template #default="{ row }">
          {{ row.commission_rate ?? 0 }}%
        </template>
      </el-table-column>

      <el-table-column label="平台总扣费" align="center" width="100">
        <template #default="{ row }">
          <span style="color: #e6a23c;">-￥{{ Number(row.total_platform_deduction || 0).toFixed(2) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="商户实际到账" align="center" width="110">
        <template #default="{ row }">
          <span style="color: #67c23a; font-weight: bold;">￥{{ Number(row.merchant_income || 0).toFixed(2) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="支付模式" align="center" width="100">
        <template #default="{ row }">
          {{ getPayTypeText(row.pay_type) }}
        </template>
      </el-table-column>

      <el-table-column label="订单状态" align="center" width="90">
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
    <el-dialog v-model="detailVisible" title="订单全量及财务结算明细" width="760px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单主键ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="订单号">{{ detailData.order_no }}</el-descriptions-item>
        
        <el-descriptions-item label="商户ID">{{ detailData.shop_id }}</el-descriptions-item>
        <el-descriptions-item label="商户名称">{{ detailData.shop_name || '—' }}</el-descriptions-item>

        <el-descriptions-item label="会员ID">{{ detailData.user_id }}</el-descriptions-item>
        <!-- 【新增】弹窗会员名称展示 -->
        <el-descriptions-item label="会员名称">
          {{ detailData.user_name || detailData.username || detailData.nickname || '—' }}
        </el-descriptions-item>

        <el-descriptions-item label="票根ID">{{ detailData.ticket_id || '—' }}</el-descriptions-item>
        <el-descriptions-item label="优惠券ID">{{ detailData.coupon_id || '—' }}</el-descriptions-item>
        
        <el-descriptions-item label="订单总价">￥{{ Number(detailData.original_amount || 0).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="优惠券抵扣">
          <span style="color: #67c23a;">-￥{{ Number(detailData.discount_amount || 0).toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="实际支付金额" :span="2">
          <span style="color: #f56c6c; font-weight: bold; font-size: 16px;">
            ￥{{ Number(detailData.payable_amount || 0).toFixed(2) }}
          </span>
        </el-descriptions-item>

        <!-- 财务与手续费拆解明细 -->
        <el-descriptions-item label="平台抽成比例">{{ detailData.commission_rate ?? 0 }}%</el-descriptions-item>
        <el-descriptions-item label="计算抽成金额">
          ￥{{ Number(detailData.platform_commission_fee || 0).toFixed(2) }}
        </el-descriptions-item>
        
        <el-descriptions-item label="固定服务费">
          ￥{{ Number(detailData.service_fee || 0).toFixed(2) }}
        </el-descriptions-item>

        <el-descriptions-item :label="`通道手续费率 (${detailData.transaction_fee_rate ?? 0}%)`">
          ￥{{ Number(detailData.transaction_fee_amount || 0).toFixed(2) }}
        </el-descriptions-item>

        <el-descriptions-item label="平台总扣费合集">
          <span style="color: #e6a23c; font-weight: bold;">
            -￥{{ Number(detailData.total_platform_deduction || 0).toFixed(2) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="商户实际到账">
          <span style="color: #67c23a; font-weight: bold; font-size: 15px;">
            ￥{{ Number(detailData.merchant_income || 0).toFixed(2) }}
          </span>
        </el-descriptions-item>

        <el-descriptions-item label="支付模式">{{ getPayTypeText(detailData.pay_type) }}</el-descriptions-item>
        <el-descriptions-item label="支付通道">{{ detailData.payment_method || '—' }}</el-descriptions-item>
        <el-descriptions-item label="锁定状态">{{ detailData.is_lock === 1 ? '已锁定' : '已释放' }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusTag(detailData.status)">{{ getStatusText(detailData.status) }}</el-tag>
        </el-descriptions-item>

        <el-descriptions-item label="核销员ID">{{ detailData.verifier_id || '—' }}</el-descriptions-item>
        <el-descriptions-item label="核销时间">{{ formatTime(detailData.verified_at) }}</el-descriptions-item>
        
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
import { getlist } from '@/api/admin/order'

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)

const listQuery = reactive({
  limit: 20,
  page: 1,
  order: '',
  id: undefined as number | undefined,
  order_no: undefined as string | undefined,
  user_id: undefined as number | undefined,
  user_name: undefined as string | undefined, // 【新增】搜索条件包含会员名称
  shop_id: undefined as number | undefined,
  ticket_id: undefined as number | undefined,
  coupon_id: undefined as number | undefined,
  pay_type: undefined as number | undefined,
  status: undefined as number | undefined,
  payment_method: undefined as string | undefined,
  verifier_id: undefined as number | undefined,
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

const getPayTypeText = (type: number) => {
  const map: Record<number, string> = { 1: '在线支付', 2: '当面核销付' }
  return map[type] || '未选择'
}

const getStatusTag = (status: number) => {
  const map: Record<number, string> = { 1: 'info', 2: 'warning', 3: 'success', 4: 'danger' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 1: '待支付', 2: '待核销', 3: '已核销', 4: '已取消' }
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

  if (listQuery.order_no) params.order_no = listQuery.order_no.trim()
  if (listQuery.user_name) params.user_name = listQuery.user_name.trim() // 【新增】传递会员名称检索参数
  if (listQuery.payment_method) params.payment_method = listQuery.payment_method

  if (listQuery.id) params.id = Number(listQuery.id)
  if (listQuery.shop_id) params.shop_id = Number(listQuery.shop_id)
  if (listQuery.user_id) params.user_id = Number(listQuery.user_id)
  if (listQuery.ticket_id) params.ticket_id = Number(listQuery.ticket_id)
  if (listQuery.coupon_id) params.coupon_id = Number(listQuery.coupon_id)
  if (listQuery.verifier_id) params.verifier_id = Number(listQuery.verifier_id)
  
  if (listQuery.pay_type !== undefined && listQuery.pay_type !== null && listQuery.pay_type !== 0) {
    params.pay_type = Number(listQuery.pay_type)
  }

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
  listQuery.id = undefined
  listQuery.order_no = undefined
  listQuery.user_id = undefined
  listQuery.user_name = undefined // 【新增】重置会员名称搜索项
  listQuery.shop_id = undefined
  listQuery.ticket_id = undefined
  listQuery.coupon_id = undefined
  listQuery.pay_type = undefined
  listQuery.status = undefined
  listQuery.payment_method = undefined
  listQuery.verifier_id = undefined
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