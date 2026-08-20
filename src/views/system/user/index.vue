<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input v-model="listQuery.username" placeholder="用户名" style="width: 200px;" clearable @keyup.enter="handleFilter" />
      <el-input v-model="listQuery.nickname" placeholder="昵称" style="width: 200px;" clearable @keyup.enter="handleFilter" />
      <el-input v-model="listQuery.mobile" placeholder="手机号" style="width: 200px;" clearable @keyup.enter="handleFilter" />
      <el-select v-model="listQuery.status" placeholder="状态" clearable style="width: 140px;">
        <el-option label="正常" value="normal" />
        <el-option label="隐藏" value="hidden" />
        <el-option label="禁用" value="banned" />
      </el-select>
      <el-button type="primary" @click="handleFilter">查找</el-button>
      <el-button @click="handleReset">清空</el-button>
      <el-button type="success" @click="handleAdd">添加会员</el-button>
    </div>

    <el-table :data="list" border style="width: 100%; margin-top: 16px;">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="avatar" label="头像" width="80">
        <template #default="{ row }">
          <el-avatar :size="36" :src="row.avatar || defaultAvatar" />
        </template>
      </el-table-column>
      <el-table-column prop="username" label="用户名" width="140" />
      <el-table-column prop="nickname" label="昵称" width="140" />
      <el-table-column prop="realname" label="真实姓名" width="120" />
      <el-table-column prop="mobile" label="手机号" width="140" />
      <el-table-column prop="email" label="邮箱" width="180" />
      <el-table-column prop="gender" label="性别" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.gender === 1" type="primary">男</el-tag>
          <el-tag v-else-if="row.gender === 2" type="danger">女</el-tag>
          <el-tag v-else type="info">未知</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="favorite_teams" label="支持的球队" width="220" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.favorite_teams">{{ row.favorite_teams }}</span>
          <span v-else style="color: #c0c4cc;">—</span>
        </template>
      </el-table-column>
      <el-table-column prop="favorite_players" label="支持的球员" width="220" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.favorite_players">{{ row.favorite_players }}</span>
          <span v-else style="color: #c0c4cc;">—</span>
        </template>
      </el-table-column>
      <el-table-column prop="level" label="等级" width="80">
        <template #default="{ row }">
          <el-tag type="warning">LV{{ row.level }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="point" label="积分" width="100" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'normal'" type="success">正常</el-tag>
          <el-tag v-else-if="row.status === 'hidden'" type="info">隐藏</el-tag>
          <el-tag v-else-if="row.status === 'banned'" type="danger">禁用</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="注册时间" width="180">
        <template #default="{ row }">
          {{ formatTime(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column prop="last_login_at" label="最后登录" width="180">
        <template #default="{ row }">
          {{ row.last_login_at ? formatTime(row.last_login_at, true) : '—' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        v-show="total > 0"
        v-model:current-page="listQuery.page"
        v-model:page-size="listQuery.limit"
        :page-sizes="[10, 20, 30, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="getList"
      />
    </div>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="会员详情" width="640px">
      <div class="detail-grid">
        <div class="detail-row">
          <span class="label">ID：</span><span>{{ detail.id }}</span>
        </div>
        <div class="detail-row">
          <span class="label">用户名：</span><span>{{ detail.username }}</span>
        </div>
        <div class="detail-row">
          <span class="label">昵称：</span><span>{{ detail.nickname || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">真实姓名：</span><span>{{ detail.realname || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">手机号：</span><span>{{ detail.mobile || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">邮箱：</span><span>{{ detail.email || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">性别：</span>
          <el-tag v-if="detail.gender === 1" type="primary" size="small">男</el-tag>
          <el-tag v-else-if="detail.gender === 2" type="danger" size="small">女</el-tag>
          <el-tag v-else type="info" size="small">未知</el-tag>
        </div>
        <div class="detail-row">
          <span class="label">生日：</span><span>{{ detail.birthday || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">身份证号：</span><span>{{ detail.idcard || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">联系地址：</span><span>{{ detail.address || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">支持的球队：</span><span>{{ detail.favorite_teams || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">支持的球员：</span><span>{{ detail.favorite_players || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">等级：</span><el-tag type="warning" size="small">LV{{ detail.level }}</el-tag>
        </div>
        <div class="detail-row">
          <span class="label">积分：</span><span>{{ detail.point }}</span>
        </div>
        <div class="detail-row">
          <span class="label">最后登录 IP：</span><span>{{ detail.last_login_ip || '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">最后登录时间：</span><span>{{ detail.last_login_at ? formatTime(detail.last_login_at, true) : '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">注册时间：</span><span>{{ formatTime(detail.created_at) }}</span>
        </div>
        <div class="detail-row">
          <span class="label">当前状态：</span>
          <el-tag v-if="detail.status === 'normal'" type="success" size="small">正常</el-tag>
          <el-tag v-else-if="detail.status === 'hidden'" type="info" size="small">隐藏</el-tag>
          <el-tag v-else-if="detail.status === 'banned'" type="danger" size="small">禁用</el-tag>
        </div>
      </div>
      <el-divider />
      <div class="status-actions">
        <span class="status-label">状态操作：</span>
        <el-button
          type="success"
          :plain="detail.status !== 'normal'"
          :disabled="detail.status === 'normal'"
          @click="handleStatusChange('normal')"
        >启用</el-button>
        <el-button
          type="info"
          :plain="detail.status !== 'hidden'"
          :disabled="detail.status === 'hidden'"
          @click="handleStatusChange('hidden')"
        >隐藏</el-button>
        <el-button
          type="danger"
          :plain="detail.status !== 'banned'"
          :disabled="detail.status === 'banned'"
          @click="handleStatusChange('banned')"
        >禁用</el-button>
      </div>
    </el-dialog>

    <!-- 添加会员弹窗 -->
    <el-dialog v-model="dialogVisible" title="添加会员" width="640px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="form.username" placeholder="登录用户名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="昵称" prop="nickname">
              <el-input v-model="form.nickname" placeholder="昵称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="密码" prop="password">
              <el-input v-model="form.password" type="password" show-password placeholder="登录密码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="真实姓名">
              <el-input v-model="form.realname" placeholder="实名认证用" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="手机号">
              <el-input v-model="form.mobile" placeholder="手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="form.email" placeholder="邮箱" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="性别">
              <el-radio-group v-model="form.gender">
                <el-radio :value="1">男</el-radio>
                <el-radio :value="2">女</el-radio>
                <el-radio :value="0">未知</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生日">
              <el-date-picker v-model="form.birthday" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="等级">
              <el-input-number v-model="form.level" :min="1" :max="99" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="积分">
              <el-input-number v-model="form.point" :min="0" :max="999999" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="身份证号">
              <el-input v-model="form.idcard" placeholder="身份证号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%;">
                <el-option label="正常" value="normal" />
                <el-option label="隐藏" value="hidden" />
                <el-option label="禁用" value="banned" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="头像 URL">
          <el-input v-model="form.avatar" placeholder="头像图片地址" />
        </el-form-item>
        <el-form-item label="支持的球队">
          <el-input v-model="form.favorite_teams" type="textarea" :rows="2" placeholder="多个用逗号分开，例如：曼联,皇家马德里,巴塞罗那" />
        </el-form-item>
        <el-form-item label="支持的球员">
          <el-input v-model="form.favorite_players" type="textarea" :rows="2" placeholder="多个用逗号分开，例如：梅西,C罗,内马尔" />
        </el-form-item>
        <el-form-item label="联系地址">
          <el-input v-model="form.address" type="textarea" :rows="2" placeholder="联系地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance } from 'element-plus'
import { getUserlist, addUser, editUser } from '@/api/admin/user'

const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const list = ref<any[]>([])
const total = ref(0)
const listQuery = reactive({
  page: 1,
  limit: 20,
  username: '',
  nickname: '',
  mobile: '',
  status: '',
  sort: '-id'
})

// 详情弹窗
const detailVisible = ref(false)
const detail = reactive<any>({})

// 添加弹窗
const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const defaultForm = () => ({
  id: 0,
  username: '',
  password: '',
  nickname: '',
  avatar: '',
  realname: '',
  mobile: '',
  email: '',
  gender: 0,
  birthday: '',
  idcard: '',
  address: '',
  favorite_teams: '',
  favorite_players: '',
  point: 0,
  level: 1,
  status: 'normal'
})

const form = reactive(defaultForm())

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const formatTime = (t: any, isInt: boolean = false) => {
  if (!t) return '—'
  let d: Date
  if (isInt) {
    d = new Date(Number(t) * 1000)
  } else {
    d = new Date(t)
  }
  if (isNaN(d.getTime())) return '—'
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const getList = async () => {
  const res = await getUserlist(listQuery)
  list.value = res.data.listdata || []
  total.value = res.data.totalnum || 0
}

const handleFilter = () => {
  listQuery.page = 1
  getList()
}

const handleReset = () => {
  listQuery.username = ''
  listQuery.nickname = ''
  listQuery.mobile = ''
  listQuery.status = ''
  handleFilter()
}

const handleSizeChange = (size: number) => {
  listQuery.limit = size
  getList()
}

const handleAdd = () => {
  Object.assign(form, defaultForm())
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    await addUser(form)
    ElMessage.success('新增成功')
    dialogVisible.value = false
    getList()
  } finally {
    submitting.value = false
  }
}

// 查看详情
const handleView = (row: any) => {
  Object.assign(detail, row)
  detailVisible.value = true
}

// 详情底部状态切换
const handleStatusChange = async (status: string) => {
  await editUser({ id: detail.id, status })
  ElMessage.success('状态已更新')
  detail.status = status
  // 同步刷新列表对应行
  const item = list.value.find((r) => r.id === detail.id)
  if (item) item.status = status
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 24px;
  font-size: 14px;
}
.detail-row {
  display: flex;
  gap: 6px;
  align-items: center;
  min-height: 28px;
}
.detail-row .label {
  color: #909399;
  min-width: 100px;
  text-align: right;
}
.status-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  padding-top: 8px;
}
.status-label {
  color: #606266;
  font-weight: 500;
}
</style>
