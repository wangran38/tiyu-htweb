<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.name"
        placeholder="组别名称"
        style="width: 200px"
        class="filter-item"
        @keyup.enter="handleFilter"
      />
      <el-button class="filter-item" type="primary" :icon="Search" @click="handleFilter">
        查找
      </el-button>
      <el-button
        class="filter-item"
        style="margin-left: 10px"
        type="primary"
        :icon="Edit"
        @click="handleCreate"
      >
        添加用户组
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
      <el-table-column label="父级ID" prop="pid" align="center" width="110" />
      <el-table-column label="组别名称" prop="name" align="center" width="150" />
      <el-table-column label="菜单规则" prop="rules" min-width="150" />
      <el-table-column label="创建时间" prop="createtime" align="center" width="180" />
      <el-table-column label="操作" align="center" width="230">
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
        label-width="80px"
        style="width: 400px; margin-left: 50px"
      >
        <el-form-item label="父级ID" prop="pid">
          <el-input v-model.number="temp.pid" placeholder="0 表示顶级" />
        </el-form-item>
        <el-form-item label="组别名称" prop="name">
          <el-input v-model="temp.name" />
        </el-form-item>
        <el-form-item label="菜单规则" prop="rules">
          <el-input
            v-model="temp.rules"
            type="textarea"
            :rows="3"
            placeholder="菜单 ID，逗号分隔"
          />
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
import { Search, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import { getlist, addGroup, editGroup, delGroup } from '@/api/admin/group'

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
  pid: 0,
  name: '',
  rules: '',
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: 'Edit',
  create: 'Create',
}

const dataFormRef = ref<FormInstance>()

const rules = reactive<Record<string, FormItemRule[]>>({
  name: [{ required: true, message: '组别名称不能为空', trigger: 'blur' }],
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

const resetTemp = () => {
  temp.id = undefined
  temp.pid = 0
  temp.name = ''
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
    addGroup(temp).then(() => {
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
    editGroup({ ...temp }).then(() => {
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
  ElMessageBox.confirm('确认删除该用户组吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      delGroup({ id: row.id }).then(() => {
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
