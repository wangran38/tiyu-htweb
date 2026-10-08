<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <div class="filter-container">
      <el-input v-model="listQuery.title" placeholder="活动标题" style="width: 200px;" clearable @keyup.enter="handleFilter" />
      <el-select v-model="listQuery.status" placeholder="状态" clearable style="width: 140px;">
        <el-option label="正常" value="normal" />
        <el-option label="隐藏" value="hidden" />
        <el-option label="已结束" value="ended" />
      </el-select>
      <el-button type="primary" @click="handleFilter">查找</el-button>
      <el-button @click="handleReset">清空</el-button>
      <el-button type="success" @click="handleAdd">新增赛事</el-button>
    </div>

    <!-- 列表表格 -->
    <el-table :data="list" border style="width: 100%; margin-top: 16px;">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="活动标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="category_id" label="分类" width="120">
        <template #default="{ row }">
          {{ getCategoryName(row.category_id) }}
        </template>
      </el-table-column>
      <el-table-column prop="venue" label="活动地点" min-width="150" show-overflow-tooltip />
      <el-table-column prop="start_time" label="开始时间" width="180">
        <template #default="{ row }">
          {{ formatTime(row.start_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="end_time" label="结束时间" width="180">
        <template #default="{ row }">
          {{ formatTime(row.end_time) }}
        </template>
      </el-table-column>
      <el-table-column prop="fee" label="费用" width="100" />
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'normal'" type="success">正常</el-tag>
          <el-tag v-else-if="row.status === 'hidden'" type="info">隐藏</el-tag>
          <el-tag v-else-if="row.status === 'ended'" type="warning">已结束</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="require_review" label="需审核" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.require_review" type="warning" size="small">是</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatTime(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleEdit(row)">修改</el-button>
          <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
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

    <!-- 新增/修改弹窗 -->
    <el-dialog v-model="dialogVisible" :title="form.id ? '修改赛事' : '新增赛事'" width="800px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-divider content-position="left">基本信息</el-divider>
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="活动标题" prop="title">
              <el-input v-model="form.title" placeholder="活动主题名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="体育分类">
              <el-select v-model="form.category_id" placeholder="选择分类" filterable style="width: 100%;">
                <el-option v-for="cat in categoryList" :key="cat.id" :label="cat.name + ' ' + cat.icon" :value="cat.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="活动标签">
              <el-input v-model="form.tags" placeholder="多个标签逗号分开，例：热门,省级" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="所在地区">
          <el-cascader
            v-model="cityPath"
            :options="cityOptions"
            :props="cityCascaderProps"
            clearable
            filterable
            placeholder="请选择省/市/县镇"
            style="width: 100%"
            @change="handleCityChange"
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="活动费用">
              <el-input v-model="form.fee" placeholder="例：免费 / ￥50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%;">
                <el-option label="正常" value="normal" />
                <el-option label="隐藏" value="hidden" />
                <el-option label="已结束" value="ended" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">时间安排</el-divider>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="报名开始时间">
              <el-date-picker v-model="form.registration_from" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择时间" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报名结束时间">
              <el-date-picker v-model="form.registration_to" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择时间" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始时间">
              <el-date-picker v-model="form.start_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择时间" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间">
              <el-date-picker v-model="form.end_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择时间" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">地点信息</el-divider>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="活动地点">
              <el-input v-model="form.venue" placeholder="例如：奥体中心体育馆" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="详细地址">
              <el-input v-model="form.address" placeholder="详细地址" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">组织信息</el-divider>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="主办单位">
              <el-input v-model="form.organizer" placeholder="主办单位名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人">
              <el-input v-model="form.contact_person" placeholder="联系人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.contact_phone" placeholder="联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="需要审核">
              <el-switch v-model="form.require_review" :active-value="true" :inactive-value="false" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="排序权重">
          <el-input-number v-model="form.weigh" :min="0" :max="999" />
        </el-form-item>

        <el-divider content-position="left">详细介绍</el-divider>
        <el-form-item label="赛事介绍">
          <Editor v-model="form.description" height="300px" />
        </el-form-item>

        <el-form-item label="封面图片">
          <el-input v-model="form.covers" type="textarea" :rows="2" placeholder="JSON 数组格式，最多6张，如：['url1','url2']" />
        </el-form-item>
        <el-form-item label="海报图片">
          <el-input v-model="form.posters" type="textarea" :rows="2" placeholder="JSON 数组格式，最多20张" />
        </el-form-item>
        <el-form-item label="报名设置">
          <el-input v-model="form.signup_settings" type="textarea" :rows="2" placeholder="JSON 格式的报名项设置" />
        </el-form-item>
        <el-form-item label="显示设置">
          <el-input v-model="form.display_settings" type="textarea" :rows="2" placeholder="JSON 格式的显示设置" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import { getEventList, addEvent, editEvent, delEvent } from '@/api/admin/event'
import { getcity } from '@/api/admin/city'
import { getlist as getCategoryApi } from '@/api/admin/sportsCategory'
import Editor from '@/components/Editor/index.vue'

const list = ref<any[]>([])
const total = ref(0)
const listQuery = reactive({
  page: 1,
  limit: 20,
  title: '',
  status: '',
  sort: '-id'
})

const categoryList = ref<any[]>([])
const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const defaultForm = () => ({
  id: 0,
  title: '',
  covers: '[]',
  posters: '[]',
  category_id: 0,
  city_id: 0,
  registration_from: '',
  registration_to: '',
  start_time: '',
  end_time: '',
  fee: '免费',
  venue: '',
  address: '',
  description: '',
  signup_settings: '{}',
  display_settings: '{}',
  tags: '',
  documents: '[]',
  require_review: false,
  organizer: '',
  contact_person: '',
  contact_phone: '',
  status: 'normal',
  weigh: 0
})

const form = reactive(defaultForm())
const cityPath = ref<number[]>([])
const cityOptions = ref<any[]>([])
const cityCascaderProps = {
  lazy: true,
  emitPath: true,
  value: 'id',
  label: 'label',
  lazyLoad: loadCityOptions,
}

const rules = {
  title: [{ required: true, message: '请输入活动标题', trigger: 'blur' }]
}

const formatTime = (t: any) => {
  if (!t) return '—'
  const d = new Date(t)
  if (isNaN(d.getTime())) return '—'
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const getCategoryName = (catId: number) => {
  const cat = categoryList.value.find(c => c.id === catId)
  return cat ? `${cat.icon} ${cat.name}` : '-'
}

const getList = async () => {
  const res = await getEventList(listQuery)
  list.value = res.data.listdata || []
  total.value = res.data.totalnum || 0
}

const loadCategories = async () => {
  try {
    const res = await getCategoryApi({ page: 1, limit: 999 })
    categoryList.value = res.data.listdata || []
  } catch {
    categoryList.value = []
  }
}

async function loadCityOptions(node: any, resolve: (options: any[]) => void) {
  try {
    const parentId = node.level === 0 ? 0 : node.value
    const res = await getcity({ pid: parentId, page: 1, limit: 9999 })
    const rows = res.data?.listdata || res.data || []
    resolve(toCityOptions(rows, parentId))
  } catch {
    resolve([])
    ElMessage.error('地区加载失败')
  }
}

const toCityOptions = (rows: any[], parentId: number) =>
  rows
    .filter((city: any) => Number(city.Pid ?? city.pid) === Number(parentId))
    .map((city: any) => ({
      id: city.Id ?? city.id,
      label: city.name || city.shortname,
      leaf: Number(city.level ?? city.status) >= 3,
    }))

const loadCityPath = async (cityId?: number, address = '') => {
  const res = await getcity({ pid: 0, page: 1, limit: 9999 })
  const rows = res.data?.listdata || res.data || []
  const byId = new Map<number, any>(
    rows.map((city: any) => [Number(city.Id ?? city.id), city]),
  )
  if (!cityId && address) {
    const matches = rows
      .filter((city: any) => address.includes(city.name || city.shortname))
      .sort((left: any, right: any) => {
        const leftLevel = Number(left.level ?? left.status)
        const rightLevel = Number(right.level ?? right.status)
        return rightLevel - leftLevel || (right.name || '').length - (left.name || '').length
      })
    cityId = matches.length ? Number(matches[0].Id ?? matches[0].id) : undefined
  }
  const path: number[] = []
  let current = cityId ? byId.get(Number(cityId)) : undefined
  while (current) {
    const id = Number(current.Id ?? current.id)
    path.unshift(id)
    const parentId = Number(current.Pid ?? current.pid)
    current = parentId ? byId.get(parentId) : undefined
  }

  const buildTree = (parentId: number): any[] =>
    toCityOptions(rows, parentId).map((option: any) => ({
      ...option,
      children: option.leaf ? undefined : buildTree(option.id),
    }))

  cityOptions.value = buildTree(0)
  cityPath.value = path
}

const handleCityChange = (path: number[] | undefined) => {
  form.city_id = path?.length ? path[path.length - 1] : 0
}

const handleFilter = () => {
  listQuery.page = 1
  getList()
}

const handleReset = () => {
  listQuery.title = ''
  listQuery.status = ''
  handleFilter()
}

const handleSizeChange = (size: number) => {
  listQuery.limit = size
  getList()
}

const handleAdd = () => {
  Object.assign(form, defaultForm())
  cityPath.value = []
  cityOptions.value = []
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

const handleEdit = async (row: any) => {
  Object.assign(form, row)
  cityPath.value = []
  cityOptions.value = []
  dialogVisible.value = true
  const cityId = row.city_id ?? row.cityId ?? row.cityid
  if (cityId || row.address) {
    try {
      await loadCityPath(cityId ? Number(cityId) : undefined, row.address || '')
    } catch {
      ElMessage.error('地区回显失败')
    }
  }
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    if (form.id) {
      await editEvent(form)
      ElMessage.success('修改成功')
    } else {
      await addEvent(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    getList()
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row: any) => {
  await ElMessageBox.confirm(`确定要删除「${row.title}」吗？`, '提示', { type: 'warning' })
  await delEvent({ id: row.id })
  ElMessage.success('删除成功')
  getList()
}

onMounted(() => {
  loadCategories()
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
.el-divider {
  margin-bottom: 20px;
}
</style>
