import request from '@/utils/request' // 替换为你项目真实的 axios 实例路径

// 获取商家列表
export function getlist(data: any) {
  return request({
    url: '/admin/getorderlist',
    method: 'post',
    data
  })
}
