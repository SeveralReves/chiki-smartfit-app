import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Home from './views/Home.vue'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: Home },
    {
      path: '/evaluacion/:tipo(primeros-lentes|renovacion)',
      component: () => import('./views/Wizard.vue'),
    },
    {
      path: '/confirmacion/:id',
      component: () => import('./views/Confirmation.vue'),
    },
    { path: '/admin', component: () => import('./views/Admin.vue') },
    { path: '/admin/catalogo', component: () => import('./views/Admin.vue') },
    {
      path: '/admin/solicitudes/:id',
      component: () => import('./views/Admin.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

createApp(App).use(router).mount('#app')
