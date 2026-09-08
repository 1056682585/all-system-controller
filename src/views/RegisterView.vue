<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { API_BASE } from '../config'
import WindowChrome from '../components/WindowChrome.vue'

const router = useRouter()

const form = ref({
  userName: '',
  password: '',
  confirmPassword: '',
  email: '',
})

const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

// ---- 用户名是否可用的实时提示 ----
// state: idle | checking | available | taken | error
const userCheck = ref({ state: 'idle', msg: '' })
let checkTimer = null

const checkUserName = async () => {
  const name = form.value.userName.trim()
  if (!name) {
    userCheck.value = { state: 'idle', msg: '' }
    return
  }
  userCheck.value = { state: 'checking', msg: '正在校验用户名...' }
  try {
    const res = await fetch(`${API_BASE}/userLogin/list`)
    if (!res.ok) throw new Error('请求失败')
    const body = await res.json()
    const list = Array.isArray(body) ? body : body.data ?? body.result ?? []
    const exists =
      Array.isArray(list) &&
      list.some((u) => u && typeof u === 'object' && String(u.userName ?? u.username ?? '') === name)
    userCheck.value = exists
      ? { state: 'taken', msg: '该用户名已被注册，请更换' }
      : { state: 'available', msg: '该用户名可以使用' }
  } catch {
    userCheck.value = { state: 'error', msg: '用户名校验失败，请稍后重试' }
  }
}

// 输入过程中防抖校验，避免频繁请求
const scheduleCheck = () => {
  if (checkTimer) clearTimeout(checkTimer)
  userCheck.value = { state: 'checking', msg: '正在校验用户名...' }
  checkTimer = setTimeout(checkUserName, 500)
}

onBeforeUnmount(() => {
  if (checkTimer) clearTimeout(checkTimer)
})

const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// ---- 邮箱格式实时提示 ----
// state: idle | ok | error
const emailCheck = ref({ state: 'idle', msg: '' })

const checkEmail = () => {
  const email = form.value.email.trim()
  if (!email) {
    emailCheck.value = { state: 'idle', msg: '' }
    return
  }
  emailCheck.value = validateEmail(email)
    ? { state: 'ok', msg: '邮箱格式正确' }
    : { state: 'error', msg: '邮箱格式不正确，请输入正确的邮箱地址' }
}

// ---- 密码与确认密码一致性实时提示 ----
// state: idle | ok | error
const pwdMatch = ref({ state: 'idle', msg: '' })

const checkPwdMatch = () => {
  const pwd = form.value.password
  const confirm = form.value.confirmPassword
  if (!pwd || !confirm) {
    pwdMatch.value = { state: 'idle', msg: '' }
    return
  }
  pwdMatch.value =
    pwd === confirm
      ? { state: 'ok', msg: '两次输入的密码一致' }
      : { state: 'error', msg: '两次输入的密码不一致' }
}

