import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'axios'

// Importação de estilos
import './assets/styles/global.css'
import '@fortawesome/fontawesome-free/css/all.min.css'

// Importar Sweetalert2
import VueSweetalert2 from 'vue-sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

const app = createApp(App)
axios.defaults.baseURL = 'https://router-atriun.eaglecopy.com.br'
// Configurar Sweetalert2
const options = {
    confirmButtonColor: '#31bdbb',
    cancelButtonColor: '#ff7674',
    background: '#181414',
    color: '#fff'
}

// Configurar navegação global
router.beforeEach((to, from, next) => {
  // Verificar autenticação aqui se necessário
  next()
})

app.use(router)
app.use(VueSweetalert2, options)
app.mount('#app')

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('ServiceWorker registration successful:', registration.scope)
      })
      .catch(error => {
        console.log('ServiceWorker registration failed:', error)
      })
  })
}

// Add install prompt for PWA
let deferredPrompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferredPrompt = e
})

// Export the prompt for use in components
window.installPWA = () => {
  if (deferredPrompt) {
    deferredPrompt.prompt()
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt')
      }
      deferredPrompt = null
    })
  }
}