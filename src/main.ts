import { createApp } from 'vue'
import { createPinia } from 'pinia'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'normalize.css/normalize.css'
import App from './App.vue'
import router from './router'
import SvgIcon from '@/components/SvgIcon/index.vue'
import '@/permission'
import '@/styles/index.scss'
import 'virtual:svg-icons-register'

const app = createApp(App)

// 全局注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 全局 svg-icon 组件
app.component('svg-icon', SvgIcon)

app.use(ElementPlus)
app.use(createPinia())
app.use(router)

app.mount('#app')
