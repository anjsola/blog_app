<template>
    <div id="page">
        <Navbar />

        <div id="edit_page">
            <h2>Create a New Post</h2>
                <!-- top bar -->
            <div id="top_bar">
                <button id="back_button" @click="router.back()">Back</button>

                <button id="draft-button" @click="createPost(false)" :disabled="saving">Save draft</button>

                <div id="top_actions">
                    <span v-if="saving" class="status">Saving...</span>
                    <span v-if="saved" class="status">Saved</span>

                    <button id="publish_button" @click="createPost(true)" :disabled="saving">Publish</button>
                </div>
            </div>

        <!-- Writing Area -->
         <main id="writing-area">
            <textarea v-model="title"
            id="title"
            placeholder="Untitled"
            rows="1"
            @input="autoGrow"
            ></textarea>

            <input 
            v-model="image"
            id="image"
            placeholder="Image URL"
            />

            <textarea v-model="content"
            id="content"
            placeholder="Write your post here..."
            @input="autoGrow"
            ></textarea>

            <p v-if="error" id="error">{{ error }}</p>
            <p v-if="success" id="success">{{ success }}</p>
         </main>
        </div>
    </div>
</template>

<script setup>
import { ref } from "vue" 
import { useRouter } from "vue-router"
import API from "../services/api.js"
import Navbar from "../components/Navbar.vue"

const title = ref("")
const content = ref("")
const image = ref("")
const router = useRouter()
const error = ref("")
const success = ref("")

const saving = ref(false)
const saved = ref(false)

const autoGrow = (event) => {
    const textarea = event.target
    textarea.style.height = "auto"
    textarea.style.height = `${textarea.scrollHeight}px`

    saved.value = false
}


const createPost = async (publish = false) => {
    try {
        success.value = ""
        error.value = ""
        saving.value = true
        saved.value = false

        if (!title.value || !content.value) {
            error.value = "Title and content cannot be empty."
            saving.value = false
            return
        }

        const token = localStorage.getItem("token")

        // if (!token) {
        //     error.value = "You must be logged in to create a post."
        //     saving.value = false
        //     return
        // }
        const response = await API.post("/posts", {
            title: title.value,
            content: content.value,
            // image: image.value,
            published: publish,
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        console.log("Post created:", response.data)
        success.value = publish ? "Post published successfully!" : "Draft saved successfully!"

        saved.value = true;
        title.value = ""  // Clear the input fields after successful post creation
        content.value = ""// Clear the input fields after successful post creation
    } catch (error) {
        console.error("Error creating post:", error)

        error.value = 
            error.response ?.data?. message || 
            error.response?.data?.error ||   
            "An error occurred while creating the post."
    }finally {
        saving.value = false
    }
}
</script>  

<style scoped>
#page {
  background: #f1ede6;
  min-height: 100vh;
}
#edit_page {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px 30px 100px;
}
#top_bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 100px;
}
#back_button {
  background: none;
  border: none;
  font-size: 15px;
  color: #666;
  cursor: pointer;
  padding: 8px 0;
}

#back_button:hover {
  color: #111;
}

#top_actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.status {
  font-size: 14px;
  color: #888;
}

#publish_button {
  background: #0f2d26;
  color: white;
  border: none;
  border-radius: 20px;
  padding: 9px 20px;
  font-size: 14px;
  cursor: pointer;
}

#publish_button:hover {
  opacity: 0.9;
}

#publish_button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
#writing-area {
    max-width: 750px;
    margin:0 auto;
    /* display: flex;
    flex-direction: column;
    gap: 20px; */
}
#title {
  width: 100%;
  border: none;
  outline: none;
  resize: none;

  font-family: Georgia, serif;
  font-size: 40px;
  font-weight: 700;
  line-height: 1.2;

  padding: 0;
  margin-bottom: 30px;
  color: #222;
  background: #f1ede6;
  overflow: hidden;
}
#title::placeholder {
  color: #b5b5b5;
}
#content {
  width: 100%;
  background: #f1ede6;
  border: none;
  outline: none;
  resize: none;

  font-family: Georgia, serif;
  font-size: 20px;
  line-height: 1.8;

  padding: 0;

  color: #333;
  overflow: hidden;
}

#content::placeholder {
  color: #aaa;
}


</style>