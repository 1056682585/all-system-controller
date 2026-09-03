<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { API_BASE } from '../config'

const API = `${API_BASE}/userLogin`

const users = ref([])
const loading = ref(false)
const tableMsg = ref('')

const page = ref(1)
const pageSize = 8
const totalPages = computed(() => Math.max(1, Math.ceil(users.value.length / pageSize)))
const pagedUsers = computed(() => {
  const start = (page.value - 1) * pageSize
  return users.value.slice(start, start + pageSize)
})

const pad2 = (n) => String(n).padStart(2, '0')
const fmtTime = (val) => {
  if (val === null || val === undefined || val === '') return '-'
  const d = new Date(val)
  if (isNaN(d.getTime())) return String(val)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}

// 角色 → 徽章配色
const roleTagClass = (role) => {
  const r = String(role ?? '').toLowerCase()
  if (r.includes('admin') || r.includes('管理')) return 'tag-admin'
  if (r.includes('user') || r.includes('普通') || r.includes('成员')) return 'tag-user'
  return 'tag-other'
}

// 用户名首字母头像
const nameInitial = (name) => (name ? String(name).charAt(0).toUpperCase() : '?')

const fetchUsers = async () => {
  loading.value = true
  tableMsg.value = ''
  try {
    const res = await fetch(`${API}/list`)
    if (!res.ok) throw new Error('请求失败')
    const body = await res.json()
    const list = Array.isArray(body) ? body : body.data ?? body.result ?? []
    users.value = Array.isArray(list) ? list : []
    page.value = 1
  } catch {
    tableMsg.value = '加载账号列表失败，请检查后端服务是否启动'
  } finally {
    loading.value = false
  }
}

// ---- 新增 / 编辑 ----
const modal = reactive({ visible: false, isEdit: false, saving: false, error: '' })
const form = reactive({ userId: '', userName: '', role: '', email: '', password: '' })

const openCreate = () => {
  form.userId = ''
  form.userName = ''
  form.role = ''
  form.email = ''
  form.password = ''
  modal.isEdit = false
  modal.error = ''
  modal.visible = true
}

const openEdit = (u) => {
  form.userId = u.userId ?? u.id ?? ''
  form.userName = u.userName ?? ''
  form.role = u.role ?? ''
  form.email = u.email ?? ''
  form.password = '' // 编辑时留空表示不修改密码
  modal.isEdit = true
  modal.error = ''
  modal.visible = true
}

const closeModal = () => {
  if (modal.saving) return
  modal.visible = false
}

