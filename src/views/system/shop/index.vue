<template>
  <div class="app-container">
    <!-- 1. 筛选工具栏 -->
    <div class="filter-container">
      <el-input
        v-model="listQuery.name"
        placeholder="商家名称"
        style="width: 160px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.merchant_no"
        placeholder="商家编号"
        style="width: 150px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-select
        v-model="listQuery.category_id"
        placeholder="所属分类"
        clearable
        filterable
        style="width: 140px"
        class="filter-item"
      >
        <el-option
          v-for="item in categoryOptions"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
      <el-select
        v-model="listQuery.status"
        placeholder="营业状态"
        clearable
        style="width: 130px"
        class="filter-item"
      >
        <el-option label="待审核" :value="0" />
        <el-option label="营业中" :value="1" />
        <el-option label="休息中" :value="2" />
        <el-option label="已冻结" :value="3" />
        <el-option label="已驳回" :value="4" />
      </el-select>
      
      <!-- 申请时间段组件 -->
      <el-date-picker
        v-model="listQuery.dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="申请开始"
        end-placeholder="申请结束"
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
      <el-button
        class="filter-item"
        style="margin-left: 10px"
        type="primary"
        :icon="Edit"
        @click="handleCreate"
      >
        添加商家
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
      
      <el-table-column label="Logo" align="center" width="80">
        <template #default="{ row }">
          <el-image
            v-if="row.logo"
            :src="row.logo"
            style="width: 40px; height: 40px; border-radius: 4px"
            fit="cover"
            :preview-src-list="[row.logo]"
            preview-teleported
          />
          <span v-else class="empty-text">无图</span>
        </template>
      </el-table-column>

      <el-table-column label="商家编号" prop="merchant_no" align="center" width="140" show-overflow-tooltip />
      <el-table-column label="门店名称" prop="name" align="center" min-width="160" show-overflow-tooltip />
      
      <el-table-column label="所属分类" align="center" width="130">
        <template #default="{ row }">
          {{ getCategoryName(row.category_id) }}
        </template>
      </el-table-column>

      <el-table-column label="联系人" prop="contact_name" align="center" width="110" />
      <el-table-column label="联系电话" prop="contact_phone" align="center" width="130" />
      
      <el-table-column label="状态" align="center" width="100">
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

      <el-table-column label="操作" align="center" width="280" fixed="right">
        <template #default="{ row }">
          <el-button 
            v-if="row.status === 0" 
            type="success" 
            size="small" 
            @click="handleAudit(row)"
          >
            审核
          </el-button>
          <el-button type="info" size="small" @click="handleDetail(row)">详细</el-button>
          <el-button type="primary" size="small" @click="handleUpdate(row)">修改</el-button>
          <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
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

    <!-- 4. 对话框表单（添加/修改 - Tab 多页签结构） -->
    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]" width="720px">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="right"
        label-width="110px"
      >
        <el-tabs v-model="activeEditTab" style="margin-top: -10px;">
          
          <!-- Tab 1: 基础资料 -->
          <el-tab-pane label="基础资料" name="base">
            <el-form-item label="商家编号" prop="merchant_no">
              <el-input v-model="temp.merchant_no" placeholder="如：M202608280001" />
            </el-form-item>

            <el-form-item label="门店名称" prop="name">
              <el-input v-model="temp.name" placeholder="请输入门店名称" />
            </el-form-item>

            <el-form-item label="所属分类" prop="category_id">
              <el-select v-model="temp.category_id" placeholder="请选择商家分类" filterable style="width: 100%">
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="Logo地址" prop="logo">
              <el-input v-model="temp.logo" placeholder="图片URL" />
            </el-form-item>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系人" prop="contact_name">
                  <el-input v-model="temp.contact_name" placeholder="负责人姓名" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话" prop="contact_phone">
                  <el-input v-model="temp.contact_phone" placeholder="手机号" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="营业状态" prop="status">
              <el-radio-group v-model="temp.status">
                <el-radio :label="0">待审核</el-radio>
                <el-radio :label="1">营业中</el-radio>
                <el-radio :label="2">休息中</el-radio>
                <el-radio :label="3">已冻结</el-radio>
                <el-radio :label="4">已驳回</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="商家介绍" prop="description">
              <el-input v-model="temp.description" type="textarea" :rows="3" placeholder="商家简要描述" />
            </el-form-item>
          </el-tab-pane>

          <!-- Tab 2: 地理位置 -->
          <el-tab-pane label="地理位置" name="geo">
            <el-form-item label="详细地址" prop="address">
              <el-input v-model="temp.address" placeholder="门店详细地址" />
            </el-form-item>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="经度(Lng)" prop="longitude">
                  <el-input-number v-model="temp.longitude" :precision="6" :step="0.0001" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="纬度(Lat)" prop="latitude">
                  <el-input-number v-model="temp.latitude" :precision="6" :step="0.0001" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <!-- Tab 3: 运营配送 -->
          <el-tab-pane label="运营配送" name="operation">
            <el-form-item label="营业时间" prop="opening_hours">
              <el-input v-model="temp.opening_hours" placeholder="例如：09:00-22:00" />
            </el-form-item>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="配送半径(KM)" prop="delivery_radius">
                  <el-input-number v-model="temp.delivery_radius" :precision="1" :step="0.5" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="起送金额" prop="min_order_amount">
                  <el-input-number v-model="temp.min_order_amount" :precision="2" :step="1" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="人均消费" prop="avg_cost">
              <el-input-number v-model="temp.avg_cost" :precision="2" :step="5" style="width: 100%" />
            </el-form-item>
          </el-tab-pane>

          <!-- Tab 4: 抽成与费率 -->
          <el-tab-pane label="抽成与费率" name="fee">
            <el-form-item label="佣金比例(%)" prop="commission_rate">
              <el-input-number v-model="temp.commission_rate" :precision="2" :step="0.5" style="width: 100%" />
            </el-form-item>

            <el-form-item label="固定服务费" prop="service_fee">
              <el-input-number v-model="temp.service_fee" :precision="2" :step="0.5" style="width: 100%" />
            </el-form-item>

            <el-form-item label="交易通道费(%)" prop="transaction_fee_rate">
              <el-input-number v-model="temp.transaction_fee_rate" :precision="2" :step="0.1" style="width: 100%" />
            </el-form-item>
          </el-tab-pane>

        </el-tabs>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button
            type="primary"
            @click="dialogStatus === 'create' ? createData() : updateData()"
          >
            提交
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 5. 详细信息查看弹窗 -->
    <el-dialog v-model="detailVisible" title="商户全量详细信息" width="720px">
      <el-tabs v-model="activeTab" style="margin-top: -10px;">
        <el-tab-pane label="基础资料" name="base">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="ID">{{ detailData.id }}</el-descriptions-item>
            <el-descriptions-item label="商家业务编号">{{ detailData.merchant_no }}</el-descriptions-item>
            <el-descriptions-item label="门店名称" :span="2">{{ detailData.name }}</el-descriptions-item>
            <el-descriptions-item label="主营分类">{{ getCategoryName(detailData.category_id) }}</el-descriptions-item>
            <el-descriptions-item label="平台主账号ID">{{ detailData.user_id || '—' }}</el-descriptions-item>
            <el-descriptions-item label="负责人姓名">{{ detailData.contact_name }}</el-descriptions-item>
            <el-descriptions-item label="负责人电话">{{ detailData.contact_phone }}</el-descriptions-item>
            <el-descriptions-item label="对外客服电话">{{ detailData.service_phone || '—' }}</el-descriptions-item>
            <el-descriptions-item label="营业状态">
              <el-tag :type="getStatusTag(detailData.status)">{{ getStatusText(detailData.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="Logo" :span="2">
              <el-image v-if="detailData.logo" :src="detailData.logo" style="width: 50px; height: 50px; border-radius: 4px;" fit="cover" />
              <span v-else>无图片</span>
            </el-descriptions-item>
            <el-descriptions-item label="门头照/环境图" :span="2">{{ detailData.cover_images || '—' }}</el-descriptions-item>
            <el-descriptions-item label="商家简介" :span="2">{{ detailData.description || '—' }}</el-descriptions-item>
            <el-descriptions-item label="优惠内容/促销" :span="2">{{ detailData.discounts || '—' }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <el-tab-pane label="地理位置" name="geo">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="城市ID">{{ detailData.city_id || '—' }}</el-descriptions-item>
            <el-descriptions-item label="省市区行政代码" :span="2">
              {{ detailData.province_code || '—' }} / {{ detailData.city_code || '—' }} / {{ detailData.district_code || '—' }}
            </el-descriptions-item>
            <el-descriptions-item label="详细地址" :span="2">{{ detailData.address || '—' }}</el-descriptions-item>
            <el-descriptions-item label="经度">{{ detailData.longitude }}</el-descriptions-item>
            <el-descriptions-item label="纬度">{{ detailData.latitude }}</el-descriptions-item>
            <el-descriptions-item label="GeoHash" :span="2">{{ detailData.geo_hash || '—' }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <el-tab-pane label="运营配送" name="operation">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="营业时间段">{{ detailData.opening_hours || '—' }}</el-descriptions-item>
            <el-descriptions-item label="配送模式">
              <span v-if="detailData.delivery_type === 1">商家自送</span>
              <span v-else-if="detailData.delivery_type === 2">平台专送</span>
              <span v-else-if="detailData.delivery_type === 3">仅到店</span>
              <span v-else>未知</span>
            </el-descriptions-item>
            <el-descriptions-item label="配送半径">{{ detailData.delivery_radius }} 公里</el-descriptions-item>
            <el-descriptions-item label="起送金额">￥{{ detailData.min_order_amount }}</el-descriptions-item>
            <el-descriptions-item label="人均消费" :span="2">￥{{ detailData.avg_cost }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <el-tab-pane label="抽成与费率" name="fee">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="平台抽成/佣金比例">{{ detailData.commission_rate }} %</el-descriptions-item>
            <el-descriptions-item label="固定平台服务费">￥{{ detailData.service_fee }} / 单</el-descriptions-item>
            <el-descriptions-item label="交易通道手续费率" :span="2">{{ detailData.transaction_fee_rate }} %</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>

        <el-tab-pane label="审计与时间" name="audit">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="创建时间">{{ formatTime(detailData.created_at) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatTime(detailData.updated_at) }}</el-descriptions-item>
            <el-descriptions-item label="软删除时间">{{ detailData.deleted_at ? formatTime(detailData.deleted_at) : '未删除' }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <el-button type="primary" @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Search, Refresh, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import { getlist, addData, editData, delData } from '@/api/admin/shop'
import { getlist as getCategoryList } from '@/api/admin/shopCategory'

const list = ref<any[]>([])
const categoryOptions = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)

const listQuery = reactive({
  limit: 20,
  page: 1,
  name: undefined as string | undefined,
  merchant_no: undefined as string | undefined,
  category_id: undefined as number | undefined,
  status: undefined as number | undefined,
  dateRange: [] as string[],
})

const temp = reactive({
  id: undefined as number | undefined,
  merchant_no: '',
  name: '',
  category_id: undefined as number | undefined,
  logo: '',
  contact_name: '',
  contact_phone: '',
  address: '',
  longitude: 0,
  latitude: 0,
  status: 1,
  description: '',
  opening_hours: '',
  delivery_radius: 5,
  min_order_amount: 0,
  avg_cost: 0,
  commission_rate: 0,
  service_fee: 0,
  transaction_fee_rate: 0,
})

// 弹窗控制
const detailVisible = ref(false)
const activeTab = ref('base') 

const dialogFormVisible = ref(false)
const activeEditTab = ref('base')
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: '修改商家信息',
  create: '添加商家',
}

const detailData = ref<any>({})
const dataFormRef = ref<FormInstance>()

const rules = reactive<Record<string, FormItemRule[]>>({
  name: [{ required: true, message: '门店名称不能为空', trigger: 'blur' }],
  contact_name: [{ required: true, message: '联系人不能为空', trigger: 'blur' }],
  contact_phone: [{ required: true, message: '联系电话不能为空', trigger: 'blur' }],
})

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

const getCategoryName = (categoryId: number) => {
  if (!categoryId) return '无分类'
  const item = categoryOptions.value.find((cat) => cat.id === categoryId)
  return item ? item.name : `ID: ${categoryId}`
}

const getStatusTag = (status: number) => {
  const map: Record<number, string> = { 0: 'info', 1: 'success', 2: 'warning', 3: 'danger', 4: 'danger' }
  return map[status] || 'info'
}

const getStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '待审核', 1: '营业中', 2: '休息中', 3: '已冻结', 4: '已驳回' }
  return map[status] || '未知'
}

const getList = () => {
  listLoading.value = true
  const params: any = { ...listQuery }

  // 关键修改：如果状态未选择（undefined、null 或空字符串），将参数删掉，防止后端误收 status=0 导致死过滤
// 关键修改：如果未选择状态，传 -1 代表不限制状态
  if (params.status === undefined || params.status === null || params.status === '') {
    params.status = -1 
  }

  if (params.name === undefined || params.name === '') delete params.name
  if (params.merchant_no === undefined || params.merchant_no === '') delete params.merchant_no
  if (params.category_id === undefined || params.category_id === '') delete params.category_id

  if (params.dateRange && params.dateRange.length === 2) {
    params.start_time = params.dateRange[0] + ' 00:00:00'
    params.end_time = params.dateRange[1] + ' 23:59:59'
  }
  delete params.dateRange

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

const fetchCategoryOptions = () => {
  getCategoryList({ limit: 9999, page: 1, parent_id: -1 }).then((response: any) => {
    categoryOptions.value = response.data.listdata || response.data.list || []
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
  listQuery.name = undefined
  listQuery.merchant_no = undefined
  listQuery.category_id = undefined
  listQuery.status = undefined
  listQuery.dateRange = []
  getList()
}

const resetTemp = () => {
  temp.id = undefined
  temp.merchant_no = ''
  temp.name = ''
  temp.category_id = undefined
  temp.logo = ''
  temp.contact_name = ''
  temp.contact_phone = ''
  temp.address = ''
  temp.longitude = 0
  temp.latitude = 0
  temp.status = 1
  temp.description = ''
  temp.opening_hours = ''
  temp.delivery_radius = 5
  temp.min_order_amount = 0
  temp.avg_cost = 0
  temp.commission_rate = 0
  temp.service_fee = 0
  temp.transaction_fee_rate = 0
}

const handleCreate = () => {
  resetTemp()
  const randomNo = 'M' + new Date().toISOString().slice(0,10).replace(/-/g,'') + Math.floor(1000 + Math.random() * 9000)
  temp.merchant_no = randomNo

  fetchCategoryOptions()
  dialogStatus.value = 'create'
  activeEditTab.value = 'base'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })
}

const createData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    addData({ ...temp }).then(() => {
      dialogFormVisible.value = false
      ElMessage.success('创建成功')
      getList()
    })
  })
}

const handleUpdate = (row: any) => {
  Object.assign(temp, row)
  fetchCategoryOptions()
  dialogStatus.value = 'update'
  activeEditTab.value = 'base'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })
}

