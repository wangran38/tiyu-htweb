import request from '@/utils/request'

// 票根模板列表
export function getTicketTemplateList(params: any) {
  return request({
    url: '/admin/gettickettemplatelist',
    method: 'post',
    data: params,
  })
}

// 新增票根模板
export function addTicketTemplate(params: any) {
  return request({
    url: '/admin/addtickettemplate',
    method: 'post',
    data: params,
  })
}

// 修改票根模板
export function editTicketTemplate(params: any) {
  return request({
    url: '/admin/edittickettemplate',
    method: 'post',
    data: params,
  })
}

// 删除票根模板
export function delTicketTemplate(params: any) {
  return request({
    url: '/admin/deltickettemplate',
    method: 'post',
    data: params,
  })
}
