<template>
  <div class="app-container">
    <!-- 筛选工具栏 -->
    <div class="filter-container">
      <el-input
        v-model="listQuery.title"
        placeholder="菜单名称"
        style="width: 200px"
        class="filter-item"
        clearable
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

    <!-- 数据表格 -->
    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column label="ID" prop="id" align="center" width="80" />
      <el-table-column label="父级菜单" align="center" width="130">
        <template #default="{ row }">{{ getParentName(row.pid) }}</template>
      </el-table-column>
      <el-table-column label="菜单名称" prop="title" align="center" width="130" />
      <el-table-column label="页面路由" prop="pathname" align="center" width="130" />
      <el-table-column label="菜单路由" prop="component" min-width="150" />
      <el-table-column label="图标" align="center" width="100">
        <template #default="{ row }">
          <el-icon v-if="isElementIcon(row.icon)"><component :is="row.icon" /></el-icon>
          <svg-icon v-else-if="row.icon" :icon-class="row.icon" />
          <span v-else>—</span>
        </template>
      </el-table-column>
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

    <!-- 分页控件 -->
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

    <!-- 新增/修改 弹窗 -->
    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]">
      <el-form
        ref="dataFormRef"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 500px; margin-left: 30px"
      >
<el-form-item label="父级菜单" prop="pid">
          <el-tree-select
            v-model="temp.pid"
            :data="menuTreeOptions"
            node-key="id"
            :props="{ label: 'label', value: 'id', children: 'children' }"
            check-strictly
            :render-after-expand="false"
            default-expand-all
            clearable
            placeholder="请选择父级菜单（不选为顶级）"
            style="width: 100%"
          />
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
          <IconSelect v-model="temp.icon" />
        </el-form-item>
        <el-form-item label="是否菜单" prop="ismenu">
          <el-switch
            v-model="temp.ismenu"
            :active-value="1"
            :inactive-value="0"
            active-text="菜单栏目"
            inactive-text="权限文件"
          />
        </el-form-item>
        <el-form-item label="排序" prop="weigh">
          <el-input v-model.number="temp.weigh" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="temp.status" style="width: 100%">
            <el-option label="正常" value="normal" />
            <el-option label="隐藏" value="hidden" />
          </el-select>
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
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { Search, Refresh, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import IconSelect from '@/components/IconSelect/index.vue'
import { getlist, addRules, editMenu, delrules } from '@/api/admin/rules'

// Element Plus 官方图标名集合，用于判断 icon 是否能直接渲染为组件
const elementIconNames = Object.keys(ElementPlusIconsVue).filter((name) => /^[A-Z]/.test(name))
const isElementIcon = (name?: string) => !!name && elementIconNames.includes(name)

const list = ref<any[]>([])
const total = ref(0)
const listLoading = ref(true)
// 父级菜单下拉树选项（由列表数据构建）
const menuTreeOptions = ref<any[]>([])
// 全量菜单（id -> 记录），用于构建树及排除自身/后代
const allMenus = ref<any[]>([])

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
  type: 'file', // 菜单类型：表单已隐藏，固定默认值
  ismenu: 1,
  weigh: 0,
  status: 'normal',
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

// 将平铺的菜单列表构建为树形选项（统一转换为 Number 类型，解决字符串数字不匹配导致的无法回显问题）
const buildMenuTree = (menus: any[], excludeId?: number): any[] => {
  const map = new Map<number, any>()
  menus.forEach((m) => {
    const id = Number(m.id)
    const pid = Number(m.pid || 0)
    map.set(id, { id, label: m.title, pid, children: [] })
  })

  const roots: any[] = []
  menus.forEach((m) => {
    const id = Number(m.id)
    const pid = Number(m.pid || 0)
    const node = map.get(id)
    if (!node) return
    const parent = map.get(pid)
    if (parent && parent.id !== id) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })

  // 编辑时排除自身及其后代，防止把自己挂到自己子树下
  const prune = (nodes: any[]): any[] => {
    if (excludeId === undefined) return nodes
    return nodes
      .filter((n) => n.id !== Number(excludeId))
      .map((n) => ({ ...n, children: prune(n.children) }))
  }
  return prune(roots)
}

// 拉取全量菜单并重建下拉树选项 (使用 async/await 确保异步流程准确)
const refreshMenuOptions = async (excludeId?: number) => {
  try {
    const response: any = await getlist({ limit: 9999, page: 1 })
    allMenus.value = response.data.listdata || []
    menuTreeOptions.value = buildMenuTree(allMenus.value, excludeId)
  } catch (error) {
    console.error('获取全量菜单失败:', error)
  }
}

// 根据父级 ID 显示父级菜单名称（表格用）
const getParentName = (pid: number | string) => {
  const numericPid = Number(pid || 0)
  if (!numericPid) return '顶级'
  const parent = allMenus.value.find((m) => Number(m.id) === numericPid)
  return parent ? parent.title : `ID: ${numericPid}`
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
  temp.type = 'file'
  temp.ismenu = 1
  temp.weigh = 0
  temp.status = 'normal'
}

const handleCreate = () => {
  resetTemp()
  // 先打开弹窗，再异步加载可选父级菜单，避免等待接口导致“点击无反应”
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })
  refreshMenuOptions()
}

const createData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    addRules(temp)
      .then(() => {
        refreshMenuOptions() // 新增了菜单，同步刷新父级选项
        dialogFormVisible.value = false
        ElMessage.success('创建成功')
        getList()
      })
      .catch((err: any) => {
        ElMessage.error(err?.msg || err?.message || '创建失败')
      })
  })
}

const handleUpdate = (row: any) => {
  const currentId = Number(row.id)
  const currentPid = Number(row.pid || 0)

  // 1. 先赋值并立即打开弹窗，避免等待接口导致“点击无反应”
  Object.assign(temp, row, {
    id: currentId,
    pid: currentPid,
    type: row.type || 'file',
    status: row.status || 'normal',
    ismenu: row.ismenu ?? 1,
  })
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value?.clearValidate()
  })

  // 2. 异步刷新父级菜单树（排除自身及其后代）
  refreshMenuOptions(currentId)
}

const updateData = () => {
  dataFormRef.value?.validate((valid) => {
    if (!valid) return
    editMenu({ ...temp })
      .then(() => {
        refreshMenuOptions() // 菜单结构可能变化，同步刷新父级选项
        dialogFormVisible.value = false
        ElMessage.success('更新成功')
        getList()
      })
      .catch((err: any) => {
        ElMessage.error(err?.msg || err?.message || '更新失败')
      })
  })
}

const handleDelete = (row: any) => {
  const ruleId = row.id ?? row.Id
  if (ruleId === undefined || ruleId === null || ruleId === '') {
    ElMessage.error('菜单 ID 不存在，无法删除')
    return
  }

  ElMessageBox.confirm('确认删除该菜单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      delrules({ id: ruleId }).then(() => {
        ElMessage.success('删除成功')
        refreshMenuOptions() // 菜单被删除，同步刷新父级选项
        getList()
      })
    })
    .catch(() => {})
}

onMounted(() => {
  getList()
  refreshMenuOptions() // 初始化父级菜单下拉选项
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