const handleRegister = async () => {
  errorMsg.value = ''
  successMsg.value = ''

  if (!form.value.userName.trim()) {
    errorMsg.value = '请输入用户名'
    return
  }
  // 校验结果显示已被占用时，直接拦截
  if (userCheck.value.state === 'taken') {
    errorMsg.value = '该用户名已被注册，请更换用户名'
    return
  }
  // 未校验或校验失败时，提交前先同步校验一次
  if (userCheck.value.state !== 'available') {
    await checkUserName()
    if (userCheck.value.state === 'taken') {
      errorMsg.value = '该用户名已被注册，请更换用户名'
      return
    }
  }
  if (!form.value.password) {
    errorMsg.value = '请输入密码'
    return
  }
  if (form.value.password.length < 6) {
    errorMsg.value = '密码长度不能少于6位'
    return
  }
  if (form.value.password !== form.value.confirmPassword) {
    errorMsg.value = '两次输入的密码不一致'
    return
  }
  if (!form.value.email.trim()) {
    errorMsg.value = '请输入邮箱'
    return
  }
  if (!validateEmail(form.value.email)) {
    errorMsg.value = '请输入有效的邮箱地址'
    return
  }

  loading.value = true
  try {
    const res = await fetch(`${API_BASE}/userLogin/addUser`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userName: form.value.userName,
        password: form.value.password,
        email: form.value.email,
        regDate: new Date().toISOString(),
      }),
    })

    if (!res.ok) {
      throw new Error('注册失败')
    }

    const result = await res.json()

    if (result.code === 200) {
      successMsg.value = '注册成功！即将跳转到登录页...'
      /** 退出登录，导航回登录页面 */
setTimeout(() => {
        router.push('/')
      }, 1500)
    } else {
      // 展示后端返回的信息（如：用户名已存在，不允许重复注册）
      errorMsg.value = result.message || result.msg || '注册失败，请稍后重试'
    }
  } catch {
    errorMsg.value = '注册失败，请检查网络连接'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-wrapper">
    <WindowChrome />
    <div class="register-card">
      <div class="register-header">
        <h1 class="register-title">创建账号</h1>
        <p class="register-subtitle">注册一个新账号以使用系统</p>
      </div>

      <form class="register-form" @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username" class="form-label">用户名</label>
          <div class="input-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <input id="username" v-model="form.userName" type="text" class="form-input" placeholder="请输入用户名"
              autocomplete="username" @input="scheduleCheck" @blur="checkUserName" />
          </div>
          <!-- 根据后端返回信息提示用户名是否可注册 -->
          <p v-if="userCheck.state === 'available'" class="username-check check-ok">
            <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {{ userCheck.msg }}
          </p>
          <p v-else-if="userCheck.state === 'taken'" class="username-check check-error">
            <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {{ userCheck.msg }}
          </p>
          <p v-else-if="userCheck.state === 'checking'" class="username-check check-loading">
            <span class="mini-spinner"></span>
            {{ userCheck.msg }}
          </p>
          <p v-else-if="userCheck.state === 'error'" class="username-check check-error">
            {{ userCheck.msg }}
          </p>
        </div>

        <div class="form-group">
          <label for="email" class="form-label">邮箱</label>
          <div class="input-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            <input id="email" v-model="form.email" type="email" class="form-input" placeholder="请输入邮箱地址"
              autocomplete="email" @input="checkEmail" @blur="checkEmail" />
          </div>
          <!-- 邮箱格式实时提示 -->
          <p v-if="emailCheck.state === 'error'" class="field-hint check-error">
            <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {{ emailCheck.msg }}
          </p>
          <p v-else-if="emailCheck.state === 'ok'" class="field-hint check-ok">
            <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {{ emailCheck.msg }}
          </p>
        </div>

        <div class="form-group">
          <label for="password" class="form-label">密码</label>
          <div class="input-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input id="password" v-model="form.password" type="password" class="form-input" placeholder="请输入密码（不少于6位）"
              autocomplete="new-password" @input="checkPwdMatch" />
          </div>
        </div>

        <div class="form-group">
          <label for="confirmPassword" class="form-label">确认密码</label>
          <div class="input-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input id="confirmPassword" v-model="form.confirmPassword" type="password" class="form-input"
              placeholder="请再次输入密码" autocomplete="new-password" @input="checkPwdMatch" @blur="checkPwdMatch" />
          </div>
          <!-- 密码一致性实时提示 -->
          <p v-if="pwdMatch.state === 'error'" class="field-hint check-error">
            <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {{ pwdMatch.msg }}
          </p>
          <p v-else-if="pwdMatch.state === 'ok'" class="field-hint check-ok">
            <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {{ pwdMatch.msg }}
          </p>
        </div>

        <div v-if="errorMsg" class="error-message">
          <svg class="msg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{{ errorMsg }}</span>
        </div>

        <div v-if="successMsg" class="success-message">
          <svg class="msg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <span>{{ successMsg }}</span>
        </div>

        <button type="submit" class="register-btn" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          <span>{{ loading ? '注册中...' : '注 册' }}</span>
        </button>
      </form>

      <div class="register-footer">
        <span>已有账号？</span>
        <a href="#" class="link" @click.prevent="router.push('/')">立即登录</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* 顶部留出自绘关闭按钮区域，避免遮挡注册卡片 */
  padding: 44px 20px 20px;
  overflow: auto;
}

.register-card {
  width: 100%;
  max-width: 440px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  padding: 40px;
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.register-header {
  text-align: center;
  margin-bottom: 28px;
}

.register-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px;
}

.register-subtitle {
  font-size: 14px;
  color: #888;
  margin: 0;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  width: 20px;
  height: 20px;
  color: #aaa;
  pointer-events: none;
}

.form-input {
  width: 100%;
  padding: 12px 14px 12px 44px;
  font-size: 15px;
  border: 1.5px solid #e0e0e0;
  border-radius: 10px;
  outline: none;
  transition: border-color 0.25s, box-shadow 0.25s;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.15);
}

.form-input::placeholder {
  color: #bbb;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: #fff0f0;
  border: 1px solid #fcc;
  border-radius: 8px;
  font-size: 13px;
  color: #d32f2f;
}

.success-message {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: #f0fff4;
  border: 1px solid #c6f6d5;
  border-radius: 8px;
  font-size: 13px;
  color: #2f855a;
}

.msg-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

/* 字段校验提示（用户名/邮箱/密码一致性共用） */
.username-check,
.field-hint {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  margin: 2px 2px 0;
}

.check-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.check-ok {
  color: #2f855a;
}

.check-error {
  color: #d32f2f;
}

.check-loading {
  color: #888;
}

.mini-spinner {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(136, 136, 136, 0.25);
  border-top-color: #888;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  flex-shrink: 0;
}

.register-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 13px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: opacity 0.25s, transform 0.15s;
  margin-top: 4px;
}

.register-btn:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.register-btn:active:not(:disabled) {
  transform: translateY(0);
}

.register-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.register-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 14px;
  color: #888;
}

.link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  margin-left: 4px;
}

.link:hover {
  text-decoration: underline;
}
</style>
