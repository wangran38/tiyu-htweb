import request from '@/utils/request'

// ================= 类型声明 Interface =================

// 用户列表查询参数类型
export interface AdminListParams {
  title?: string   // 模糊搜索关键词（对应 username）
  limit: number    // 每页条数
  page: number     // 页码
  sort?: string    // 排序，如 'id' 或 '-id'
}

// 新增用户提交参数类型
export interface AddAdminParams {
  username: string
  password?: string // 选填，不传后端默认 pg123456
  group_id: number | string
}

// 编辑用户提交参数类型（同时更新账号名与组别）
export interface EditAdminParams {
  uid: number | string
  username?: string
  group_id?: number | string
}

// 单独修改组别参数类型
export interface UpdateGroupParams {
  uid: number | string
  group_id: number | string
}

// 修改密码提交参数类型
export interface ChangePasswordParams {
  uid: number | string
  old_password: string
  new_password: string
}

// ================= API 请求函数 =================

/**
 * 1. 获取管理员列表
 */
export function getAdminList(data: AdminListParams) {
  return request({
    url: '/admin/getadminlist',
    method: 'post',
    data
  })
}

/**
 * 2. 新增管理员用户（同时关联组别）
 */
export function addAdmin(data: AddAdminParams) {
  return request({
    url: '/admin/add',
    method: 'post',
    data
  })
}

/**
 * 3. 编辑管理员用户（同时更新用户名与组别）
 */
export function editAdmin(data: EditAdminParams) {
  return request({
    url: '/admin/edit',
    method: 'post',
    data
  })
}

/**
 * 4. 删除管理员用户（事务同步清除关联）
 */
export function delAdmin(uid: number | string) {
  return request({
    url: '/admin/delete',
    method: 'post',
    data: { uid }
  })
}

/**
 * 5. 一键还原密码为默认值 (pg123456)
 */
export function resetPassword(uid: number | string) {
  return request({
    url: '/admin/resetpwd',
    method: 'post',
    data: { uid }
  })
}

/**
 * 6. 修改个人密码
 */
export function changePassword(data: ChangePasswordParams) {
  return request({
    url: '/admin/changepwd',
    method: 'post',
    data
  })
}

/**
 * 7. 获取角色/权限组列表（列表页表格分页展示使用）
 */
export function getGroupList(data?: any) {
  return request({
    url: '/admin/getgrouplist',
    method: 'post',
    data
  })
}

/**
 * 8. 单独修改组别 (备用)
 */
export function updateUserGroup(data: UpdateGroupParams) {
  return request({
    url: '/admin/updategroup',
    method: 'post',
    data
  })
}

// ================= 新增：树形结构 API =================

/**
 * 9. 获取角色组树形结构（专供下拉框、级联选择器 el-tree-select / el-cascader 使用，不分页）
 */
export function getGroupTree() {
  return request({
    url: '/admin/getgrouptree',
    method: 'post'
  })
}