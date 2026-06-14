import { createApp } from 'vue'
import './assets/styles/global.css'
import App from './App.vue'
import router from './router'
import { initTheme } from './stores/app.js'

initTheme()
createApp(App).use(router).mount('#app')
