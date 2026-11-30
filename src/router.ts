import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'PK 实验计算器' } },
    {
      path: '/units',
      name: 'units',
      component: () => import('./views/UnitsView.vue'),
      meta: { title: '浓度单位换算' },
    },
    {
      path: '/material',
      name: 'material',
      component: () => import('./views/MaterialView.vue'),
      meta: { title: '动物实验用药量' },
    },
    {
      path: '/hed',
      name: 'hed',
      component: () => import('./views/HedView.vue'),
      meta: { title: '人等效剂量 HED' },
    },
    {
      path: '/dose-volume',
      name: 'dose-volume',
      component: () => import('./views/DoseVolumeView.vue'),
      meta: { title: '给药体积与配制' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : 'PK 实验计算器'
  document.title = title === 'PK 实验计算器' ? title : `${title} - PK 实验计算器`
})

export default router
