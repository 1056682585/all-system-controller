<script setup>
import { ref, onMounted, computed, watch } from 'vue'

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

// 分页相关
const currentPage = ref(1)
const pageSize = ref(5)

const totalPages = computed(() => {
    return Math.max(1, Math.ceil(files.value.length / pageSize.value))
})

const paginatedFiles = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    return files.value.slice(start, start + pageSize.value)
})

const goToPage = (n) => {
    const p = Math.min(Math.max(1, n), totalPages.value)
    currentPage.value = p
}

const prevPage = () => goToPage(currentPage.value - 1)
const nextPage = () => goToPage(currentPage.value + 1)

watch([files, pageSize], () => {
    if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
})

onMounted(loadFiles)
</script>

<template>
    <div class="requirement-list">
        <h2>需求列表</h2>
        <p v-if="!files.length">当前没有需求文件。</p>

        <div v-else>
            <table class="req-table">
                <thead>
                    <tr>
                        <th>名称</th>
                        <th>大小</th>
                        <th>创建时间</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="f in paginatedFiles" :key="f.created + f.name">
                        <td>{{ f.name }}</td>
                        <td>{{ (f.size / 1024).toFixed(2) }} KB</td>
                        <td>{{ f.created ? new Date(f.created).toLocaleString() : '-' }}</td>
                        <td><button @click="downloadFile(f)">下载</button></td>
                    </tr>
                </tbody>
            </table>

            <div class="pagination">
                <button :disabled="currentPage === 1" @click="prevPage">上一页</button>

                <span class="pages">
                    <button
                        v-for="n in totalPages"
                        :key="n"
                        :class="{ active: n === currentPage }
                        "
                        @click="goToPage(n)">
                        {{ n }}
                    </button>
                </span>

                <button :disabled="currentPage === totalPages" @click="nextPage">下一页</button>

                <label class="page-size">
                    每页:
                    <select v-model.number="pageSize">
                        <option :value="5">5</option>
                        <option :value="10">10</option>
                        <option :value="20">20</option>
                    </select>
                </label>
            </div>
        </div>
    </div>
</template>

<style scoped>
.requirement-list {
    padding: 12px;
}

.req-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
}

.req-table th,
.req-table td {
    padding: 8px 12px;
    border: 1px solid #eee;
    text-align: left;
}

.req-table th {
    background: #fafafa;
}

.pagination {
    display: flex;
    gap: 8px;
    align-items: center;
}

.pagination button[disabled] {
    opacity: 0.5;
    cursor: not-allowed;
}

.pagination .pages button {
    padding: 4px 8px;
    border: 1px solid #ddd;
    background: white;
}

.pagination .pages button.active {
    background: #2d8cf0;
    color: white;
    border-color: #2d8cf0;
}

.page-size select {
    margin-left: 6px;
}
</style>
