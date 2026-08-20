// 外部链接判断
export function isExternal(path: string) {
  return /^(https?:|mailto:|tel:)/.test(path)
}

// 用户名校验：后端最终校验账号密码，前端放宽为非空
export function validUsername(username: string) {
  return !!username && username.trim().length > 0
}