const saveAccount = async () => {
  if (modal.saving) return
  modal.error = ''
  const name = form.userName.trim()
  if (!name) {
    modal.error = '请输入用户名'
    return
  }
  if (!modal.isEdit && !form.password) {
    modal.error = '请输入初始密码'
    return
  }
  if (form.password && form.password.length < 6) {
    modal.error = '密码长度不能少于 6 位'
    return
  }

  const payload = {
    userName: name,
    role: form.role.trim() || 'user',
    email: form.email.trim(),
  }
  if (modal.isEdit) payload.userId = form.userId
  if (form.password) payload.password = form.password

  modal.saving = true
  try {
    const res = await fetch(modal.isEdit ? `${API}/updateUser` : `${API}/addUser`, {
      method: modal.isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const body = await res.json()
    if (body.code === 200) {
      modal.visible = false
      await fetchUsers()
    } else {
      modal.error = body.message || body.msg || (modal.isEdit ? '修改失败' : '新增失败')
    }
  } catch {
    modal.error = '网络异常，请稍后重试'
  } finally {
    modal.saving = false
  }
}

// ---- 删除 ----
const del = reactive({ visible: false, target: null, removing: false, error: '' })

const askDelete = (u) => {
  del.target = u
  del.error = ''
  del.visible = true
}

const confirmDelete = async () => {
  if (del.removing || !del.target) return
  del.error = ''
  const id = del.target.userId ?? del.target.id
  del.removing = true
  try {
    const res = await fetch(`${API}/deleteUser?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    const body = await res.json()
    if (body.code === 200) {
      del.visible = false
      await fetchUsers()
    } else {
      del.error = body.message || body.msg || '删除失败'
    }
  } catch {
    del.error = '网络异常，请稍后重试'
  } finally {
    del.removing = false
  }
}

onMounted(fetchUsers)
</script>

<template>
  <div class="acc-page">
    <div class="acc-header">
      <h3 class="acc-title">账号管理</h3>
      <button class="acc-btn acc-btn-primary" @click="openCreate">新增账号</button>
    </div>

    <div class="acc-table-wrap">
      <table class="acc-table">
        <thead>
          <tr>
            <th>用户名</th>
            <th>角色</th>
            <th>邮箱</th>
            <th>注册时间</th>
            <th class="acc-col-op">操作</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="loading">
            <tr class="acc-loading-row">
              <td colspan="5" class="acc-empty">
                <span class="acc-spinner"></span>
                <p>正在加载账号数据...</p>
              </td>
            </tr>
          </template>
          <template v-else-if="tableMsg">
            <tr>
              <td colspan="5" class="acc-empty acc-error">
                <svg class="acc-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <p>{{ tableMsg }}</p>
              </td>
            </tr>
          </template>
          <template v-else-if="!pagedUsers.length">
            <tr>
              <td colspan="5" class="acc-empty">
                <svg class="acc-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <p>暂无账号数据</p>
                <p class="acc-empty-sub">点击右上角「新增账号」创建</p>
              </td>
            </tr>
          </template>
          <template v-else>
            <tr v-for="u in pagedUsers" :key="u.userId ?? u.id">
              <td>
                <span class="acc-user-cell" :title="u.userName ?? '-'">
                  <span class="acc-avatar">{{ nameInitial(u.userName) }}</span>
                  <span class="acc-uname">{{ u.userName ?? '-' }}</span>
                </span>
              </td>
              <td>
                <span v-if="u.role" class="acc-role-tag" :class="roleTagClass(u.role)">{{ u.role }}</span>
                <span v-else class="acc-muted">-</span>
              </td>
              <td class="acc-email" :title="u.email ?? '-'">{{ u.email || '-' }}</td>
              <td class="acc-time">{{ fmtTime(u.regDate ?? u.registerTime ?? u.createTime) }}</td>
              <td class="acc-col-op">
                <button class="acc-op-btn acc-op-edit" title="编辑账号" @click="openEdit(u)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  编辑
                </button>
                <button class="acc-op-btn acc-op-del" title="删除账号" @click="askDelete(u)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  删除
                </button>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div class="acc-pagination">
      <span class="acc-page-info">共 {{ users.length }} 个账号</span>
      <button class="acc-btn acc-btn-sm" :disabled="page <= 1" @click="page--">上一页</button>
      <span class="acc-page-num">{{ page }} / {{ totalPages }}</span>
      <button class="acc-btn acc-btn-sm" :disabled="page >= totalPages" @click="page++">下一页</button>
    </div>
  </div>

  <!-- 新增 / 编辑弹窗 -->
  <Teleport to="body">
    <div v-if="modal.visible" class="acc-mask" @click.self="closeModal">
      <div class="acc-modal">
        <h4 class="acc-modal-title">{{ modal.isEdit ? '编辑账号' : '新增账号' }}</h4>
        <div class="acc-form">
          <div class="acc-field">
            <label>用户名 <em>*</em></label>
            <input v-model="form.userName" type="text" placeholder="请输入用户名" :disabled="modal.isEdit" />
          </div>
          <div class="acc-field">
            <label>密码 <em v-if="!modal.isEdit">*</em><span v-else class="acc-opt">(留空则不修改)</span></label>
            <input v-model="form.password" type="password" :placeholder="modal.isEdit ? '不修改请留空' : '请输入初始密码（不少于6位）'" />
          </div>
          <div class="acc-field">
            <label>角色</label>
            <input v-model="form.role" type="text" placeholder="如：admin / user / 普通用户" />
          </div>
          <div class="acc-field">
            <label>邮箱</label>
            <input v-model="form.email" type="text" placeholder="请输入邮箱地址" />
          </div>
          <p v-if="modal.error" class="acc-error-text">{{ modal.error }}</p>
        </div>
        <div class="acc-modal-actions">
          <button class="acc-btn" @click="closeModal">取消</button>
          <button class="acc-btn acc-btn-primary" :disabled="modal.saving" @click="saveAccount">
            {{ modal.saving ? '保存中...' : '保存' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 删除确认弹窗 -->
  <Teleport to="body">
    <div v-if="del.visible" class="acc-mask" @click.self="del.visible = false">
      <div class="acc-modal acc-modal-sm">
        <h4 class="acc-modal-title">删除账号</h4>
        <p class="acc-confirm-text">
          确定删除账号 <b>{{ del.target?.userName }}</b> 吗？删除后不可恢复。
        </p>
        <p v-if="del.error" class="acc-error-text">{{ del.error }}</p>
        <div class="acc-modal-actions">
          <button class="acc-btn" @click="del.visible = false">取消</button>
          <button class="acc-btn acc-btn-danger" :disabled="del.removing" @click="confirmDelete">
            {{ del.removing ? '删除中...' : '确认删除' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.acc-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.acc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.acc-title {
  margin: 0;
  font-size: 18px;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 10px;
}

.acc-title::before {
  content: '';
  width: 4px;
  height: 18px;
  border-radius: 4px;
  background: linear-gradient(180deg, #667eea, #764ba2);
}

.acc-table-wrap {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 6px 24px rgba(31, 45, 61, 0.08);
}

.acc-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.acc-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8f9fc;
  color: #666;
  font-weight: 600;
  text-align: left;
  padding: 13px 16px;
  letter-spacing: 0.5px;
  white-space: nowrap;
}

.acc-table td {
  padding: 11px 16px;
  border-bottom: 1px solid #f1f3f9;
  color: #334155;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 240px;
}

.acc-table tbody tr {
  transition: background 0.2s;
}

.acc-table tbody tr:nth-child(even) {
  background: #fafbff;
}

.acc-table tbody tr:hover {
  background: #eef1ff;
}

.acc-table tbody tr:last-child td {
  border-bottom: none;
}

/* 用户名 + 圆形首字母头像 */
.acc-user-cell {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.acc-avatar {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.acc-uname {
  font-weight: 600;
  color: #1e293b;
}

/* 角色徽章 */
.acc-role-tag {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
}

.tag-admin {
  background: rgba(118, 75, 162, 0.12);
  color: #764ba2;
  border: 1px solid rgba(118, 75, 162, 0.25);
}

.tag-user {
  background: rgba(16, 185, 129, 0.12);
  color: #0d9488;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.tag-other {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.acc-email {
  color: #64748b;
}

.acc-time {
  color: #94a3b8;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.acc-muted {
  color: #cbd5e1;
}

/* 行内操作按钮（图标 + 文字） */
.acc-col-op {
  width: 190px;
  min-width: 190px;
  max-width: 190px;
  text-align: center;
}

.acc-op-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 5px 12px;
  margin: 0 3px;
  border-radius: 8px;
  border: 1px solid transparent;
  font-size: 12.5px;
  cursor: pointer;
  transition: all 0.2s;
}

.acc-op-btn svg {
  width: 13px;
  height: 13px;
}

.acc-op-edit {
  color: #667eea;
  background: rgba(102, 126, 234, 0.08);
  border-color: rgba(102, 126, 234, 0.2);
}

.acc-op-edit:hover {
  background: rgba(102, 126, 234, 0.18);
  border-color: #667eea;
}

.acc-op-del {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.06);
  border-color: rgba(239, 68, 68, 0.18);
}

.acc-op-del:hover {
  background: rgba(239, 68, 68, 0.14);
  border-color: #ef4444;
}

/* 空状态 / 加载中 */
.acc-empty {
  text-align: center;
  color: #94a3b8;
  padding: 46px 0 !important;
}

.acc-empty-icon {
  width: 46px;
  height: 46px;
  margin-bottom: 10px;
  color: #cbd5e1;
}

.acc-empty p {
  margin: 2px 0;
  font-size: 14px;
}

.acc-empty-sub {
  font-size: 12.5px !important;
  color: #b6c2d2 !important;
}

.acc-loading-row td {
  height: 120px;
}

.acc-spinner {
  display: inline-block;
  width: 26px;
  height: 26px;
  border: 3px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: acc-spin 0.7s linear infinite;
}

@keyframes acc-spin {
  to {
    transform: rotate(360deg);
  }
}

.acc-error {
  color: #ef4444 !important;
}

.acc-pagination {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 14px;
  flex-shrink: 0;
}

.acc-page-info {
  font-size: 13px;
  color: #6b7280;
  margin-right: auto;
}

.acc-page-num {
  font-size: 13px;
  color: #334155;
  padding: 4px 12px;
  background: #eef1ff;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.acc-btn {
  padding: 7px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #374151;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.acc-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.acc-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.acc-btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  color: #fff;
}

.acc-btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #5a6fe0, #6a4190);
  border: none;
}

.acc-btn-danger {
  background: #fee2e2;
  border-color: #fecaca;
  color: #d32f2f;
}

.acc-btn-danger:hover:not(:disabled) {
  background: #fecaca;
  border-color: #fca5a5;
}

.acc-btn-sm {
  padding: 5px 12px;
  font-size: 12px;
}

/* 弹窗 */
.acc-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.acc-modal {
  width: 420px;
  max-width: calc(100vw - 40px);
  background: #fff;
  border-radius: 14px;
  padding: 24px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
}

.acc-modal-sm {
  width: 380px;
}

.acc-modal-title {
  margin: 0 0 18px;
  font-size: 17px;
  color: #1f2937;
}

.acc-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.acc-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.acc-field label {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}

.acc-field label em {
  color: #d32f2f;
  font-style: normal;
}

.acc-opt {
  font-weight: 400;
  color: #9ca3af;
  font-size: 12px;
}

.acc-field input {
  padding: 9px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.acc-field input:focus {
  border-color: #667eea;
}

.acc-field input:disabled {
  background: #f3f4f6;
  color: #9ca3af;
}

.acc-error-text {
  margin: 4px 0 0;
  font-size: 13px;
  color: #d32f2f;
}

.acc-confirm-text {
  margin: 0 0 8px;
  font-size: 14px;
  color: #374151;
  line-height: 1.6;
}

.acc-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}
</style>