const handleDetail = (row: any) => {
  detailData.value = { ...row }
  activeTab.value = 'base'
  detailVisible.value = true
}

const updateData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    editData({ ...temp }).then(() => {
      dialogFormVisible.value = false
      ElMessage.success('更新成功')
      getList()
    })
  })
}

const handleAudit = (row: any) => {
  ElMessageBox.confirm(
    `当前正在审核商家：【${row.name}】，请选择审核结果：`,
    '商家审核',
    {
      distinguishCancelAndClose: true,
      confirmButtonText: '通过',
      cancelButtonText: '驳回',
      type: 'warning',
    }
  )
    .then(() => {
      submitAuditStatus(row, 1, '审核通过')
    })
    .catch((action) => {
      if (action === 'cancel') {
        submitAuditStatus(row, 4, '已驳回')
      }
    })
}

const submitAuditStatus = (row: any, newStatus: number, msgText: string) => {
  const auditData = { ...row, status: newStatus }
  editData(auditData)
    .then(() => {
      ElMessage.success(`${msgText}操作成功`)
      getList()
    })
    .catch((err: any) => {
      ElMessage.error('操作失败：' + (err.message || '未知错误'))
    })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该商家吗？删除后数据不可恢复。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      delData({ id: row.id }).then(() => {
        ElMessage.success('删除成功')
        getList()
      })
    })
    .catch(() => {})
}

onMounted(() => {
  getList()
  fetchCategoryOptions()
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

  .empty-text {
    font-size: 12px;
    color: #909399;
  }
}
</style>