
<template>
  <div class="manage-page">
    <Navbar />

    <main class="container">
      <header class="page-header">
        <div>
          <h1>My Posts</h1>
          <p>Manage your drafts and published articles.</p>
        </div>

        <button class="new-post" @click="router.push('/create-post')">
          + New Post
        </button>
      </header>

      <p v-if="loading">Loading your posts...</p>
      <p v-else-if="error" class="error">{{ error }}</p>

      <div v-else-if="posts.length === 0" class="empty">
        <h2>No posts yet</h2>
        <p>Create your first article to get started.</p>
      </div>

      <div v-else class="post-list">
        <article v-for="post in posts" :key="post.id" class="post-card">
          <div class="post-info">
            <h2>{{ post.title }}</h2>
            <p>{{ post.content.slice(0, 120) }}...</p>
            <span :class="post.published ? 'published' : 'draft'">
              {{ post.published ? 'Published' : 'Draft' }}
            </span>
          </div>

          <div class="actions">
            <button @click="togglePublish(post)">
              {{ post.published ? 'Unpublish' : 'Publish' }}
            </button>

            <button class="delete" @click="deletePost(post.id)">
              Delete
            </button>
          </div>
        </article>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import API from "../services/api.js";
import Navbar from "../components/Navbar.vue";

const router = useRouter();
const posts = ref([]);
const loading = ref(true);
const error = ref("");

async function loadPosts() {
  loading.value = true;
  error.value = "";

  try {
    const token = localStorage.getItem("token");

    const response = await API.get("/posts/all", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    posts.value = response.data;
  } catch (err) {
    console.error("Failed to load posts:", err);
    error.value = "Could not load your posts. Please log in and try again.";
  } finally {
    loading.value = false;
  }
}

async function togglePublish(post) {
  try {
    await API.put(
      `/posts/${post.id}`,
      { published: !post.published },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    await loadPosts();
  } catch (err) {
    console.error("Failed to change publication status:", err);
    error.value = "Could not update the post. Please try again.";
  }
}

async function deletePost(postId) {
  if (!confirm("Are you sure you want to delete this post?")) {
    return;
  }

  try {
    await API.delete(`/posts/${postId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    posts.value = posts.value.filter(post => post.id !== postId);
  } catch (err) {
    console.error("Failed to delete post:", err);
    error.value = "Could not delete the post. Please try again.";
  }
}

onMounted(loadPosts);
</script>

<style scoped>
.manage-page {
  min-height: 100vh;
  background: #f1ede6;
  color: #222;
}

.container {
  max-width: 950px;
  margin: 0 auto;
  padding: 40px 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 32px;
}

.page-header h1 {
  margin-bottom: 8px;
}

.new-post,
.actions button {
  border: none;
  border-radius: 20px;
  padding: 10px 16px;
  cursor: pointer;
  background: #0f2d26;
  color: white;
}

.post-list {
  display: grid;
  gap: 16px;
}

.post-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 22px;
  border: 1px solid #ddd5c9;
  border-radius: 12px;
  background: #faf8f4;
}

.post-info {
  min-width: 0;
}

.post-info h2 {
  margin-top: 0;
}

.post-info p {
  overflow-wrap: anywhere;
  color: #666;
}

.published,
.draft {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 14px;
  font-size: 13px;
}

.published {
  background: #dcece0;
  color: #205d36;
}

.draft {
  background: #f5e7c9;
  color: #805a13;
}

.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.actions .delete {
  background: #963b3b;
}

.error {
  color: #a32626;
}

.empty {
  padding: 40px 0;
  text-align: center;
}

@media (max-width: 600px) {
  .page-header,
  .post-card {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>