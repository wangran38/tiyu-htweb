import request from '@/utils/request' // 替换为你项目真实的 axios 实例路径

// 获取商家列表
export function getlist(data: any) {
  return request({
    url: '/admin/getshoplist',
    method: 'post',
    data
  })
}

// 获取商家详情
export function getDetail(data: { id: number }) {
  return request({
    url: '/admin/getshopdetail',
    method: 'post',
    data
  })
}

// 新增商家
export function addData(data: any) {
  return request({
    url: '/admin/addshop',
    method: 'post',
    data
  })
}

// 编辑商家
export function editData(data: any) {
  return request({
    url: '/admin/editshop',
    method: 'post',
    data
  })
}

// 删除商家
export function delData(data: { id: number }) {
  return request({
    url: '/admin/delshop',
    method: 'post',
    data
  })
}