import { defineStore } from 'pinia'
import { login, logout, getInfo } from '@/api/user'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { resetRouter } from '@/router'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken() || '',
    name: '',
    avatar: '',
  }),
  actions: {
    // 登录
    async login(userInfo: { username: string; password: string }) {
      const { username, password } = userInfo
      const res = await login({ username: username.trim(), password })
      this.token = res.data.token
      setToken(res.data.token)
    },
    // 获取用户信息（后端返回 data: { username, avatar, ... }）
    async getInfo() {
      const res = await getInfo(this.token)
      const { data } = res
      if (!data) throw new Error('验证失败，请重新登录')
      this.name = data.username
      this.avatar = data.avatar
      return data
    },
    // 退出
    async logout() {
      await logout()
      removeToken()
      resetRouter()
      this.$reset()
    },
    // 重置 token
    resetToken() {
      removeToken()
      this.$reset()
    },
  },
})
