import request from '@/utils/request'

// 会员流水列表
export function getUserFlowlist(params: any) {
  return request({
    url: '/admin/getuserflowlist',
    method: 'post',
    data: params
  })
}
