<template>
  <div>
    <Navbar />

    <div class="article">
      <p v-if="loading">Loading article...</p>

      <p v-else-if="error">{{ error }}</p>
      
      <div v-else-if="article">
        <h1>{{ article.title }}</h1>

        <p class="meta">By {{ article.author }} • {{ new Date(article.createdAt).toLocaleDateString() }}</p>

        <img :src="article.image || 'https://via.placeholder.com/150'" />

        <p>
          {{ article.content }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import Navbar from '../components/Navbar.vue'
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import API from '../services/api.js'

const route = useRoute()
const articleId = route.params.id
const article = ref(null)
const loading = ref(true)
const error = ref(null)

onMounted(async () => {
  try {
    const response = await API.get(`/posts/${articleId}`)
    article.value = response.data
  } catch (err) {
    error.value = 'Error fetching article'
    console.error(err)
  } finally {
    loading.value = false
  }
})

onMounted(() => {
  console.log('Article ID:', articleId)
})
</script>

<style scoped>
.article {
  max-width: 800px;
  margin: 60px auto;
}

img {
  width: 100%;
  border-radius: 12px;
  margin: 20px 0;
}
</style>