<template>
  <div class="app-container">
    <!-- 筛选工具栏 -->
    <div class="filter-container">
      <el-input
        v-model="listQuery.name"
        placeholder="配置名称"
        clearable
        style="width: 220px"
        @keyup.enter="handleFilter"
      />
      <el-select v-model="listQuery.provider" placeholder="短信服务商" clearable style="width: 160px">
        <el-option label="腾讯云 SMS" value="tencent" />
        <el-option label="阿里云 SMS" value="aliyun" />
      </el-select>
      <el-select v-model="listQuery.status" placeholder="状态" clearable style="width: 140px">
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="2" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="handleFilter">查找</el-button>
      <el-button :icon="Refresh" @click="handleReset">清空</el-button>
      <el-button type="success" :icon="Plus" @click="handleCreate">新增配置</el-button>
    </div>

    <!-- 数据表格 -->
    <el-table v-loading="loading" :data="list" border fit style="width: 100%; margin-top: 16px">
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="name" label="配置名称" min-width="150" show-overflow-tooltip />
      <el-table-column prop="provider" label="服务商" width="140" align="center">
        <template #default="{ row }">
          <el-tag :type="getProviderTag(row.provider)">
            {{ getProviderName(row.provider) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="is_default" label="默认配置" width="110" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.is_default === 1" type="warning" effect="dark">默认</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createtime" label="创建时间" width="180" align="center" />
      <el-table-column label="操作" width="260" fixed="right" align="center">
        <template #default="{ row }">
          <el-button
            v-if="row.is_default !== 1"
            type="warning"
            link
            @click="handleSetDefault(row)"
          >
            设为默认
          </el-button>
          <el-button type="primary" link @click="handleUpdate(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页控件 -->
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

    <!-- 新增 / 编辑 弹窗 -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="600px" destroy-on-close>
      <el-form ref="dataFormRef" :model="tempForm" :rules="rules" label-width="110px">
        <el-form-item label="配置名称" prop="name">
          <el-input v-model="tempForm.name" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="短信服务商" prop="provider">
          <el-select v-model="tempForm.provider" placeholder="请选择服务商" style="width: 100%" @change="handleProviderChange">
            <el-option label="腾讯云 SMS" value="tencent" />
            <el-option label="阿里云 SMS" value="aliyun" />
          </el-select>
        </el-form-item>
        <el-form-item label="详细配置" prop="configStr">
          <el-input
            v-model="tempForm.configStr"
            type="textarea"
            :rows="7"
            placeholder='请输入 JSON 格式配置数据'
          />
        </el-form-item>
        <el-form-item label="是否默认" prop="is_default">
          <el-radio-group v-model="tempForm.is_default">
            <el-radio :value="1">是</el-radio>
            <el-radio :value="2">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="tempForm.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="2">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitData">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Plus, Refresh, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import {
  addData,
  delData,
  editData,
  getlist,
  type SmsConfigItem,
} from '@/api/admin/smsConfig'

const list = ref<any[]>([])
const total = ref(0)
const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const dataFormRef = ref<FormInstance>()

const listQuery = reactive({
  page: 1,
  limit: 20,
  name: '',
  provider: '',
  status: undefined as number | undefined,
})

const tempForm = reactive({
  id: 0,
  name: '',
  provider: 'tencent',
  configStr: '',
  is_default: 2,
  status: 1,
})

// 默认 JSON 模版数据
const tencentJsonTpl = `{\n  "secret_id": "",\n  "secret_key": "",\n  "app_id": "",\n  "sign_name": "",\n  "template_id": ""\n}`
const aliyunJsonTpl = `{\n  "access_key_id": "",\n  "access_key_secret": "",\n  "sign_name": "",\n  "template_code": ""\n}`

const rules = {
  name: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  provider: [{ required: true, message: '请选择短信服务商', trigger: 'change' }],
  configStr: [
    { required: true, message: '请输入 JSON 格式配置参数', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: any) => {
        try {
          JSON.parse(value)
          callback()
        } catch (e) {
          callback(new Error('配置格式不正确，必须为合法的 JSON 字符串'))
        }
      },
      trigger: 'blur',
    },
  ],
}

const getList = async () => {
  loading.value = true
  try {
    const response = await getlist(listQuery)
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
  listQuery.name = ''
  listQuery.provider = ''
  listQuery.status = undefined
  handleFilter()
}

const resetTempForm = () => {
  tempForm.id = 0
  tempForm.name = ''
  tempForm.provider = 'tencent'
  tempForm.configStr = tencentJsonTpl
  tempForm.is_default = 2
  tempForm.status = 1
}

const handleProviderChange = (val: string) => {
  if (tempForm.id === 0) {
    tempForm.configStr = val === 'tencent' ? tencentJsonTpl : aliyunJsonTpl
  }
}

const handleCreate = () => {
  resetTempForm()
  dialogTitle.value = '新增短信配置'
  dialogVisible.value = true
}

const handleUpdate = (row: any) => {
  tempForm.id = row.id
  tempForm.name = row.name
  tempForm.provider = row.provider
  tempForm.configStr = typeof row.config === 'string' ? row.config : JSON.stringify(row.config, null, 2)
  tempForm.is_default = row.is_default
  tempForm.status = row.status
  dialogTitle.value = '编辑短信配置'
  dialogVisible.value = true
}

const submitData = async () => {
  if (!dataFormRef.value) return
  await dataFormRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      const payload: SmsConfigItem = {
        id: tempForm.id > 0 ? tempForm.id : undefined,
        name: tempForm.name,
        provider: tempForm.provider,
        config: tempForm.configStr,
        is_default: tempForm.is_default,
        status: tempForm.status,
      }

      if (tempForm.id === 0) {
        await addData(payload)
        ElMessage.success('新增成功')
      } else {
        await editData(payload)
        ElMessage.success('修改成功')
      }
      dialogVisible.value = false
      getList()
    } finally {
      submitLoading.value = false
    }
  })
}

const handleSetDefault = (row: any) => {
  ElMessageBox.confirm(`确认将配置【${row.name}】设为全局默认短信服务吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const payload: SmsConfigItem = {
      id: row.id,
      name: row.name,
      provider: row.provider,
      config: typeof row.config === 'string' ? row.config : JSON.stringify(row.config),
      status: row.status,
      is_default: 1, // 设为默认
    }
    await editData(payload)
    ElMessage.success('设置成功')
    getList()
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确认删除短信配置【${row.name}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'error',
  }).then(async () => {
    await delData({ id: row.id })
    ElMessage.success('删除成功')
    getList()
  })
}

const getProviderName = (provider: string) => {
  const map: Record<string, string> = {
    tencent: '腾讯云 SMS',
    aliyun: '阿里云 SMS',
  }
  return map[provider] || provider
}

const getProviderTag = (provider: string) => {
  const map: Record<string, string> = {
    tencent: '',
    aliyun: 'warning',
  }
  return map[provider] || ''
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
.pagination {
  margin-top: 16px;
}
</style>