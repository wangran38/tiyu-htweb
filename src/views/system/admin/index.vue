<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.title"
        placeholder="用户名"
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
        添加用户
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
      <el-table-column label="用户名" prop="username" align="center" width="150" />
      <el-table-column label="所属组别" prop="groupname" min-width="150" />
      <el-table-column label="操作" align="center" width="280">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleUpdate(row)">修改</el-button>
          <el-button type="warning" size="small" @click="handleResetPassword(row)">重置密码</el-button>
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

    <!-- 添加 / 编辑弹窗 -->
    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 400px; margin-left: 30px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="temp.username" placeholder="请输入用户名" />
        </el-form-item>
        
        <!-- 树形下拉选择组件 -->
        <el-form-item label="所属组别" prop="group_id">
          <el-tree-select
            v-model="temp.group_id"
            :data="groupOptions"
            :props="treeSelectProps"
            check-strictly
            placeholder="请选择组别"
            style="width: 100%"
          />
        </el-form-item>

        <!-- 仅在新建时显示初始密码设定输入框 -->
        <el-form-item v-if="dialogStatus === 'create'" label="密码" prop="password">
          <el-input v-model="temp.password" type="password" placeholder="留空默认为 pg123456" />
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

// 引入 api 模块
import { 
  getAdminList, 
  addAdmin, 
  editAdmin, 
  delAdmin, 
  resetPassword, 
  getGroupTree 
} from '@/api/admin/admin'

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)
const groupOptions = ref<any[]>([]) // 存放组别树形数据

// 配置 el-tree-select 的字段映射规则
const treeSelectProps = {
  value: 'id',
  label: 'name',
  children: 'children'
}

const listQuery = reactive({
  limit: 20,
  page: 1,
  title: undefined as string | undefined,
})

const temp = reactive({
  id: undefined as number | undefined,
  username: '',
  group_id: undefined as number | string | undefined,
  password: '',
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: '编辑用户',
  create: '添加用户',
}

const dataFormRef = ref<FormInstance>()

const rules = reactive<Record<string, FormItemRule[]>>({
  username: [{ required: true, message: '用户名不能为空', trigger: 'blur' }],
  group_id: [{ required: true, message: '请选择所属组别', trigger: 'change' }],
})

// 提取后端 msg 或 message 信息
const getErrMsg = (res: any, defaultMsg: string) => {
  return res?.msg || res?.message || defaultMsg
}

// 1. 获取用户列表
const getList = () => {
  listLoading.value = true
  getAdminList(listQuery)
    .then((response: any) => {
      const resData = response.data || {}
      list.value = resData.listdata || []
      total.value = resData.totalnum || 0
      listLoading.value = false
    })
    .catch((err: any) => {
      listLoading.value = false
      ElMessage.error(getErrMsg(err, '获取用户列表失败'))
    })
}

// 2. 获取组别树形数据
const fetchGroupOptions = () => {
  getGroupTree()
    .then((res: any) => {
      if (String(res.code) === '200') {
        groupOptions.value = res.data || []
      } else {
        ElMessage.error(getErrMsg(res, '获取组别数据失败'))
      }
    })
    .catch((err: any) => {
      groupOptions.value = []
      ElMessage.error(getErrMsg(err, '获取组别数据失败'))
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
  temp.username = ''
  temp.group_id = undefined
  temp.password = ''
}

// 打开新增弹窗
const handleCreate = () => {
  resetTemp()
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })
}

// 提交新增数据
const createData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    addAdmin({
      username: temp.username,
      group_id: temp.group_id!,
      password: temp.password,
    })
      .then((res: any) => {
        if (String(res.code) === '200') {
          // 200 返回成功：关闭弹窗、提示成功信息并刷新当前列表页
          dialogFormVisible.value = false
          ElMessage.success(res.msg || '数据添加成功！')
          getList()
        } else {
          // 非 200 输出后端返回的错误信息（例如：该用户已经存在！）
          ElMessage.error(getErrMsg(res, '添加失败'))
        }
      })
      .catch((err: any) => {
        ElMessage.error(getErrMsg(err, '添加失败'))
      })
  })
}

// 打开编辑弹窗
const handleUpdate = (row: any) => {
  temp.id = row.id
  temp.username = row.username
  temp.group_id = row.gid || row.group_id
  temp.password = ''
  
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })
}

// 提交编辑数据
const updateData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    editAdmin({
      uid: temp.id!,
      username: temp.username,
      group_id: temp.group_id!,
    })
      .then((res: any) => {
        if (String(res.code) === '200') {
          // 200 返回成功：关闭弹窗、提示成功信息并刷新当前列表页
          dialogFormVisible.value = false
          ElMessage.success(res.msg || '更新成功！')
          getList()
        } else {
          ElMessage.error(getErrMsg(res, '更新失败'))
        }
      })
      .catch((err: any) => {
        ElMessage.error(getErrMsg(err, '更新失败'))
      })
  })
}

// 还原/重置密码为默认值 pg123456
const handleResetPassword = (row: any) => {
  ElMessageBox.confirm(`确认将用户 "${row.username}" 的密码重置为初始密码 (pg123456) 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      resetPassword(row.id)
        .then((res: any) => {
          if (String(res.code) === '200') {
            ElMessage.success(res.msg || '密码重置成功！')
            getList() // 成功后刷新列表
          } else {
            ElMessage.error(getErrMsg(res, '重置失败'))
          }
        })
        .catch((err: any) => {
          ElMessage.error(getErrMsg(err, '重置失败'))
        })
    })
    .catch(() => {})
}

// 删除用户
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确认删除管理员 "${row.username}" 吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      delAdmin(row.id)
        .then((res: any) => {
          if (String(res.code) === '200') {
            ElMessage.success(res.msg || '删除成功！')
            getList() // 成功后刷新列表
          } else {
            ElMessage.error(getErrMsg(res, '删除失败'))
          }
        })
        .catch((err: any) => {
          ElMessage.error(getErrMsg(err, '删除失败'))
        })
    })
    .catch(() => {})
}

onMounted(() => {
  getList()
  fetchGroupOptions()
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