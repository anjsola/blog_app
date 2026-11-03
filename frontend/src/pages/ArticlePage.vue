<template>
  <div>
    <Navbar />

    <div class="article">
      <p v-if="loading">Loading article...</p>

      <p v-else-if="error">{{ error }}</p>
      
      <div v-else-if="article">
        <h1>{{ article.title }}</h1>

        <p class="meta">By {{ article.author?.username || article.author || 'Unknown Author' }} • {{ new Date(article.createdAt).toLocaleDateString() }}</p>

        <img 
          v-if="article.image"
          :src="article.image"
          alt="Article Image"
        />

        <p id="article-content">
          {{ article.content }}
        </p>
      </div>

      <!-- comments -->
       <section v-if="article" id="comments-section">
        <h2>Comments</h2>
        <div v-if="article.comments && article.comments.length > 0">
          <div v-for="comment in article.comments" :key="comment.id" class="comment">
            <p><strong>{{ comment.user?.username || comment.user || 'Anonymous' }}:</strong> {{ comment.content }}</p>
            <p class="comment-meta">{{ new Date(comment.createdAt).toLocaleString() }}</p>
          </div>
        </div>
        <div v-else>
          <p>No comments yet. Be the first to comment!</p>
        </div>
       </section>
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