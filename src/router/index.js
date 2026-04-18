import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/student',
    component: () => import('../views/student/Index.vue'),
    meta: { requiresAuth: true }, // 添加认证标记
    children: [
      { 
        path: 'exam-list', 
        component: () => import('../views/student/ExamList.vue'),
        meta: { requiresAuth: true } // 子路由也可以单独标记
      },
      { 
        path: 'my-score', 
        component: () => import('../views/student/MyScore.vue'),
        meta: { requiresAuth: true } // 这个必须登录才能打开
      }
    ]
  },
  {
    path: '/exam/take/:examId',
    name: 'ExamTake',
    component: () => import('../views/student/ExamTake.vue'),
    meta: { 
      requiresAuth: true, 
      title: '考试中',
      keepAlive: false  // 考试页面不需要缓存
    }
  },
  { path: '/', redirect: '/login' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全局前置守卫 - 核心拦截逻辑
router.beforeEach((to, from, next) => {
  // 获取token
  const token = localStorage.getItem('token')
  
  // 检查当前路由是否需要认证
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // 需要认证的路由
    if (!token) {
      // 没有token，拦截并跳转到登录页
      console.log('未登录，拦截跳转到登录页')
      next({
        path: '/login',
        query: { redirect: to.fullPath } // 记录想去的页面，登录后跳回来
      })
    } else {
      // 有token，允许访问
      next()
    }
  } else {
    // 不需要认证的路由（如登录页），直接放行
    next()
  }
})

export default router