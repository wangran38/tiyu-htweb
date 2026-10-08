import request from '@/utils/request'

// 获取团购商品分页列表
export function getlist(data: any) {
  return request({
    url: '/admin/getgoodsproductlist',
    method: 'post',
    data
  })
}