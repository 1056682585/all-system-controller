<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { API_BASE } from '../config'

const API_URL = `${API_BASE}/userLogin/list`

const rows = ref([]) // 接口查询出来的全部数据
const columns = ref([]) // 动态生成的表头
const totalItems = ref(0)
const loading = ref(false)
const errorMsg = ref('')

// ---- 从接口返回中提取数组数据 ----
const extractList = (body) => {
  if (Array.isArray(body)) return body
  if (body && typeof body === 'object') {
    // 常见包装格式：data / result / list / records / items / rows
    const candidates = [
      body.data,
      body.result,
      body.list,
      body.records,
      body.items,
      body.rows,
    ]
    for (const c of candidates) {
      if (Array.isArray(c)) return c
      if (c && typeof c === 'object') {
        // 可能是 { records/list/items/rows/content: [...] }
        for (const key of ['records', 'list', 'items', 'rows', 'content', 'data']) {
          if (Array.isArray(c[key])) return c[key]
        }
      }
    }
  }
  return null
}

// ---- 动态生成列 ----
const buildColumns = (list) => {
  if (!list.length) return []
  const keys = new Set()
  list.forEach((item) => {
    if (item && typeof item === 'object') {
      Object.keys(item).forEach((k) => keys.add(k))
    }
  })
  return [...keys].map((key) => ({
    key,
    label: key,
  }))
}

// ---- 值格式化 ----
// 时间统一格式化为 YYYY-MM-DD HH:mm:ss
const pad2 = (n) => String(n).padStart(2, '0')
const formatDateTime = (d) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`

const formatValue = (val) => {
  if (val === null || val === undefined) return '-'
  if (typeof val === 'object') return JSON.stringify(val)
  // 时间格式统一为 YYYY-MM-DD HH:mm:ss
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[T\s]/.test(val)) {
    const d = new Date(val)
    if (!isNaN(d.getTime())) return formatDateTime(d)
  }
  return String(val)
}

// ---- 查询接口，展示全部数据 ----
const fetchAll = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const resp = await fetch(API_URL)
    if (!resp.ok) throw new Error(`请求失败：HTTP ${resp.status}`)
    const body = await resp.json()
    const list = extractList(body)
    if (!list) {
      // 如果解析不到数组，则把整个返回体作为单行展示
      rows.value = [body]
    } else {
      rows.value = list
    }
    totalItems.value = rows.value.length
    columns.value = buildColumns(rows.value)
  } catch (e) {
    errorMsg.value = e.message || '查询失败，请检查网络连接'
    rows.value = []
    totalItems.value = 0
    columns.value = []
  } finally {
    loading.value = false
  }
}

// ---- 下载单行数据（导出为 JSON 文件） ----
const downloading = ref(false)

const downloadRow = (row) => {
  try {
    const json = JSON.stringify(row, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    // 用行内第一个可读字段作为文件名，兜底用时间戳
    const firstVal = columns.value.length ? row[columns.value[0].key] : ''
    const name = String(firstVal ?? 'row').replace(/[\\/:*?"<>|]/g, '_')
    a.href = url
    a.download = `${name || 'data'}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  } catch {
    alert('下载失败，请重试')
  }
}

// ---- 本地分页 ----
const currentPage = ref(1)
const pageSize = ref(10)
const pageSizeOptions = [5, 10, 20, 50, 100]

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(totalItems.value / pageSize.value))
})

const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return rows.value.slice(start, start + pageSize.value)
})

const pageRange = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  let start = Math.max(1, current - 2)
  let end = Math.min(total, start + 4)
  start = Math.max(1, end - 4)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

const goToPage = (n) => {
  const p = Math.min(Math.max(1, n), totalPages.value)
  if (p === currentPage.value) return
  currentPage.value = p
}

const prevPage = () => goToPage(currentPage.value - 1)
const nextPage = () => goToPage(currentPage.value + 1)

const handleJump = (event) => {
  const val = parseInt(event.target.value, 10)
  if (!isNaN(val)) goToPage(val)
  event.target.value = ''
}

watch(pageSize, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
})

onMounted(() => {
  fetchAll()
})
</script>

