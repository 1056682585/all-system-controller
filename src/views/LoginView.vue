<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { API_BASE } from '../config'

const router = useRouter()

const form = ref({
  username: '',
  password: '',
})

const loading = ref(false)
const errorMsg = ref('')

const exitApp = () => {
  // Electron 环境走 IPC 关闭窗口；纯浏览器(web 开发)环境做兜底
  if (window.desktopWindow) {
    window.desktopWindow.close()
  } else {
    window.close()
  }
}

const handleLogin = async () => {
  errorMsg.value = ''

  if (!form.value.username.trim()) {
    errorMsg.value = '请输入用户名'
    return
  }
  if (!form.value.password) {
    errorMsg.value = '请输入密码'
    return
  }

  loading.value = true
  try {
    const res = await fetch(`${API_BASE}/userLogin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userName: form.value.username,
        password: form.value.password,
      }),
    })

    if (!res.ok) {
      throw new Error('服务器异常')
    }

    const result = await res.json()
    console.log('后端返回结果：', result.code)

    // 后端返回 true 表示登录成功，false 表示登录失败
    if (result.code === 200) {
      console.log('登录成功：', result)
      localStorage.setItem('isLogin', 'true')
      // 保存后端返回的用户信息（兼容 data 包装，并移除无意义的包装字段）
      const userData = result.data ?? result
      const safeInfo = { ...userData }
      ;['code', 'msg', 'message', 'success', 'token'].forEach((k) => delete safeInfo[k])
      localStorage.setItem('userInfo', JSON.stringify(safeInfo))
      router.replace('/menu')
    } else {
      errorMsg.value = '用户名或密码错误'
    }
  } catch {
    errorMsg.value = '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-wrapper">
    <!-- 左侧品牌区（占 70%） -->
    <div class="login-left">
      <div class="brand">
        <div class="brand-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
            stroke-linejoin="round">
            <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
            <path d="M8.5 12l2.5 2.5 4.5-4.5" />
          </svg>
        </div>
        <h1 class="brand-title">AllSystemController</h1>
        <p class="brand-slogan">全系统一体化集中管理平台</p>
        <ul class="brand-features">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
              stroke-linejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <span>统一账号认证与授权入口</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
              stroke-linejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <span>多业务模块集中管理</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
              stroke-linejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <span>数据安全 · 高效稳定</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- 右侧登录区（占 30%） -->
    <div class="login-right">
      <div class="login-card">
        <div class="login-header">
          <h1 class="login-title">系统登录</h1>
          <p class="login-subtitle">欢迎回来，请登录您的账号</p>
        </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username" class="form-label">用户名</label>
          <div class="input-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <input id="username" v-model="form.username" type="text" class="form-input" placeholder="请输入用户名"
              autocomplete="username" />
          </div>
        </div>

        <div class="form-group">
          <label for="password" class="form-label">密码</label>
          <div class="input-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input id="password" v-model="form.password" type="password" class="form-input" placeholder="请输入密码"
              autocomplete="current-password" />
          </div>
        </div>

        <div v-if="errorMsg" class="error-message">
          <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{{ errorMsg }}</span>
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          <span>{{ loading ? '登录中...' : '登 录' }}</span>
        </button>

        <button type="button" class="exit-btn" @click="exitApp">退 出</button>
      </form>

      <div class="login-footer">
        <span>还没有账号？</span>
        <a href="#" class="link" @click.prevent="router.push('/register')">立即注册</a>
      </div>
        </div>
      </div>
    </div>
</template>

<style scoped>
.login-wrapper {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: #fff;
}

/* 左侧品牌区（占 70%） */
.login-left {
  flex: 0 0 70%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #5b74d9 0%, #764ba2 100%);
  padding: 40px;
  box-sizing: border-box;
  overflow: auto;
  /* 无边框窗口：登录页没有自绘关闭条，允许通过左侧品牌区拖动窗口 */
  -webkit-app-region: drag;
}

.brand {
  max-width: 440px;
  color: #fff;
  animation: fadeIn 0.6s ease;
}

.brand-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68px;
  height: 68px;
  margin-bottom: 28px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 18px;
}

.brand-logo svg {
  width: 36px;
  height: 36px;
}

.brand-title {
  font-size: 30px;
  font-weight: 700;
  margin: 0 0 12px;
  letter-spacing: 0.5px;
}

.brand-slogan {
  font-size: 15px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.88);
  margin: 0;
}

.brand-features {
  list-style: none;
  margin: 44px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.brand-features li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.92);
}

.brand-features li svg {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  color: #fff;
  background: rgba(255, 255, 255, 0.22);
  border-radius: 50%;
  padding: 4px;
  box-sizing: border-box;
}

/* 右侧登录区（占 30%） */
.login-right {
  flex: 0 0 30%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 32px;
  box-sizing: border-box;
  background: #fff;
}

.login-card {
  width: 100%;
  max-width: 400px;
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

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px;
}

.login-subtitle {
  font-size: 14px;
  color: #888;
  margin: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.error-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.login-btn {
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

.login-btn:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.exit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 12px;
  font-size: 15px;
  font-weight: 500;
  color: #667eea;
  background: #fff;
  border: 1.5px solid #c9d3f0;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.25s, border-color 0.25s, color 0.25s;
}

.exit-btn:hover {
  border-color: #667eea;
  background: #f0f3ff;
}

.exit-btn:active {
  transform: translateY(0);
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

.login-footer {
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
