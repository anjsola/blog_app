import { createRouter, createWebHistory } from 'vue-router'

import HomePage from '../pages/HomePage.vue'
import Articles from '../pages/Articles.vue'
import ArticlePage from '../pages/ArticlePage.vue'
import Login from '../pages/Login.vue'
import Signup from '../pages/Signup.vue'
import CreatePost from '../pages/CreatePost.vue'
import ManagePosts from '../pages/ManagePosts.vue'

const routes = [
  { path: '/', component: HomePage },
  { path: '/articles', component: Articles },
  { path: '/article/:id', component: ArticlePage },
  { path: '/create-post', component: CreatePost },
  { path: '/login', component: Login },
  { path: '/signup', component: Signup },
  { path: '/manage-posts', component: ManagePosts, meta: { requiresAuth: true } }
]



const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
