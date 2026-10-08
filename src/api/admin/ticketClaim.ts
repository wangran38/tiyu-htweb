import request from '@/utils/request'

// 防伪核验记录列表
export function getTicketClaimList(params: any) {
  return request({
    url: '/admin/getticketclaimlist',
    method: 'post',
    data: params,
  })
}
