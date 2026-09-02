<script setup>
import { ref, onMounted } from 'vue'

const STORAGE_KEY = 'uploads'
const files = ref([])

// ---- 需求信息表单 ----
const form = ref({
    name: '',
    description: '',
    quote: '',
    deadline: '',
    assignee: '',
})

const formError = ref('')
const formSuccess = ref('')

const submitRequirement = () => {
    formError.value = ''
    formSuccess.value = ''

    if (!form.value.name.trim()) {
        formError.value = '请输入需求名称'
        return
    }
    if (!form.value.description.trim()) {
        formError.value = '请输入需求描述'
        return
    }
    if (form.value.quote !== '' && !/^\d+$/.test(form.value.quote)) {
        formError.value = '项目报价只能输入整数'
        return
    }

    // 保存需求信息（含表单字段）
    const requirement = {
        ...form.value,
        created: Date.now(),
    }
    files.value.unshift({
        name: form.value.name,
        type: 'application/json',
        size: new Blob([JSON.stringify(requirement, null, 2)]).size,
        data: btoa(unescape(encodeURIComponent(JSON.stringify(requirement, null, 2)))),
        created: Date.now(),
    })
    saveFiles()

    formSuccess.value = '需求信息提交成功！'
    form.value = {
        name: '',
        description: '',
        quote: '',
        deadline: '',
        assignee: '',
    }
    setTimeout(() => (formSuccess.value = ''), 3000)
}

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
    try {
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
    } catch (e) {
        alert('文件数据已损坏，无法下载')
    }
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

// 只允许输入数字（整数）
const onQuoteKeypress = (event) => {
    if (!/^\d$/.test(event.key) && !event.ctrlKey && !event.metaKey) {
        event.preventDefault()
    }
}

// 报价展示：单位元，空值显示 '-'
const formatQuote = (quote) => {
    if (quote === '' || quote === null || quote === undefined) return '-'
    return `¥ ${Number(quote).toLocaleString()}`
}

onMounted(loadFiles)
</script>

<template>
    <div class="upload-page">
        <div class="upload-card">
            <h2>需求上传</h2>
            <p>填写需求信息并选择文件上传（文件将保存在浏览器本地，可下载或发送到服务器）</p>

            <!-- 文件上传 -->
            <div class="upload-controls">
                <h3 class="form-title">上传文件</h3>
                <label class="file-picker">
                    <input type="file" multiple @change="onFileChange" />
                    <span class="picker-inner">
                        <svg class="picker-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                        <span class="picker-text">选择文件</span>
                        <span class="picker-tip">支持多文件上传</span>
                    </span>
                </label>
            </div>

            <!-- 已上传文件列表 -->
            <div class="files-list" v-if="files.length">
                <h3>已上传文件</h3>
                <ul>
                    <li v-for="(f, idx) in files" :key="f.created + f.name">
                        <div class="file-meta">
                            <strong>{{ f.name }}</strong>
                            <span class="file-size">{{ (f.size / 1024).toFixed(2) }} KB</span>
                            <span v-if="f.quote !== undefined && f.quote !== ''" class="file-quote">
                                报价：{{ formatQuote(f.quote) }}
                            </span>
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

            <!-- 需求信息表单 -->
            <div class="req-form">
                <h3 class="form-title">需求信息</h3>

                <div class="form-grid">
                    <div class="form-group">
                        <label for="req-name" class="form-label">需求名称 <span class="required">*</span></label>
                        <input
                            id="req-name"
                            v-model="form.name"
                            type="text"
                            class="form-input"
                            placeholder="请输入需求名称"
                        />
                    </div>

                    <div class="form-group">
                        <label for="req-quote" class="form-label">项目报价</label>
                        <input
                            id="req-quote"
                            v-model="form.quote"
                            type="number"
                            min="0"
                            step="1"
                            class="form-input"
                            placeholder="请输入项目报价（整数）"
                            @keypress="onQuoteKeypress"
                        />
                    </div>

                    <div class="form-group form-group-full">
                        <label for="req-desc" class="form-label">需求描述 <span class="required">*</span></label>
                        <textarea
                            id="req-desc"
                            v-model="form.description"
                            class="form-input form-textarea"
                            rows="3"
                            placeholder="请描述需求内容"
                        ></textarea>
                    </div>

                    <div class="form-group">
                        <label for="req-deadline" class="form-label">截止日期</label>
                        <input
                            id="req-deadline"
                            v-model="form.deadline"
                            type="date"
                            class="form-input"
                        />
                    </div>

                    <div class="form-group">
                        <label for="req-assignee" class="form-label">负责人</label>
                        <input
                            id="req-assignee"
                            v-model="form.assignee"
                            type="text"
                            class="form-input"
                            placeholder="请输入负责人"
                        />
                    </div>
                </div>

                <div v-if="formError" class="form-msg error">{{ formError }}</div>
                <div v-if="formSuccess" class="form-msg success">{{ formSuccess }}</div>

                <div class="form-actions">
                    <button class="btn-submit" @click="submitRequirement">提交需求</button>
                    <button class="btn-reset" @click="form = { name: '', description: '', priority: 'medium', deadline: '', assignee: '' }">重置</button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.upload-page {
    padding: 32px;
    display: flex;
    justify-content: center;
}

