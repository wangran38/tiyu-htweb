<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.name"
        placeholder="地区名称"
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
        添加地区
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
      <el-table-column label="ID" prop="Id" align="center" width="80" />
      <el-table-column label="父级ID" prop="Pid" align="center" width="90" />
      <el-table-column label="简称" prop="shortname" align="center" width="120" />
      <el-table-column label="全称" prop="name" align="center" width="150" />
      <el-table-column label="层级" prop="status" align="center" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.status === 1" type="success">省</el-tag>
          <el-tag v-else-if="row.status === 2" type="warning">市</el-tag>
          <el-tag v-else-if="row.status === 3" type="info">区/县</el-tag>
          <span v-else>{{ row.status }}</span>
        </template>
      </el-table-column>
      <el-table-column label="区号" prop="code" align="center" width="100" />
      <el-table-column label="邮编" prop="zip" align="center" width="100" />
      <el-table-column label="首字母" prop="first" align="center" width="90" />
      <el-table-column label="拼音" prop="pingyin" align="center" min-width="140" />
      <el-table-column label="完整名称" prop="mergename" align="center" min-width="200" />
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

    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 500px; margin-left: 30px"
      >
        <el-form-item label="父级ID" prop="Pid">
          <el-input v-model.number="temp.Pid" placeholder="0 表示顶级" />
        </el-form-item>
        <el-form-item label="简称" prop="shortname">
          <el-input v-model="temp.shortname" />
        </el-form-item>
        <el-form-item label="全称" prop="name">
          <el-input v-model="temp.name" />
        </el-form-item>
        <el-form-item label="层级" prop="status">
          <el-select v-model="temp.status" placeholder="选择层级">
            <el-option :value="1" label="省" />
            <el-option :value="2" label="市" />
            <el-option :value="3" label="区/县" />
          </el-select>
        </el-form-item>
        <el-form-item label="区号" prop="code">
          <el-input v-model="temp.code" />
        </el-form-item>
        <el-form-item label="邮编" prop="zip">
          <el-input v-model="temp.zip" />
        </el-form-item>
        <el-form-item label="首字母" prop="first">
          <el-input v-model="temp.first" />
        </el-form-item>
        <el-form-item label="拼音" prop="pingyin">
          <el-input v-model="temp.pingyin" />
        </el-form-item>
        <el-form-item label="完整名称" prop="mergename">
          <el-input v-model="temp.mergename" />
        </el-form-item>
        <el-form-item label="经度" prop="lng">
          <el-input v-model="temp.lng" />
        </el-form-item>
        <el-form-item label="纬度" prop="lat">
          <el-input v-model="temp.lat" />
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
import { getlist, addCity, editCity, delCity } from '@/api/admin/city'

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)
const listQuery = reactive({
  limit: 20,
  page: 1,
  name: undefined as string | undefined,
})

const temp = reactive({
  Id: undefined as number | undefined,
  Pid: 0,
  shortname: '',
  name: '',
  status: 1,
  mergename: '',
  pingyin: '',
  code: '',
  zip: '',
  first: '',
  lng: '',
  lat: '',
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: 'Edit',
  create: 'Create',
}

const dataFormRef = ref<FormInstance>()

const rules = reactive<Record<string, FormItemRule[]>>({
  name: [{ required: true, message: '全称不能为空', trigger: 'blur' }],
  shortname: [{ required: true, message: '简称不能为空', trigger: 'blur' }],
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
  listQuery.limit = 20
  listQuery.page = 1
  listQuery.name = undefined
  getList()
}

const resetTemp = () => {
  temp.Id = undefined
  temp.Pid = 0
  temp.shortname = ''
  temp.name = ''
  temp.status = 1
  temp.mergename = ''
  temp.pingyin = ''
  temp.code = ''
  temp.zip = ''
  temp.first = ''
  temp.lng = ''
  temp.lat = ''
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
    addCity({ ...temp }).then(() => {
      list.value.unshift({ ...temp })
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
    editCity({ ...temp }).then(() => {
      const index = list.value.findIndex((v) => v.Id === temp.Id)
      if (index !== -1) {
        list.value.splice(index, 1, { ...temp })
      }
      dialogFormVisible.value = false
      ElMessage.success('更新成功')
    })
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该地区吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      delCity({ id: row.Id }).then(() => {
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
