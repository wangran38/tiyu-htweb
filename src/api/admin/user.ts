import request from '@/utils/request'

export function getUserlist(params: any) {
  return request({ url: '/admin/getuserlist', method: 'post', data: params })
}

export function addUser(params: any) {
  return request({ url: '/admin/adduser', method: 'post', data: params })
}

export function editUser(params: any) {
  return request({ url: '/admin/edituser', method: 'post', data: params })
}

export function delUser(params: any) {
  return request({ url: '/admin/deluser', method: 'post', data: params })
}