.upload-card {
    width: 860px;
    background: #fff;
    padding: 28px;
    border-radius: 10px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
}

.upload-card > h2 {
    font-size: 20px;
    font-weight: 700;
    color: #1a1a2e;
    margin-bottom: 8px;
}

.upload-card > p {
    font-size: 13px;
    color: #999;
    margin-bottom: 20px;
}

/* ---- 表单 ---- */
.req-form {
    border: 1px solid #eef0f5;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 24px;
}

.form-title {
    font-size: 15px;
    font-weight: 600;
    color: #333;
    margin-bottom: 16px;
}

.form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.form-group-full {
    grid-column: 1 / -1;
}

.form-label {
    font-size: 13px;
    font-weight: 500;
    color: #555;
}

.required {
    color: #ef4444;
}

.form-input {
    width: 100%;
    padding: 10px 12px;
    font-size: 14px;
    color: #333;
    border: 1.5px solid #e3e5ec;
    border-radius: 8px;
    outline: none;
    background: #fff;
    transition: border-color 0.2s, box-shadow 0.2s;
    box-sizing: border-box;
    font-family: inherit;
}

.form-input:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.12);
}

.form-textarea {
    resize: vertical;
    min-height: 70px;
}

.form-msg {
    margin-top: 14px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
}

.form-msg.error {
    background: #fff0f0;
    border: 1px solid #fcc;
    color: #d32f2f;
}

.form-msg.success {
    background: #f0fff4;
    border: 1px solid #c6f6d5;
    color: #2f855a;
}

.form-actions {
    display: flex;
    gap: 12px;
    margin-top: 16px;
}

.btn-submit,
.btn-reset {
    padding: 10px 24px;
    font-size: 14px;
    font-weight: 500;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.15s;
}

.btn-submit {
    color: #fff;
    background: linear-gradient(135deg, #667eea, #764ba2);
}

.btn-submit:hover {
    opacity: 0.88;
    transform: translateY(-1px);
}

.btn-reset {
    color: #666;
    background: #f0f1f5;
}

.btn-reset:hover {
    opacity: 0.85;
}

/* ---- 上传控件 ---- */
.upload-controls {
    margin-bottom: 20px;
}

.file-picker {
    display: block;
    cursor: pointer;
}

.file-picker input[type='file'] {
    display: none;
}

.picker-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 22px 16px;
    background: #f8f9fc;
    border: 2px dashed #cfd3e0;
    border-radius: 12px;
    transition: border-color 0.2s, background 0.2s, transform 0.15s;
}

.file-picker:hover .picker-inner {
    border-color: #667eea;
    background: #f4f5ff;
}

.file-picker:active .picker-inner {
    transform: scale(0.99);
}

.picker-icon {
    width: 26px;
    height: 26px;
    color: #667eea;
    flex-shrink: 0;
}

.picker-text {
    font-size: 15px;
    font-weight: 600;
    color: #667eea;
}

.picker-tip {
    font-size: 12px;
    color: #999;
    margin-left: 4px;
}

/* ---- 文件列表 ---- */
.files-list ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.files-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border: 1px solid #f0f0f0;
    border-radius: 8px;
}

.file-meta {
    display: flex;
    gap: 12px;
    align-items: center;
    min-width: 0;
}

.file-meta strong {
    max-width: 260px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.file-size {
    font-size: 12px;
    color: #999;
}

.file-quote {
    padding: 2px 8px;
    font-size: 12px;
    font-weight: 600;
    color: #667eea;
    background: #f0f1ff;
    border-radius: 4px;
}

.file-actions button {
    margin-left: 8px;
    padding: 6px 12px;
    font-size: 13px;
    color: #667eea;
    background: #f0f1ff;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: opacity 0.2s;
}

.file-actions button:hover {
    opacity: 0.8;
}

.file-actions button:last-child {
    color: #dc2626;
    background: #fef2f2;
}

.empty-hint {
    color: #888;
    padding: 12px;
}
</style>
