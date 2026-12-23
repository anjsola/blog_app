<template>
  <RouterLink :to="`/articles/${title}`">
    <div class="card">
    <!-- Display when one exists -->
      <img 
      v-if="image && !imageError"
      :src="image"
      alt="Article Image"
      @error="imageError = true"
      />

      <!-- display someting nice when no image -->
      <div v-else class="image-placeholder">
        <div class="placeholder-decoration">
          <span class="decoration-circle"></span>
          <span class="decoration-circle small"></span>
        </div>
        <div class="placeholder-text">
          <span>THOUGHTS & STORIES</span>
          <h2>Little things.<br />Big ideas.</h2>
        </div>
      </div>

      <div class="content">
        <h3>{{ title }}</h3>
        <p v-if="content">{{ content }}</p>
        <span class="read-more">Read more</span>
      </div>
    </div>
  </RouterLink>
</template>

<script setup>
import { ref, watch } from 'vue'


const props = defineProps({
  id: {
    type: Number,
    required: true
  },
  title: String,
  image: { type: String, default: "" },
  content: String
});

const imageError = ref(false)

//reset the fallback if a different image is supplied
watch(() => props.image, () => {
  imageError.value = false
});
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.card:hover {
  transform: translateY(-5px);
}

img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.card img,
.image-placeholder {
  width: 100%;
  height: 210px;
}

.card img {
  display: block;
  object-fit: cover;
}

.image-placeholder {
  background: linear-gradient(135deg, #eee4f3, #f7e8e4, #e7e9f5);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.placeholder-decoration {
  position: absolute;
  inset: 0;
}

.decoration-circle {
  position: absolute;
  width: 180px;
  height: 180px;
  border: 1px solid rgba(126, 91, 137, 0.2);
  border-radius: 50%;
  right: -35px;
  top: -55px;
}

.decoration-circle.small {
  width: 120px;
  height: 120px;
  right: 25px;
  top: 100px;
}

.placeholder-text {
  position: relative;
  text-align: center;
  color: #76548e;
}

.placeholder-text span {
  font-size: 10px;
  letter-spacing: 3px;
}

.placeholder-text h2 {
  font-family: Georgia, serif;
  font-size: 27px;
  font-weight: normal;
  line-height: 1.2;
  margin: 12px 0;
}

.content {
  padding: 15px;
}

.content p {
  color: #777;
  font-size: 14px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.read-more {
  display: inline-block;
  color: #76548e;
  font-size: 13px;
  margin-top: 8px;
}


h3 {
  font-size: 16px;
}
</style>