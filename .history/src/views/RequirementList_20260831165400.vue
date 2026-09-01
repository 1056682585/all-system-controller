<script setup>
import { ref, onMounted } from 'vue'

const STORAGE_KEY = 'uploads'
const files = ref([])

const loadFiles = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        files.value = raw ? JSON.parse(raw) : []
    } catch (e) {
        files.value = []
    }
}

const downloadFile = (item) => {
    const byteCharacters = atob(item.data)
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: item.type || 'application/octet-stream' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = item.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
}

onMounted(loadFiles)
</script>

<template>
    <div class="requirement-list">
        <h2>需求列表</h2>
        <p v-if="!files.length">当前没有需求文件。</p>
        <ul v-else class="req-list">
            <li v-for="(f, idx) in files" :key="f.created + f.name">
                <div class="meta">
                    <strong>{{ f.name }}</strong>
                    <span class="size">{{ (f.size / 1024).toFixed(2) }} KB</span>
                </div>
                <div class="actions">
                    <button @click="downloadFile(f)">下载</button>
                </div>
            </li>
        </ul>
    </div>
</template>

<style scoped>
.requirement-list {
    padding: 12px
}

.req-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 10px
}

.req-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    border: 1px solid #eee;
    border-radius: 8px
}

.meta {
    display: flex;
    gap: 12px;
    align-items: center
}

.size {
    color: #888;
    font-size: 12px
}

.actions button {
    padding: 6px 10px
}
</style>
