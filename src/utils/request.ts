import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/modules/user'
import { getToken } from '@/utils/auth'

// 所有接口统一请求后端服务，生产环境可通过 VITE_APP_BASE_API 覆盖
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API || 'http://localhost:8081',
  timeout: 10000,
})

// 请求拦截：携带 token
service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers['Authorization'] = token
    }
    return config
  },
  (error) => Promise.reject(error),
)

// 响应拦截：约定 code !== 200 视为错误
service.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 200) {
      ElMessage({ message: res.message || 'Error', type: 'error', duration: 5 * 1000 })
      if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
        ElMessageBox.confirm('登录状态已失效，请重新登录', '确认登出', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning',
        }).then(() => {
          const userStore = useUserStore()
          userStore.resetToken()
          location.reload()
        })
      }
      return Promise.reject(new Error(res.message || 'Error'))
    }
    return res
  },
  (error) => {
    // 后端 JWT 鉴权失败（HTTP 401）：清除本地登录态，回到登录页
    if (error.response?.status === 401) {
      const userStore = useUserStore()
      userStore.resetToken()
      ElMessage({ message: '登录已过期，请重新登录', type: 'error', duration: 3 * 1000 })
      location.reload() // 无 token 时路由守卫会重定向到 /login
      return Promise.reject(error)
    }
    ElMessage({ message: error.message, type: 'error', duration: 5 * 1000 })
    return Promise.reject(error)
  },
)

export default service
