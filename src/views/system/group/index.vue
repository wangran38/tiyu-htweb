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

    <!-- 表格部分 -->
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

    <!-- 分页部分 -->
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

    <!-- 新增/修改 对话框 -->
    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 400px; margin-left: 50px"
      >
        <!-- 父级ID：使用 /admin/getgrouptree 返回的数据 -->
        <el-form-item label="父级节点" prop="pid">
          <el-tree-select
            v-model="temp.pid"
            :data="processedGroupTree"
            node-key="id"
            check-strictly
            :props="{ label: 'name', children: 'children', disabled: 'disabled' }"
            placeholder="请选择父级节点（不选默认为顶级）"
            style="width: 100%"
            clearable
          />
        </el-form-item>

        <el-form-item label="组别名称" prop="name">
          <el-input v-model="temp.name" placeholder="请输入组别名称" />
        </el-form-item>

        <!-- 菜单规则：支持全选、子菜单展示、默认全展开 -->
        <el-form-item label="菜单规则" prop="rules">
          <el-tree-select
            v-model="selectedRules"
            :data="menuTreeData"
            multiple
            show-checkbox
            default-expand-all
            node-key="id"
            :props="menuTreeProps"
            placeholder="请选择菜单权限"
            style="width: 100%"
            collapse-tags
            collapse-tags-tooltip
            clearable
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
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { Search, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'

// 导入相关接口
import {
  getlist,
  getGroupTree,
  getMenuByRules,
  addGroup,
  editGroup,
  delGroup,
} from '@/api/admin/group'

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)

const groupTreeData = ref<any[]>([]) // 父级组别树结构 (来自于 /admin/getgrouptree)
const menuTreeData = ref<any[]>([])  // 菜单规则树结构 (来自于 /admin/getmenubyrules)

// 菜单下拉树配置
const menuTreeProps = {
  label: 'title',
  children: 'children',
  value: 'id',
}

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

// 深度递归提取菜单树中所有节点的 ID（包含叶子节点）
const getAllNodeIds = (nodes: any[]): number[] => {
  let ids: number[] = []
  if (!Array.isArray(nodes)) return ids
  for (const node of nodes) {
    if (node && node.id !== undefined && node.id !== null) {
      ids.push(Number(node.id))
    }
    if (node && Array.isArray(node.children) && node.children.length > 0) {
      ids = ids.concat(getAllNodeIds(node.children))
    }
  }
  return ids
}

// 计算属性：规则字符串与数组的双向绑定（适配 "*" 超管全选逻辑及子节点选中）
const selectedRules = computed({
  get() {
    if (!temp.rules) return []
    // 如果是超级管理员 '*'，自动选中全量节点 ID
    if (temp.rules.trim() === '*') {
      return getAllNodeIds(menuTreeData.value)
    }
    return temp.rules
      .split(',')
      .filter(Boolean)
      .map((id) => (isNaN(Number(id)) ? id : Number(id)))
  },
  set(val: (string | number)[]) {
    if (!val || val.length === 0) {
      temp.rules = ''
      return
    }
    const allIds = getAllNodeIds(menuTreeData.value)
    // 如果选中的节点数量等于总节点数，提交为 '*'
    if (allIds.length > 0 && val.length === allIds.length) {
      temp.rules = '*'
    } else {
      temp.rules = val.join(',')
    }
  },
})

// 计算属性：生成带有“顶级节点”选项的组别树，并自动禁用自身节点
const processedGroupTree = computed(() => {
  const markDisabled = (nodes: any[]): any[] => {
    if (!Array.isArray(nodes)) return []
    return nodes.map((node) => {
      const isSelf = temp.id !== undefined && temp.id !== null && Number(node.id) === Number(temp.id)
      const hasChildren = Array.isArray(node.children) && node.children.length > 0

      return {
        id: node.id,
        name: node.name || node.title || `节点 ${node.id}`,
        disabled: isSelf, // 禁用自身节点
        children: hasChildren ? markDisabled(node.children) : undefined,
      }
    })
  }

  const formattedTree = markDisabled(groupTreeData.value)

  return [
    {
      id: 0,
      name: '顶级节点 (PID: 0)',
      children: formattedTree.length > 0 ? formattedTree : undefined,
    },
  ]
})

const dialogFormVisible = ref(false)
const dialogStatus = ref<'create' | 'update'>('create')
const textMap: Record<string, string> = {
  update: '编辑用户组',
  create: '添加用户组',
}

const dataFormRef = ref<FormInstance>()

const rules = reactive<Record<string, FormItemRule[]>>({
  name: [{ required: true, message: '组别名称不能为空', trigger: 'blur' }],
})

// 1. 获取用户组分页列表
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

// 2. 调用 /admin/getgrouptree 获取父级组别树
const fetchGroupTree = () => {
  getGroupTree()
    .then((res: any) => {
      const data = res?.data?.listdata || res?.data || []
      groupTreeData.value = Array.isArray(data) ? data : []
    })
    .catch((err) => {
      console.error('获取父级角色组树失败:', err)
      groupTreeData.value = []
    })
}

// 3. 调用 /admin/getmenubyrules 获取菜单规则树
const fetchMenuTree = () => {
  getMenuByRules({ rules: '*' })
    .then((res: any) => {
      const data = res?.data?.listdata || res?.data || []
      menuTreeData.value = Array.isArray(data) ? data : []
    })
    .catch((err) => {
      console.error('获取菜单规则树失败:', err)
      menuTreeData.value = []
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
    addGroup(temp).then((res: any) => {
      if (res.code === 200) {
        dialogFormVisible.value = false
        ElMessage.success('创建成功')
        getList()
        fetchGroupTree()
      } else {
        ElMessage.error(res.message || '创建失败')
      }
    })
  })
}

const handleUpdate = (row: any) => {
  resetTemp()
  temp.id = Number(row.id)
  temp.pid = Number(row.pid) || 0
  temp.name = row.name || ''
  temp.rules = row.rules || ''

  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })
}

const updateData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    editGroup({ ...temp }).then((res: any) => {
      if (res.code === 200) {
        dialogFormVisible.value = false
        ElMessage.success('更新成功')
        getList()
        fetchGroupTree()
      } else {
        ElMessage.error(res.message || '更新失败')
      }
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
      delGroup({ id: row.id }).then((res: any) => {
        if (res.code === 200) {
          ElMessage.success('删除成功')
          getList()
          fetchGroupTree()
        } else {
          ElMessage.error(res.message || '删除失败')
        }
      })
    })
    .catch(() => {})
}

onMounted(() => {
  getList()
  fetchGroupTree()
  fetchMenuTree()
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