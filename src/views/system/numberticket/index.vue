<template>
  <div class="app-container">
    <div class="filter-container">
      <!-- 基础筛选（始终展示） -->
      <el-input
        v-model="listQuery.ticket_sn"
        placeholder="票根 SN"
        clearable
        style="width: 200px"
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.title"
        placeholder="标题"
        clearable
        style="width: 200px"
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.user_id"
        placeholder="会员ID"
        clearable
        style="width: 130px"
        @keyup.enter="handleFilter"
      />
      <el-select v-model="listQuery.exchange_status" placeholder="兑换状态" clearable style="width: 140px">
        <el-option label="未兑换" :value="0" />
        <el-option label="已兑换" :value="1" />
      </el-select>

      <!-- 高级筛选（点击下拉收缩） -->
      <el-collapse-transition>
        <div v-show="advancedOpen" class="advanced-row">
          <el-select v-model="listQuery.ticket_main_category" placeholder="票根大类" clearable style="width: 160px">
            <el-option
              v-for="opt in mainCategoryOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-select v-model="listQuery.ticket_category" placeholder="票据大类" clearable style="width: 160px">
            <el-option v-for="opt in categoryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <el-input
            v-model="listQuery.holder_name"
            placeholder="持票人姓名"
            clearable
            style="width: 160px"
            @keyup.enter="handleFilter"
          />
          <el-select v-model="listQuery.channel_type" placeholder="渠道类型" clearable style="width: 140px">
            <el-option v-for="opt in channelTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <el-date-picker
            v-model="listQuery.exchangeRange"
            type="daterange"
            range-separator="至"
            start-placeholder="兑换开始"
            end-placeholder="兑换结束"
            value-format="YYYY-MM-DD"
            style="width: 260px"
          />
        </div>
      </el-collapse-transition>

      <!-- 操作按钮：固定一行 -->
      <div class="filter-actions">
        <el-button type="primary" :icon="Search" @click="handleFilter">查找</el-button>
        <el-button :icon="Refresh" @click="handleReset">清空</el-button>
        <el-button link type="primary" @click="toggleAdvanced">
          {{ advancedOpen ? '收起' : '更多筛选' }}
          <el-icon class="toggle-icon" :class="{ 'is-open': advancedOpen }">
            <ArrowDown />
          </el-icon>
        </el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="list" border fit style="width: 100%; margin-top: 16px">
      <el-table-column label="票根图片" width="90" align="center">
        <template #default="{ row }">
          <el-image
            v-if="row.user_image_url"
            :src="row.user_image_url"
            :preview-src-list="[row.user_image_url]"
            fit="cover"
            style="width: 56px; height: 56px; border-radius: 4px;"
            :preview-teleported="true"
          />
          <span v-else>—</span>
        </template>
      </el-table-column>

      <el-table-column prop="ticket_main_category" label="票根大类" min-width="140" align="center">
        <template #default="{ row }">
          {{ row.ticket_main_category || '—' }}
        </template>
      </el-table-column>

      <el-table-column prop="user_id" label="上传用户ID" width="110" align="center" />

      <el-table-column label="置信识别度" width="120" align="center">
        <template #default="{ row }">
          {{ formatConfidence(row.confidence) }}
        </template>
      </el-table-column>

      <el-table-column label="兑换状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="Number(row.exchange_status) === 1 ? 'success' : 'info'">
            {{ Number(row.exchange_status) === 1 ? '已兑换' : '未兑换' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="兑换优惠券ID" width="120" align="center">
        <template #default="{ row }">
          {{ Number(row.coupon_id) > 0 ? row.coupon_id : '—' }}
        </template>
      </el-table-column>

      <el-table-column label="识别时间" min-width="160" align="center">
        <template #default="{ row }">
          {{ formatTime(row.recognized_at) }}
        </template>
      </el-table-column>

      <el-table-column label="兑换时间" min-width="160" align="center">
        <template #default="{ row }">
          {{ formatTime(row.exchanged_at) }}
        </template>
      </el-table-column>

      <el-table-column label="操作" width="90" align="center" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleDetail(row)">详细</el-button>
        </template>
      </el-table-column>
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

    <!-- 详细弹窗：展示全部字段 -->
    <el-dialog v-model="detailVisible" title="票根详细信息" width="820px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="上传用户ID">{{ detailData.user_id }}</el-descriptions-item>

        <el-descriptions-item label="渠道类型">{{ detailData.channel_type || '—' }}</el-descriptions-item>
        <el-descriptions-item label="票据大类">{{ detailData.ticket_category || '—' }}</el-descriptions-item>
        <el-descriptions-item label="票根大类">{{ detailData.ticket_main_category || '—' }}</el-descriptions-item>
        <el-descriptions-item label="模板ID">
          {{ Number(detailData.template_id) > 0 ? detailData.template_id : '—' }}
        </el-descriptions-item>

        <el-descriptions-item label="票根图片" :span="2">
          <el-image
            v-if="detailData.user_image_url"
            :src="detailData.user_image_url"
            :preview-src-list="[detailData.user_image_url]"
            fit="contain"
            style="max-width: 100%; max-height: 260px;"
            :preview-teleported="true"
          />
          <span v-else>—</span>
        </el-descriptions-item>

        <el-descriptions-item label="感知哈希 (p_hash)" :span="2">
          <span style="word-break: break-all;">{{ detailData.p_hash || '—' }}</span>
        </el-descriptions-item>

        <el-descriptions-item label="票根 SN" :span="2">{{ detailData.ticket_sn || '—' }}</el-descriptions-item>

        <el-descriptions-item label="标题">{{ detailData.title || '—' }}</el-descriptions-item>
        <el-descriptions-item label="持票人">{{ detailData.holder_name || '—' }}</el-descriptions-item>
        <el-descriptions-item label="赛事日期">{{ detailData.event_date || '—' }}</el-descriptions-item>
        <el-descriptions-item label="座位">{{ detailData.seat || '—' }}</el-descriptions-item>

        <el-descriptions-item label="票面金额">￥{{ formatAmount(detailData.amount) }}</el-descriptions-item>
        <el-descriptions-item label="识别置信度">{{ formatConfidence(detailData.confidence) }}</el-descriptions-item>
        <el-descriptions-item label="是否手写">
          <el-tag :type="detailData.is_handwritten ? 'warning' : 'info'" size="small">
            {{ detailData.is_handwritten ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="兑换状态">
          <el-tag :type="Number(detailData.exchange_status) === 1 ? 'success' : 'info'">
            {{ Number(detailData.exchange_status) === 1 ? '已兑换' : '未兑换' }}
          </el-tag>
        </el-descriptions-item>

        <el-descriptions-item label="优惠券ID">
          {{ Number(detailData.coupon_id) > 0 ? detailData.coupon_id : '—' }}
        </el-descriptions-item>
        <el-descriptions-item label="兑换时间">{{ formatTime(detailData.exchanged_at) }}</el-descriptions-item>

        <el-descriptions-item label="识别时间">{{ formatTime(detailData.recognized_at) }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatTime(detailData.created_at) }}</el-descriptions-item>

        <el-descriptions-item label="OCR 原始数据" :span="2">
          <pre v-if="detailData.ocr_raw_json" class="ocr-json">{{ prettyJSON(detailData.ocr_raw_json) }}</pre>
          <span v-else>—</span>
        </el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button type="primary" @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ArrowDown, Refresh, Search } from '@element-plus/icons-vue'
import { getMemberTicketList } from '@/api/admin/numbertickets'

const list = ref<any[]>([])
const total = ref(0)
const loading = ref(false)
const advancedOpen = ref(false)

const detailVisible = ref(false)
const detailData = ref<any>({})

const listQuery = reactive({
  page: 1,
  limit: 20,
  ticket_sn: '',
  title: '',
  holder_name: '',
  user_id: '',
  channel_type: '',
  ticket_category: '',
  ticket_main_category: '',
  exchange_status: '',
  exchangeRange: [] as string[],
})

const channelTypeOptions = [
  { label: '手动上传', value: 'MANUAL' },
  { label: '扫一扫', value: 'SCAN' },
  { label: '相册识别', value: 'ALBUM' },
]

const categoryOptions = [
  { label: '第三方票据', value: 'THIRD_PARTY' },
  { label: '本地赛事', value: 'LOCAL_EVENT' },
  { label: '景区票据', value: 'SCENIC' },
]

// 票根识别大类（真实枚举值以后端为准）
const mainCategoryOptions = [
  { label: '演出票', value: 'PERFORMANCE' },
  { label: '电影票', value: 'MOVIE' },
  { label: '赛事票', value: 'SPORTS' },
  { label: '景区票', value: 'SCENIC' },
]

const toggleAdvanced = () => {
  advancedOpen.value = !advancedOpen.value
}

const formatTime = (val: any) => {
  if (!val) return '—'
  let d: Date
  if (typeof val === 'number') {
    d = val > 1e12 ? new Date(val) : new Date(val * 1000)
  } else if (typeof val === 'string') {
    d = new Date(val)
  } else {
    d = val
  }
  if (isNaN(d.getTime())) return '—'
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const formatAmount = (val: any) => {
  const n = Number(val)
  if (isNaN(n)) return '0.00'
  return n.toFixed(2)
}

const formatConfidence = (val: any) => {
  const n = Number(val)
  if (isNaN(n)) return '—'
  return `${(n * 100).toFixed(1)}%`
}

const prettyJSON = (val: any) => {
  if (!val) return '—'
  if (typeof val === 'string') {
    try {
      return JSON.stringify(JSON.parse(val), null, 2)
    } catch {
      return val
    }
  }
  try {
    return JSON.stringify(val, null, 2)
  } catch {
    return String(val)
  }
}

const getList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: listQuery.page,
      limit: listQuery.limit,
    }
    if (listQuery.ticket_sn) params.ticket_sn = listQuery.ticket_sn.trim()
    if (listQuery.title) params.title = listQuery.title.trim()
    if (listQuery.holder_name) params.holder_name = listQuery.holder_name.trim()
    if (listQuery.user_id) params.user_id = Number(listQuery.user_id)
    if (listQuery.channel_type) params.channel_type = listQuery.channel_type
    if (listQuery.ticket_category) params.ticket_category = listQuery.ticket_category
    if (listQuery.ticket_main_category) params.ticket_main_category = listQuery.ticket_main_category
    if (listQuery.exchange_status !== '' && listQuery.exchange_status !== null) {
      params.exchange_status = Number(listQuery.exchange_status)
    }
    if (listQuery.exchangeRange && listQuery.exchangeRange.length === 2) {
      params.exchange_start_time = listQuery.exchangeRange[0] + ' 00:00:00'
      params.exchange_end_time = listQuery.exchangeRange[1] + ' 23:59:59'
    }

    const response: any = await getMemberTicketList(params)
    list.value = response.data?.listdata || response.data?.list || []
    total.value = response.data?.totalnum || response.data?.total || 0
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  listQuery.page = 1
  getList()
}

const handleReset = () => {
  listQuery.ticket_sn = ''
  listQuery.title = ''
  listQuery.holder_name = ''
  listQuery.user_id = ''
  listQuery.channel_type = ''
  listQuery.ticket_category = ''
  listQuery.ticket_main_category = ''
  listQuery.exchange_status = ''
  listQuery.exchangeRange = []
  handleFilter()
}

const handleDetail = (row: any) => {
  detailData.value = { ...row }
  detailVisible.value = true
}

onMounted(getList)
</script>

<style scoped>
.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.filter-container .advanced-row {
  display: contents;
}

.filter-actions {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.toggle-icon {
  margin-left: 2px;
  transition: transform 0.2s;
}
.toggle-icon.is-open {
  transform: rotate(180deg);
}

.pagination { margin-top: 16px; }

.ocr-json {
  margin: 0;
  max-height: 240px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
  line-height: 1.5;
}
</style>