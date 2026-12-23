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

      <!-- Comments -->
<section v-if="article" id="comments-section">
  <h2>Comments</h2>

  <p v-if="commentsLoading">Loading comments...</p>

  <p v-else-if="commentsError">
    {{ commentsError }}
  </p>

  <div v-else>
    <p v-if="comments.length === 0">No comments yet.</p>

    <ul v-else>
      <li
        v-for="comment in comments"
        :key="comment.id"
        id="comment"
      >
        <p>
          <strong>
            {{ comment.author?.username || comment.author || 'Anonymous' }}:
          </strong>
          {{ comment.content }}
        </p>

        <p class="meta">
          {{ new Date(comment.createdAt).toLocaleDateString() }}
        </p>

        <div v-if="editingCommentId === comment.id">
          <textarea v-model="editedContent"></textarea>

          <button @click="updateComment(comment.id)">
            Save changes
          </button>

          <button @click="cancelEdit">
            Cancel
          </button>
        </div>

        <div v-else>
          <button
            v-if="isLoggedIn"
            @click="startEdit(comment)"
          >
            Edit
          </button>

          <button
            v-if="isLoggedIn"
            @click="deleteComment(comment.id)"
          >
            Delete
          </button>
        </div>
      </li>
    </ul>
  </div>

  <!-- Add a comment -->
  <div id="add-comment">
    <h3>Leave a comment</h3>

    <textarea
      v-model="newComment"
      placeholder="Write your comment..."
      rows="4"
    ></textarea>

    <p v-if="commentError" class="error">
      {{ commentError }}
    </p>

    <button
      v-if="isLoggedIn"
      @click="addComment"
      :disabled="submitting"
    >
      {{ submitting ? 'Submitting...' : 'Post Comment' }}
    </button>

    <p v-else>Please log in to leave a comment.</p>
  </div>
</section>
    </div>
  </div>
</template>

<script setup>
import Navbar from '../components/Navbar.vue'
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import API from '../services/api.js'

const route = useRoute();
const articleId = route.params.id;

const article = ref(null);
const loading = ref(true);
const error = ref(null);

const comments = ref([]);
const commentsLoading = ref(true);
const commentsError = ref(" ");

const newComment = ref("");
const submitting = ref(false);
const commentError = ref(null);

const editingCommentId = ref(null);
const editedContent = ref("");

const isLoggedIn = computed(() => {
  return !!localStorage.getItem('token');
});

//Get authentication headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

//fetch article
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
});

//fetch comments
const fetchComments = async () => {
  try {
    commentsLoading.value = true;
    commentsError.value = "";

    const response = await API.get(`/posts/${articleId}/comments`)
    comments.value = response.data
  } catch (err) {
    console.log("STATUS:", err.response?.status);
    console.log("BACKEND RESPONSE:", err.response?.data);
    commentsError.value = 'Error fetching comments';
  } finally {
    commentsLoading.value = false
  }
};

//Add a comment
const addComment = async () => {
  commentError.value = null;

  if (!isLoggedIn.value) {
    commentError.value = "You must be logged in to add a comment.";
    return;
  }

  if (!newComment.value.trim()) {
    commentError.value = "Comment cannot be empty.";
    return;
  }

  try {
    submitting.value = true;

    const response = await API.post(
      `/posts/${articleId}/comments`,
      { content: newComment.value },
      { headers: getAuthHeaders() }
    );

    comments.value.push(response.data);
    newComment.value = "";

    await fetchComments(); // Refresh comments after adding a new one
  } catch (err) {
    console.log("STATUS:", err.response?.status);
    console.log("BACKEND RESPONSE:", err.response?.data);
    commentError.value = 'Error adding comment';
  } finally {
    submitting.value = false;
  }
};

// Start editing a comment
const startEdit = (comment) => {
  editingCommentId.value = comment.id;
  editedContent.value = comment.content;
};

// Cancel editing
const cancelEdit = () => {
  editingCommentId.value = null;
  editedContent.value = "";
};

// Update comment
const updateComment = async (commentId) => {
  if (!editedContent.value.trim()) {
    alert("Comment cannot be empty.");
    return;
  }

  try {
    await API.put(
      `/posts/${articleId}/comments/${commentId}`,
      {
        content: editedContent.value.trim()
      },
      {
        headers: getAuthHeaders()
      }
    );

    cancelEdit();
    await fetchComments();
  } catch (err) {
    console.error("Error updating comment:", err);
    alert(
      err.response?.data?.error || "Failed to update comment."
    );
  }
};

// Delete comment
const deleteComment = async (commentId) => {
  const confirmed = confirm(
    "Are you sure you want to delete this comment?"
  );

  if (!confirmed) return;

  try {
    await API.delete(
      `/posts/${articleId}/comments/${commentId}`,
      {
        headers: getAuthHeaders()
      }
    );

    await fetchComments();
  } catch (err) {
    console.error("Error deleting comment:", err);
    alert(
      err.response?.data?.error || "Failed to delete comment."
    );
  }
};

onMounted(() => {
  fetchComments();
});
</script>

<style scoped>
.article {
  max-width: 800px;
  margin: 60px auto;
  padding: 0 20px;
}

.article h1{
  font-size: 2rem;
}

.meta{
  color: #777;
  margin: 12px 0;
}

.article img {
  width: 100%;
  border-radius: 12px;
  margin: 20px 0;
}

#article-content{
  line-height: 1.6;
  white-space: pre-wrap;
}

#comments-section {
  margin-top: 60px;
  border-top: 1px solid #ddd;
  padding-top: 30px;
}

#comment {
  padding: 18px 0;
  border-bottom: 1px solid #eee;
}

#comment-author {
  font-weight: bold;
}

#comment small {
  color: #888;
}

textarea {
  display: block;
  width: 100%;
  padding: 12px;
  margin: 12px 0;
  border: 1px solid #ccc;
  border-radius: 8px;
  resize: vertical;
  font: inherit;
  box-sizing: border-box;
}

button {
  padding: 9px 15px;
  margin: 5px 5px 5px 0;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: red;
}

#add-comment {
  margin-top: 35px;
}
</style> 