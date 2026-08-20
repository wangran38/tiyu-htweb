import request from '@/utils/request'

export function getlist(data: any) {
  return request({
    url: '/admin/getsportscategorylist',
    method: 'post',
    data,
  })
}

export function addData(data: any) {
  return request({
    url: '/admin/addsportscategory',
    method: 'post',
    data,
  })
}

export function editData(data: any) {
  return request({
    url: '/admin/editsportscategory',
    method: 'post',
    data,
  })
}

export function delData(data: any) {
  return request({
    url: '/admin/delsportscategory',
    method: 'post',
    data,
  })
}
