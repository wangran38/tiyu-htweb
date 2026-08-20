<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.title"
        placeholder="菜单名称"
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
        添加菜单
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
      <el-table-column label="ID" prop="id" align="center" width="80" />
      <el-table-column label="父级ID" prop="pid" align="center" width="90" />
      <el-table-column label="菜单名称" prop="title" align="center" width="130" />
      <el-table-column label="页面路由" prop="pathname" align="center" width="130" />
      <el-table-column label="菜单路由" prop="component" min-width="150" />
      <el-table-column label="图标" prop="icon" align="center" width="100" />
      <el-table-column label="类型" prop="type" align="center" width="90" />
      <el-table-column label="子菜单" prop="ismenu" align="center" width="90" />
      <el-table-column label="排序" prop="weigh" align="center" width="90" />
      <el-table-column label="状态" prop="status" align="center" width="90" />
      <el-table-column label="操作" align="center" width="230" fixed="right">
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

    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 500px; margin-left: 30px"
      >
        <el-form-item label="父级ID" prop="pid">
          <el-input v-model.number="temp.pid" placeholder="0 表示顶级" />
        </el-form-item>
        <el-form-item label="菜单名称" prop="title">
          <el-input v-model="temp.title" />
        </el-form-item>
        <el-form-item label="页面路由" prop="pathname">
          <el-input v-model="temp.pathname" />
        </el-form-item>
        <el-form-item label="菜单路由" prop="component">
          <el-input v-model="temp.component" />
        </el-form-item>
        <el-form-item label="菜单图标" prop="icon">
          <el-input v-model="temp.icon" />
        </el-form-item>
        <el-form-item label="菜单类型" prop="type">
          <el-input v-model="temp.type" />
        </el-form-item>
        <el-form-item label="排序" prop="weigh">
          <el-input v-model.number="temp.weigh" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-input v-model="temp.status" />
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
import { Search, Refresh, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import { getlist, addRules, editMenu, delrules } from '@/api/admin/rules'

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)
const listQuery = reactive({
  limit: 10,
  page: 1,
  title: undefined as string | undefined,
})

const temp = reactive({
  id: undefined as number | undefined,
  pid: 0,
  title: '',
  pathname: '',
  component: '',
  icon: '',
  type: '',
  ismenu: '',
  weigh: 0,
  status: '',
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: 'Edit',
  create: 'Create',
}

const dataFormRef = ref<FormInstance>()

const rules = reactive<Record<string, FormItemRule[]>>({
  title: [{ required: true, message: '菜单名称不能为空', trigger: 'blur' }],
})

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
  listQuery.limit = 10
  listQuery.page = 1
  listQuery.title = undefined
  getList()
}

const resetTemp = () => {
  temp.id = undefined
  temp.pid = 0
  temp.title = ''
  temp.pathname = ''
  temp.component = ''
  temp.icon = ''
  temp.type = ''
  temp.ismenu = ''
  temp.weigh = 0
  temp.status = ''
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
    addRules(temp).then(() => {
      list.value.unshift({ ...temp })
      dialogFormVisible.value = false
      ElMessage.success('创建成功')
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
    editMenu({ ...temp }).then(() => {
      const index = list.value.findIndex((v) => v.id === temp.id)
      if (index !== -1) {
        list.value.splice(index, 1, { ...temp })
      }
      dialogFormVisible.value = false
      ElMessage.success('更新成功')
    })
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该菜单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      delrules({ id: row.id }).then(() => {
        ElMessage.success('删除成功')
        getList()
      })
    })
    .catch(() => {})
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
}
</style>
