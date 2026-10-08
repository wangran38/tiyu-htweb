import request from '@/utils/request' // 替换为你项目真实的 axios 实例路径

// 获取会员券列表
export function getMemberTicketList(data: any) {
  return request({
    url: '/admin/getmemberticketlist',
    method: 'post',
    data
  })
}