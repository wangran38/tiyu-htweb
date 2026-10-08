import request from '@/utils/request'

// 短信配置数据结构接口
export interface SmsConfigItem {
  id?: number
  provider: string
  name: string
  config: string
  status?: number
  is_default?: number
  createtime?: string
  updatetime?: string
}

// 筛选及分页查询入参
export interface SmsConfigQuery {
  name?: string
  provider?: string
  status?: number
  is_default?: number
  page: number
  limit: number
  sort?: string
}

// 获取短信配置列表
export function getlist(data: SmsConfigQuery) {
  return request({
    url: '/admin/sms/list',
    method: 'post',
    data
  })
}

// 新增短信配置
export function addData(data: SmsConfigItem) {
  return request({
    url: '/admin/sms/add',
    method: 'post',
    data
  })
}

// 编辑短信配置
export function editData(data: SmsConfigItem) {
  return request({
    url: '/admin/sms/edit',
    method: 'post',
    data
  })
}

// 删除短信配置
export function delData(data: { id: number }) {
  return request({
    url: '/admin/sms/del',
    method: 'post',
    data
  })
}