import request from '@/utils/request'

// 赛事活动列表
export function getEventList(params: any) {
  return request({
    url: '/admin/geteventlist',
    method: 'post',
    data: params
  })
}

// 新增赛事活动
export function addEvent(params: any) {
  return request({
    url: '/admin/addevent',
    method: 'post',
    data: params
  })
}

// 修改赛事活动
export function editEvent(params: any) {
  return request({
    url: '/admin/editevent',
    method: 'post',
    data: params
  })
}

// 删除赛事活动
export function delEvent(params: any) {
  return request({
    url: '/admin/delevent',
    method: 'post',
    data: params
  })
}
