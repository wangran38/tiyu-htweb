import request from '@/utils/request'

// 1. 用户组列表 (分页/条件查询)
export function getlist(params: any) {
  return request({
    url: '/admin/getgrouplist',
    method: 'post',
    data: params,
  })
}

// 2. 获取用户组树状结构 (用于下拉选择框/级联器)
export function getGroupTree() {
  return request({
    url: '/admin/getgrouptree',
    method: 'post',
  })
}

// 3. 获取菜单/权限规则树状列表 (用于新增/修改组别时勾选权限)
export function getRulesList() {
  return request({
    url: '/admin/getruleslist',
    method: 'post',
  })
}

// 4. 新增用户组
export function addGroup(params: any) {
  return request({
    url: '/admin/addgroup',
    method: 'post',
    data: params,
  })
}

// 5. 编辑用户组
export function editGroup(params: any) {
  return request({
    url: '/admin/editgroup',
    method: 'post',
    data: params,
  })
}

// 6. 删除用户组
export function delGroup(params: any) {
  return request({
    url: '/admin/delgroup',
    method: 'post',
    data: params,
  })
}

// 7. 根据组别 Rules 权限集获取对应的动态菜单树 (用于登录后生成侧边栏/路由)
export function getMenuByRules(params?: { rules: string }) {
  return request({
    url: '/admin/getmenubyrules',
    method: 'post',
    data: params,
  })
}