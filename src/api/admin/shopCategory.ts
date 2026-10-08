import request from '@/utils/request'

export function getlist(data: any) {
  return request({
    url: '/admin/getshopcategorylist',
    method: 'post',
    data,
  })
}

export function addData(data: any) {
  return request({
    url: '/admin/addshopcategory',
    method: 'post',
    data,
  })
}

export function editData(data: any) {
  return request({
    url: '/admin/editshopcategory',
    method: 'post',
    data,
  })
}

export function delData(data: any) {
  return request({
    url: '/admin/delshopcategory',
    method: 'post',
    data,
  })
}