import request from '@/utils/request'

// 用户组列表
export function getlist(params: any) {
  return request({
    url: '/admin/getgrouplist',
    method: 'post',
    data: params,
  })
}

// 新增用户组
export function addGroup(params: any) {
  return request({
    url: '/admin/addgroup',
    method: 'post',
    data: params,
  })
}

// 编辑用户组
export function editGroup(params: any) {
  return request({
    url: '/admin/editgroup',
    method: 'post',
    data: params,
  })
}

// 删除用户组
export function delGroup(params: any) {
  return request({
    url: '/admin/delgroup',
    method: 'post',
    data: params,
  })
}
