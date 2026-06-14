import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'Home', component: () => import('../views/Home.vue') },
  { path: '/learn', name: 'Learn', component: () => import('../views/Learn.vue') },
  { path: '/word-challenge', name: 'WordChallenge', component: () => import('../views/WordChallenge.vue') },
  { path: '/skills', name: 'Skills', component: () => import('../views/Skills.vue') },
  { path: '/skills/vocabulary', name: 'Vocabulary', component: () => import('../views/Vocabulary.vue') },
  { path: '/skills/listening', name: 'Listening', component: () => import('../views/Listening.vue') },
  { path: '/skills/reading', name: 'Reading', component: () => import('../views/Reading.vue') },
  { path: '/skills/speaking', name: 'Speaking', component: () => import('../views/Speaking.vue') },
  { path: '/skills/writing', name: 'Writing', component: () => import('../views/Writing.vue') },
  { path: '/toolbox', name: 'Toolbox', component: () => import('../views/Toolbox.vue') },
  { path: '/toolbox/phrases', name: 'Phrases', component: () => import('../views/Phrases.vue') },
  { path: '/toolbox/templates', name: 'Templates', component: () => import('../views/Templates.vue') },
  { path: '/toolbox/translate', name: 'Translate', component: () => import('../views/Translate.vue') },
  { path: '/toolbox/terminology', name: 'Terminology', component: () => import('../views/Terminology.vue') },
  { path: '/community', name: 'Community', component: () => import('../views/Community.vue') },
  { path: '/profile', name: 'Profile', component: () => import('../views/Profile.vue') },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
