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
          <span class="category-icon">{{ row.icon }}</span>
        </template>
      </el-table-column>
      <el-table-column label="分类名称" prop="name" align="center" width="160" />
      <el-table-column label="备注" prop="remark" align="center" width="180" />
      <el-table-column label="排序" prop="weigh" align="center" width="80" />
      <el-table-column label="状态" align="center" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'normal'" type="success">启用</el-tag>
          <el-tag v-else type="info">隐藏</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" width="160">
        <template #default="{ row }">
          {{ row.createtime ? formatTime(row.createtime) : '—' }}
        </template>
      </el-table-column>
      <el-table-column label="比赛规则" align="center" min-width="120">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleViewRules(row)">查看</el-button>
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

    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]" width="800px">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 680px; margin-left: 30px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="temp.name" placeholder="如：足球" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="temp.icon" placeholder="emoji 图标 如 ⚽" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="temp.remark" />
        </el-form-item>
        <el-form-item label="排序" prop="weigh">
          <el-input-number v-model="temp.weigh" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="temp.status">
            <el-option label="启用" value="normal" />
            <el-option label="隐藏" value="hidden" />
          </el-select>
        </el-form-item>
        <el-form-item label="比赛规则" prop="rules">
          <Editor v-model="temp.rules" />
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

    <el-dialog v-model="rulesViewVisible" title="比赛规则" width="800px">
      <div class="rules-content" v-html="currentRules"></div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { Search, Refresh, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import { getlist, addData, editData, delData } from '@/api/admin/sportsCategory'
import Editor from '@/components/Editor/index.vue'

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)
const listQuery = reactive({
  limit: 20,
  page: 1,
  name: undefined as string | undefined,
})

const temp = reactive({
  id: undefined as number | undefined,
  name: '',
  icon: '',
  remark: '',
  weigh: 0,
  status: 'normal',
  rules: '',
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: 'Edit',
  create: 'Create',
}

const dataFormRef = ref<FormInstance>()
const rulesViewVisible = ref(false)
const currentRules = ref('')

const rules = reactive<Record<string, FormItemRule[]>>({
  name: [{ required: true, message: '分类名称不能为空', trigger: 'blur' }],
})

const formatTime = (ts: any) => {
  if (!ts) return '—'
  // 兼容 ISO 字符串 和 Unix 时间戳两种格式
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

const getList = () => {
  listLoading.value = true
  getlist(listQuery)
    .then((response: any) => {
      list.value = response.data.listdata || []
      total.value = response.data.totalnum || 0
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
  listQuery.name = undefined
  getList()
}

const resetTemp = () => {
  temp.id = undefined
  temp.name = ''
  temp.icon = ''
  temp.remark = ''
  temp.weigh = 0
  temp.status = 'normal'
  temp.rules = ''
}

const handleCreate = () => {
  resetTemp()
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
    })
  })
}

const handleUpdate = (row: any) => {
  Object.assign(temp, row)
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
    })
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该赛事分类吗？', '提示', {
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

const handleViewRules = (row: any) => {
  currentRules.value = row.rules || ''
  rulesViewVisible.value = true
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
    }
  }

  .pagination {
    margin-top: 20px;
    justify-content: center;
  }

  .category-icon {
    font-size: 22px;
  }

  .rules-content {
    min-height: 200px;
    padding: 10px;
    line-height: 1.6;

    :deep(p) {
      margin: 0 0 8px 0;
    }

    :deep(img) {
      max-width: 100%;
    }
  }
}
</style>
