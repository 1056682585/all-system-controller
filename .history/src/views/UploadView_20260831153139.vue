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

const saveFiles = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(files.value))
}

const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result.split(',')[1])
        reader.onerror = reject
        reader.readAsDataURL(file)
    })
}

const onFileChange = async (e) => {
    const list = Array.from(e.target.files || [])
    for (const f of list) {
        const base64 = await fileToBase64(f)
        files.value.unshift({ name: f.name, type: f.type, size: f.size, data: base64, created: Date.now() })
    }
    saveFiles()
    e.target.value = ''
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

const removeFile = (index) => {
    files.value.splice(index, 1)
    saveFiles()
}

const uploadToServer = async (item) => {
    try {
        const form = new FormData()
        const byteCharacters = atob(item.data)
        const byteNumbers = new Array(byteCharacters.length)
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        const blob = new Blob([byteArray], { type: item.type || 'application/octet-stream' })
        form.append('file', blob, item.name)
        const res = await fetch('/api/upload', { method: 'POST', body: form })
        if (!res.ok) throw new Error('上传失败')
        alert('上传成功')
    } catch (e) {
        alert('上传到服务器失败：' + e.message)
    }
}

onMounted(loadFiles)
</script>

<template>
    <div class="upload-page">
        <div class="upload-card">
            <h2>需求上传</h2>
            <p>选择文件上传（文件将保存在浏览器本地，可下载或发送到服务器）</p>

            <div class="upload-controls">
                <input type="file" multiple @change="onFileChange" />
            </div>

            <div class="files-list" v-if="files.length">
                <h3>已上传文件</h3>
                <ul>
                    <li v-for="(f, idx) in files" :key="f.created + f.name">
                        <div class="file-meta">
                            <strong>{{ f.name }}</strong>
                            <span class="file-size">{{ (f.size / 1024).toFixed(2) }} KB</span>
                        </div>
                        <div class="file-actions">
                            <button @click="downloadFile(f)">下载</button>
                            <button @click="uploadToServer(f)">上传到服务器</button>
                            <button @click="removeFile(idx)">删除</button>
                        </div>
                    </li>
                </ul>
            </div>

            <div v-else class="empty-hint">还没有上传文件。</div>
        </div>
    </div>
</template>

<style scoped>
.upload-page {
    padding: 32px;
    display: flex;
    justify-content: center
}

.upload-card {
    width: 800px;
    background: #fff;
    padding: 24px;
    border-radius: 10px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06)
}

.upload-controls {
    margin: 16px 0
}

.files-list ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 12px
}

.files-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border: 1px solid #f0f0f0;
    border-radius: 8px
}

.file-meta {
    display: flex;
    gap: 12px;
    align-items: center
}

.file-actions button {
    margin-left: 8px
}

.empty-hint {
    color: #888;
    padding: 12px
}
</style>
