import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: '实验前 PK' } },
    {
      path: '/units',
      name: 'units',
      component: () => import('./views/UnitsView.vue'),
      meta: { title: '单位换算' },
    },
    {
      path: '/material',
      name: 'material',
      component: () => import('./views/MaterialView.vue'),
      meta: { title: '动物用药量' },
    },
    {
      path: '/hed',
      name: 'hed',
      component: () => import('./views/HedView.vue'),
      meta: { title: '人等效剂量' },
    },
    {
      path: '/dose-volume',
      name: 'dose-volume',
      component: () => import('./views/DoseVolumeView.vue'),
      meta: { title: '给药体积' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : '实验前 PK'
  document.title = title === '实验前 PK' ? '实验前 PK 计算器' : `${title} · 实验前 PK`
})

export default router
