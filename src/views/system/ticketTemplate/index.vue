<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.template_name"
        placeholder="模板名称"
        clearable
        style="width: 200px"
        @keyup.enter="handleFilter"
      />
      <el-button type="primary" :icon="Search" @click="handleFilter">查找</el-button>
      <el-button :icon="Refresh" @click="handleReset">清空</el-button>
      <el-button type="primary" :icon="Edit" @click="handleAdd">新增模板</el-button>
    </div>

    <el-table v-loading="loading" :data="list" border fit style="width: 100%; margin-top: 16px">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="template_name" label="模板名称" min-width="180" show-overflow-tooltip />
      <el-table-column prop="category" label="票据大类" width="150" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="Number(row.status) === 1 ? 'success' : 'info'">
            {{ Number(row.status) === 1 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="180" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleEdit(row)">修改</el-button>
          <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '修改票根模板' : '新增票根模板'" width="700px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="模板名称" prop="template_name">
          <el-input v-model="form.template_name" placeholder="如：2026村BA观赛票" />
        </el-form-item>
        <el-form-item label="票据大类" prop="category">
          <el-select v-model="form.category" placeholder="请选择票据大类" style="width: 220px">
            <el-option label="第三方票据" value="THIRD_PARTY" />
            <el-option label="本地赛事" value="LOCAL_EVENT" />
            <el-option label="景区票据" value="SCENIC" />
          </el-select>
        </el-form-item>
        <el-form-item label="样例图片" prop="sample_image_urls">
          <el-input
            v-model="form.sample_image_urls"
            type="textarea"
            :rows="3"
            placeholder="每行一个图片 URL，提交时会转换为 JSON 数组"
          />
        </el-form-item>
        <el-form-item label="必须关键字">
          <el-input v-model="form.required_keywords" placeholder="多个关键字用逗号分隔" />
        </el-form-item>
        <el-form-item label="校验手撕痕迹">
          <el-switch v-model="form.check_is_torn" />
        </el-form-item>
        <el-form-item label="大礼包 ID" prop="package_id">
          <el-input-number v-model="form.package_id" :min="1" :precision="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 180px">
            <el-option label="启用" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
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
import { onMounted, reactive, ref } from 'vue'
import { Edit, Refresh, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import {
  addTicketTemplate,
  delTicketTemplate,
  editTicketTemplate,
  getTicketTemplateList,
} from '@/api/admin/ticketTemplate'

const list = ref<any[]>([])
const total = ref(0)
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()
const listQuery = reactive({ page: 1, limit: 20, template_name: '' })
const form = reactive({
  id: 0,
  template_name: '',
  category: '',
  sample_image_urls: '',
  required_keywords: '',
  check_is_torn: false,
  package_id: 0,
  status: 1,
})
const rules = {
  template_name: [{ required: true, message: '模板名称不能为空', trigger: 'blur' }],
  category: [{ required: true, message: '票据大类不能为空', trigger: 'change' }],
  package_id: [{ required: true, message: '大礼包 ID 不能为空', trigger: 'change' }],
}

const getList = async () => {
  loading.value = true
  try {
    const response = await getTicketTemplateList(listQuery)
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
  listQuery.template_name = ''
  handleFilter()
}

const handleAdd = () => {
  Object.assign(form, {
    id: 0,
    template_name: '',
    category: '',
    sample_image_urls: '',
    required_keywords: '',
    check_is_torn: false,
    package_id: 0,
    status: 1,
  })
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

const handleEdit = (row: any) => {
  Object.assign(form, {
    id: row.id,
    template_name: row.template_name || '',
    category: row.category || '',
    sample_image_urls: Array.isArray(row.sample_image_urls)
      ? row.sample_image_urls.join('\n')
      : row.sample_image_urls || '',
    required_keywords: row.required_keywords || '',
    check_is_torn: Boolean(row.check_is_torn),
    package_id: Number(row.package_id || 0),
    status: Number(row.status) === 1 ? 1 : 0,
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!(await formRef.value?.validate())) return
  const sampleImageURLs = form.sample_image_urls
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter(Boolean)
  const payload = {
    ...form,
    sample_image_urls: sampleImageURLs,
    package_id: Number(form.package_id),
    status: Number(form.status),
  }
  submitting.value = true
  try {
    if (form.id) await editTicketTemplate(payload)
    else await addTicketTemplate(payload)
    ElMessage.success(form.id ? '修改成功' : '新增成功')
    dialogVisible.value = false
    await getList()
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row: any) => {
  await ElMessageBox.confirm(`确定要删除「${row.template_name}」吗？`, '提示', { type: 'warning' })
  await delTicketTemplate({ id: row.id })
  ElMessage.success('删除成功')
  getList()
}

onMounted(getList)
</script>

<style scoped>
.filter-container { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.pagination { margin-top: 16px; }
</style>
