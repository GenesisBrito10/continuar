import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/auth/Login.vue'
import Register from '../views/auth/Register.vue'
import Home from '../views/dashboard/Home.vue'

const routes = [
  {
    path: '/',
    redirect: '/auth/login'
  },
  {
    path: '/auth/login',
    name: 'Login',
    component: Login,
    meta: {
      title: 'Login - Eagle Copy',
      requiresAuth: false
    }
  },
  {
    path: '/auth/register',
    name: 'Register',
    component: Register,
    meta: {
      title: 'Criar Conta - Eagle Copy',
      requiresAuth: false
    }
  },
  {
    path: '/home',
    name: 'Home',
    component: Home,
    meta: {
      title: 'Dashboard - Trading AI',
      requiresAuth: true
    }
  },
  {
    path: '/dashboard',
    redirect: '/home'
  },
  {
    path: '/login',
    redirect: '/auth/login'
  },
  {
    path: '/register',
    redirect: '/auth/register'
  }
]
  
const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard to check authentication and set page titles
router.beforeEach((to, from, next) => {
  // Set page title
  document.title = to.meta.title || 'Eagle Copy'
  
  // Check if the route requires authentication
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // Check if user is authenticated
    const isAuthenticated = localStorage.getItem('ssid') !== null
    
    if (!isAuthenticated) {
      // Redirect to login page if not authenticated
      next({ name: 'Login' })
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
