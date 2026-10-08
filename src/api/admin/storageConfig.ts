import request from '@/utils/request'

// 获取存储配置列表
export function getStorageConfigList(data: any) {
  return request({
    url: '/admin/getstorageconfiglist',
    method: 'post',
    data,
  })
}

// 获取存储配置详情
export function getStorageConfigDetail(data: any) {
  return request({
    url: '/admin/getstorageconfigdetail',
    method: 'post',
    data,
  })
}

// 新增存储配置
export function addStorageConfig(data: any) {
  return request({
    url: '/admin/addstorageconfig',
    method: 'post',
    data,
  })
}

// 修改存储配置
export function updateStorageConfig(data: any) {
  return request({
    url: '/admin/updatestorageconfig',
    method: 'post',
    data,
  })
}

// 删除存储配置
export function deleteStorageConfig(data: any) {
  return request({
    url: '/admin/deletestorageconfig',
    method: 'post',
    data,
  })
}

// 设置默认存储配置
export function setDefaultStorageConfig(data: any) {
  return request({
    url: '/admin/setdefaultstorageconfig',
    method: 'post',
    data,
  })
}