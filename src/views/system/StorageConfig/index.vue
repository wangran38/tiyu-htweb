<template>
  <div class="app-container">
    <!-- 筛选工具栏 -->
    <div class="filter-container">
      <el-input
        v-model="listQuery.keyword"
        placeholder="配置名称"
        clearable
        style="width: 220px"
        @keyup.enter="handleFilter"
      />
      <el-select v-model="listQuery.provider" placeholder="存储服务商" clearable style="width: 160px">
        <el-option label="腾讯云 COS" value="tencent" />
        <el-option label="阿里云 OSS" value="aliyun" />
        <el-option label="七牛云 Kodo" value="qiniu" />
        <el-option label="本地存储" value="local" />
      </el-select>
      <el-select v-model="listQuery.status" placeholder="状态" clearable style="width: 140px">
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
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
      <el-table-column prop="is_default" label="默认存储" width="110" align="center">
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
      <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
      <el-table-column prop="created_at" label="创建时间" width="180" align="center" />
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
        <el-form-item label="存储服务商" prop="provider">
          <el-select v-model="tempForm.provider" placeholder="请选择服务商" style="width: 100%">
            <el-option label="腾讯云 COS" value="tencent" />
            <el-option label="阿里云 OSS" value="aliyun" />
            <el-option label="七牛云 Kodo" value="qiniu" />
            <el-option label="本地存储" value="local" />
          </el-select>
        </el-form-item>
        <el-form-item label="详细配置" prop="configStr">
          <el-input
            v-model="tempForm.configStr"
            type="textarea"
            :rows="6"
            placeholder='请输入 JSON 格式配置数据，例如：{"secret_id":"xxx","secret_key":"xxx","bucket":"mybucket","region":"ap-guangzhou"}'
          />
        </el-form-item>
        <el-form-item label="是否默认" prop="is_default">
          <el-radio-group v-model="tempForm.is_default">
            <el-radio :value="1">是</el-radio>
            <el-radio :value="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="tempForm.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="tempForm.remark" type="textarea" :rows="2" placeholder="备注信息" />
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
  addStorageConfig,
  deleteStorageConfig,
  getStorageConfigList,
  setDefaultStorageConfig,
  updateStorageConfig,
} from '@/api/admin/storageConfig'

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
  keyword: '',
  provider: '',
  status: undefined as number | undefined,
})

const tempForm = reactive({
  id: 0,
  name: '',
  provider: 'tencent',
  configStr: '',
  is_default: 0,
  status: 1,
  remark: '',
})

const rules = {
  name: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  provider: [{ required: true, message: '请选择存储服务商', trigger: 'change' }],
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
    const response = await getStorageConfigList(listQuery)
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
  listQuery.provider = ''
  listQuery.status = undefined
  handleFilter()
}

const resetTempForm = () => {
  tempForm.id = 0
  tempForm.name = ''
  tempForm.provider = 'tencent'
  tempForm.configStr = '{\n  "secret_id": "",\n  "secret_key": "",\n  "bucket": "",\n  "region": "",\n  "domain": ""\n}'
  tempForm.is_default = 0
  tempForm.status = 1
  tempForm.remark = ''
}

const handleCreate = () => {
  resetTempForm()
  dialogTitle.value = '新增存储配置'
  dialogVisible.value = true
}

const handleUpdate = (row: any) => {
  tempForm.id = row.id
  tempForm.name = row.name
  tempForm.provider = row.provider
  tempForm.configStr = typeof row.config === 'string' ? row.config : JSON.stringify(row.config, null, 2)
  tempForm.is_default = row.is_default
  tempForm.status = row.status
  tempForm.remark = row.remark
  dialogTitle.value = '编辑存储配置'
  dialogVisible.value = true
}

const submitData = async () => {
  if (!dataFormRef.value) return
  await dataFormRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      const payload = {
        ...tempForm,
        config: JSON.parse(tempForm.configStr),
      }

      if (tempForm.id === 0) {
        await addStorageConfig(payload)
        ElMessage.success('新增成功')
      } else {
        await updateStorageConfig(payload)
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
  ElMessageBox.confirm(`确认将配置【${row.name}】设为全局默认存储吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await setDefaultStorageConfig({ id: row.id })
    ElMessage.success('设置成功')
    getList()
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确认删除存储配置【${row.name}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'error',
  }).then(async () => {
    await deleteStorageConfig({ id: row.id })
    ElMessage.success('删除成功')
    getList()
  })
}

const getProviderName = (provider: string) => {
  const map: Record<string, string> = {
    tencent: '腾讯云 COS',
    aliyun: '阿里云 OSS',
    qiniu: '七牛云 Kodo',
    local: '本地存储',
  }
  return map[provider] || provider
}

const getProviderTag = (provider: string) => {
  const map: Record<string, string> = {
    tencent: '',
    aliyun: 'warning',
    qiniu: 'info',
    local: 'success',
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