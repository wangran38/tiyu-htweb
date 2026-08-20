import request from '@/utils/request'

// 规则/菜单列表
export function getlist(params: any) {
  return request({
    url: '/admin/getruleslist',
    method: 'post',
    data: params,
  })
}

// 新增规则/菜单
export function addRules(params: any) {
  return request({
    url: '/admin/addrules',
    method: 'post',
    data: params,
  })
}

// 编辑规则/菜单
export function editMenu(params: any) {
  return request({
    url: '/admin/editrules',
    method: 'post',
    data: params,
  })
}

// 删除规则/菜单
export function delrules(params: any) {
  return request({
    url: '/admin/delrules',
    method: 'post',
    data: params,
  })
}
