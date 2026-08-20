import request from '@/utils/request'

// 获取当前用户的菜单/权限树（动态路由数据源）
export function getMenu(params: any) {
  return request({ url: '/admin/getrule', method: 'post', data: params })
}

export function addMenu(params: any) {
  return request({ url: '/api/userinfo/addrules', method: 'post', data: params })
}

export function editMenu(params: any) {
  return request({ url: '/api/userinfo/editrules', method: 'post', data: params })
}

export function deleteMenu(params: any) {
  return request({ url: '/api/userinfo/delrules', method: 'post', data: params })
}
