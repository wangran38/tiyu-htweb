<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.name"
        placeholder="分类名称"
        style="width: 200px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.code"
        placeholder="分类编码"
        style="width: 200px"
        class="filter-item"
        @keyup.enter="handleFilter"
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
        添加分类
      </el-button>
    </div>

    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column label="ID" prop="id" align="center" width="70" />
      <el-table-column label="图标" align="center" width="80">
        <template #default="{ row }">
          <el-image
            v-if="row.icon && (row.icon.startsWith('http') || row.icon.startsWith('/'))"
            :src="row.icon"
            style="width: 30px; height: 30px"
            fit="cover"
          />
          <span v-else class="category-icon">{{ row.icon || '📁' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="分类名称" prop="name" align="center" width="160" />
      <el-table-column label="分类编码" prop="code" align="center" width="140" />
      <el-table-column label="父级分类" align="center" width="120">
        <template #default="{ row }">{{ getParentName(row.parent_id) }}</template>
      </el-table-column>
      <el-table-column label="描述" prop="description" align="center" min-width="180" show-overflow-tooltip />
      <el-table-column label="排序" prop="sort" align="center" width="80" />
      <el-table-column label="状态" align="center" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 1" type="success">启用</el-tag>
          <el-tag v-else type="info">禁用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" width="160">
        <template #default="{ row }">
          {{ row.created_at ? formatTime(row.created_at) : '—' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleUpdate(row)">修改</el-button>
          <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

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

    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]" width="600px">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 480px; margin-left: 30px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="temp.name" placeholder="如：餐饮美食" />
        </el-form-item>
        <el-form-item label="分类编码" prop="code">
          <el-input v-model="temp.code" placeholder="如：CATERING" />
        </el-form-item>
        
        <el-form-item label="父级分类" prop="parent_id">
          <el-select v-model="temp.parent_id" placeholder="请选择父级分类" filterable style="width: 100%">
            <el-option label="顶级分类 (无父级)" :value="0" />
            <el-option
              v-for="item in parentOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
              :disabled="item.id === temp.id"
            />
          </el-select>
        </el-form-item>

        <!-- 自定义 HTTP 请求图片上传组件 -->
        <el-form-item label="分类图标" prop="icon">
          <el-upload
            class="avatar-uploader"
            action=""
            :http-request="customUpload"
            :show-file-list="false"
            :before-upload="beforeUpload"
          >
            <img v-if="temp.icon" :src="temp.icon" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">建议尺寸 200x200，支持 jpg/png/gif/webp</div>
        </el-form-item>

        <el-form-item label="排序权重" prop="sort">
          <el-input-number v-model="temp.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="temp.status">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类描述" prop="description">
          <el-input v-model="temp.description" type="textarea" :rows="3" placeholder="分类简要说明" />
        </el-form-item>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Search, Refresh, Edit, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormItemRule, UploadProps, UploadRequestOptions } from 'element-plus'

// 分类业务 API
import { getlist, addData, editData, delData } from '@/api/admin/shopCategory'
// 通用图片上传 API
import { uploadImage } from '@/api/admin/upload'

const list = ref<any[]>([])
const parentOptions = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)

const listQuery = reactive({
  limit: 20,
  page: 1,
  name: undefined as string | undefined,
  code: undefined as string | undefined,
  parent_id: -1
})

const temp = reactive({
  id: undefined as number | undefined,
  name: '',
  code: '',
  parent_id: 0,
  icon: '',
  sort: 0,
  status: 1,
  description: '',
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: '修改分类',
  create: '添加分类',
}

const dataFormRef = ref<FormInstance>()

const rules = reactive<Record<string, FormItemRule[]>>({
  name: [{ required: true, message: '分类名称不能为空', trigger: 'blur' }],
  code: [{ required: true, message: '分类编码不能为空', trigger: 'blur' }],
})

// 上传前拦截校验
const beforeUpload: UploadProps['beforeUpload'] = (rawFile) => {
  const isImage = rawFile.type.startsWith('image/')
  const isLt5M = rawFile.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('上传文件必须是图片格式!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return true
}

// 自定义上传覆盖 Element Plus 默认的 action 行为
const customUpload = (options: UploadRequestOptions) => {
  const formData = new FormData()
  formData.append('file', options.file)

  return uploadImage(formData)
    .then((res: any) => {
      if (res.code === 200) {
        temp.icon = res.data.url
        ElMessage.success('图标上传成功')
      } else {
        ElMessage.error(res.msg || '图片上传失败')
      }
    })
    .catch((err) => {
      ElMessage.error('图片上传出现异常')
      console.error(err)
    })
}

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
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const getParentName = (parentId: number) => {
  if (!parentId) return '顶级分类'
  const parent = parentOptions.value.find((item) => item.id === parentId)
  return parent ? parent.name : `ID: ${parentId}`
}

const getList = () => {
  listLoading.value = true
  getlist({ ...listQuery })
    .then((response: any) => {
      list.value = response.data.listdata || []
      total.value = response.data.totalnum || 0
      listLoading.value = false
    })
    .catch(() => {
      listLoading.value = false
    })
}

const fetchParentOptions = () => {
  getlist({ limit: 9999, page: 1, parent_id: -1 }).then((response: any) => {
    parentOptions.value = response.data.listdata || []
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
  listQuery.code = undefined
  listQuery.parent_id = -1
  getList()
}

const resetTemp = () => {
  temp.id = undefined
  temp.name = ''
  temp.code = ''
  temp.parent_id = 0
  temp.icon = ''
  temp.sort = 0
  temp.status = 1
  temp.description = ''
}

const handleCreate = () => {
  resetTemp()
  fetchParentOptions()
  dialogStatus.value = 'create'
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
      fetchParentOptions()
    })
  })
}

const handleUpdate = (row: any) => {
  Object.assign(temp, row)
  fetchParentOptions()
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })
}

const updateData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    editData({ ...temp }).then(() => {
      dialogFormVisible.value = false
      ElMessage.success('更新成功')
      getList()
      fetchParentOptions()
    })
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该商家分类吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      delData({ id: row.id }).then(() => {
        ElMessage.success('删除成功')
        getList()
        fetchParentOptions()
      })
    })
    .catch(() => {})
}

onMounted(() => {
  getList()
  fetchParentOptions()
})
</script>

<style lang="scss" scoped>
.app-container {
  padding: 20px;

  .filter-container {
    margin-bottom: 20px;

    .filter-item {
      margin-right: 10px;
    }
  }

  .pagination {
    margin-top: 20px;
    justify-content: center;
  }

  .category-icon {
    font-size: 20px;
  }

  .avatar-uploader {
    :deep(.el-upload) {
      border: 1px dashed var(--el-border-color);
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: var(--el-transition-duration-fast);

      &:hover {
        border-color: var(--el-color-primary);
      }
    }
  }

  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 80px;
    height: 80px;
    text-align: center;
  }

  .avatar {
    width: 80px;
    height: 80px;
    display: block;
    object-fit: cover;
  }

  .upload-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
    line-height: 1.2;
  }
}
</style>