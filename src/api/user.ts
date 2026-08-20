import request from '@/utils/request'

// 登录：后端 gin 用 form tag + ShouldBind，必须发 form-urlencoded
export function login(data: { username: string; password: string }) {
  const params = new URLSearchParams()
  params.append('username', data.username.trim())
  params.append('password', data.password)
  return request({ url: '/admin/login', method: 'post', data: params })
}

// 获取当前用户信息（后端从 Authorization header 读 token）
export function getInfo(token: string) {
  return request({ url: '/admin/getinfo', method: 'post', params: { token } })
}

// 退出登录
export function logout() {
  return request({ url: '/admin/logout', method: 'post' })
}

// 管理员列表
export function getlist(data: any) {
  return request({ url: '/admin/getadminlist', method: 'post', data })
}

// 新增管理员
export function addAdmin(data: any) {
  return request({ url: '/admin/addadminlist', method: 'post', data })
}

// 编辑管理员
export function editAdmin(data: any) {
  return request({ url: '/admin/editadminlist', method: 'post', data })
}

// 删除管理员
export function delAdmin(data: any) {
  return request({ url: '/admin/deladminlist', method: 'post', data })
}
