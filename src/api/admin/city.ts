import request from '@/utils/request'

// 地区列表
export function getlist(data: any) {
  return request({
    url: '/admin/getcitylist',
    method: 'post',
    data,
  })
}

// 新增地区
export function addCity(data: any) {
  return request({
    url: '/admin/addcity',
    method: 'post',
    data,
  })
}

// 修改地区
export function editCity(data: any) {
  return request({
    url: '/admin/editcity',
    method: 'post',
    data,
  })
}

// 删除地区
export function delCity(data: any) {
  return request({
    url: '/admin/delcity',
    method: 'post',
    data,
  })
}