<template>
  <div class="requirement-list">
    <div class="list-header">
      <h2>需求列表</h2>
      <div class="header-right">
        <span class="total-info">共 {{ totalItems }} 条数据</span>
        <button class="btn-refresh" :disabled="loading" @click="fetchAll">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M23 4v6h-6 M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          刷新
        </button>
      </div>
    </div>

    <div v-if="loading" class="table-loading">
      <span class="spinner"></span>
      <span>加载中...</span>
    </div>

    <div v-else-if="errorMsg" class="error-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <p>{{ errorMsg }}</p>
      <button class="btn-refresh" @click="fetchAll">重试</button>
    </div>

    <div v-else-if="paginatedRows.length" class="table-wrap">
      <table class="req-table">
        <thead>
          <tr>
            <th class="col-index">序号</th>
            <th v-for="col in columns" :key="col.key" class="col-dynamic">
              {{ col.label }}
            </th>
            <th class="col-action">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in paginatedRows" :key="i">
            <td class="col-index">
              {{ (currentPage - 1) * pageSize + i + 1 }}
            </td>
            <td v-for="col in columns" :key="col.key" class="col-dynamic" :title="formatValue(row[col.key])">
              {{ formatValue(row[col.key]) }}
            </td>
            <td class="col-action">
              <button class="btn-download" :disabled="downloading" @click="downloadRow(row)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                下载
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="pagination">
        <div class="pagination-left">
          <span class="page-count">第 {{ currentPage }} / {{ totalPages }} 页</span>
        </div>

        <div class="pagination-center">
          <button class="page-btn" :disabled="currentPage === 1" @click="prevPage" title="上一页">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button v-for="n in pageRange" :key="n" class="page-btn num" :class="{ active: n === currentPage }"
            @click="goToPage(n)">
            {{ n }}
          </button>

          <button class="page-btn" :disabled="currentPage === totalPages" @click="nextPage" title="下一页">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        <div class="pagination-right">
          <label class="page-size">
            每页
            <select v-model.number="pageSize">
              <option v-for="opt in pageSizeOptions" :key="opt" :value="opt">
                {{ opt }}
              </option>
            </select>
            条
          </label>

          <div class="jump">
            跳至
            <input type="number" min="1" :max="totalPages" @keyup.enter="handleJump($event)" />
            页
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="9" y1="13" x2="15" y2="13" />
        <line x1="9" y1="17" x2="13" y2="17" />
      </svg>
      <p>暂无数据</p>
      <span>接口未返回数据</span>
    </div>
  </div>
</template>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.requirement-list {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 14px;
  padding: 24px 28px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  flex-shrink: 0;
}

.list-header h2 {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.total-info {
  font-size: 13px;
  color: #999;
  background: #f5f6fa;
  padding: 4px 12px;
  border-radius: 20px;
}

.btn-refresh {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  font-size: 13px;
  color: #667eea;
  background: #f0f1ff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-refresh svg {
  width: 14px;
  height: 14px;
}

.btn-refresh:hover:not(:disabled) {
  opacity: 0.8;
}

.btn-refresh:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ---- 加载 / 错误状态 ---- */
.table-loading,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 0;
  color: #888;
  font-size: 14px;
  flex: 1;
}

.error-state svg {
  width: 48px;
  height: 48px;
  color: #f87171;
}

.error-state p {
  color: #666;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2.5px solid #e0e0e0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---- 表格 ---- */
.table-wrap {
  overflow-y: auto;
  flex: 1;
}

.req-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.req-table th,
.req-table td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #f0f1f5;
  font-size: 13px;
}

.req-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8f9fc;
  color: #666;
  font-weight: 600;
  white-space: nowrap;
}

.req-table th:first-child {
  border-radius: 8px 0 0 8px;
}

.req-table th:last-child {
  border-radius: 0 8px 8px 0;
}

.req-table tbody tr {
  transition: background 0.2s;
}

.req-table tbody tr:hover {
  background: #f8f9ff;
}

.col-index {
  width: 64px;
  color: #999;
  text-align: center;
}

.col-dynamic {
  max-width: 220px;
  color: #444;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.col-action {
  width: 100px;
  min-width: 100px;
  max-width: 100px;
  text-align: center;
}

.btn-download {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 10px;
  font-size: 13px;
  white-space: nowrap;
  color: #fff;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}

.btn-download svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.btn-download:hover:not(:disabled) {
  opacity: 0.88;
  transform: translateY(-1px);
}

.btn-download:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ---- 分页 ---- */
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 20px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.pagination-left {
  font-size: 13px;
  color: #999;
}

.pagination-center {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
  font-size: 14px;
  color: #555;
  background: #fff;
  border: 1px solid #e3e5ec;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn svg {
  width: 15px;
  height: 15px;
}

.page-btn:hover:not(:disabled):not(.active) {
  border-color: #667eea;
  color: #667eea;
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.page-btn.active {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-color: transparent;
  color: #fff;
  font-weight: 600;
}

.pagination-right {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #666;
}

.page-size select,
.jump input {
  margin: 0 4px;
  padding: 5px 8px;
  font-size: 13px;
  color: #333;
  border: 1px solid #e3e5ec;
  border-radius: 6px;
  outline: none;
  background: #fff;
  transition: border-color 0.2s;
}

.page-size select:focus,
.jump input:focus {
  border-color: #667eea;
}

.jump input {
  width: 52px;
}

/* ---- 空状态 ---- */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 60px 0;
  color: #bbb;
  flex: 1;
}

.empty-state svg {
  width: 56px;
  height: 56px;
}

.empty-state p {
  font-size: 16px;
  font-weight: 600;
  color: #999;
}

.empty-state span {
  font-size: 13px;
}
</style>
