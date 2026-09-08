<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import UploadView from './UploadView.vue'
import RequirementList from './RequirementList.vue'
import AccountManage from './AccountManage.vue'
import ChannelList from './ChannelList.vue'
import { API_BASE } from '../config'

const router = useRouter()

const activeMenu = ref('')

// ---- 当前登录用户信息（登录时由 LoginView 存入 localStorage） ----
const userInfo = ref({})

const initUserInfo = () => {
  try {
    const raw = localStorage.getItem('userInfo')
    userInfo.value = raw ? JSON.parse(raw) : {}
  } catch {
    userInfo.value = {}
  }
}

initUserInfo()

// ---- 登录成功返回的信息 → 动态展示到主页右下角 ----
// 常见字段名 → 中文标签
const FIELD_LABELS = {
  userNo: '工号',
  userName: '用户名',
  username: '用户名',
  name: '姓名',
  nickname: '昵称',
  realName: '真实姓名',
  email: '邮箱',
  mail: '邮箱',
  phone: '手机号',
  mobile: '手机号',
  tel: '电话',
  role: '角色',
  roleName: '角色',
  department: '部门',
  deptName: '部门',
  position: '职位',
  job: '职位',
  status: '状态',
  state: '状态',
  registerTime: '注册时间',
  registTime: '注册时间',
  regDate: '注册日期',
  registerDate: '注册日期',
  createTime: '创建时间',
  createdAt: '创建时间',
  updateTime: '更新时间',
  updatedAt: '更新时间',
  lastLoginTime: '最近登录',
}

// 不需要展示的字段（比对前会统一转小写，因此全部用小写书写）
const EXCLUDE_KEYS = [
  'code', 'msg', 'message', 'success', 'token', 'password', 'pwd', 'avatar',
  'id', 'userid', 'user_id', 'uid', 'roleid', 'role_id', 'regid', 'reg_id',
]

// 时间统一格式化为 YYYY-MM-DD HH:mm:ss
const pad2 = (n) => String(n).padStart(2, '0')
const formatDateTime = (d) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`

const formatFieldValue = (val) => {
  if (val === null || val === undefined || val === '') return '-'
  if (typeof val === 'object') return JSON.stringify(val)
  // 时间格式统一为 YYYY-MM-DD HH:mm:ss
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[T\s]/.test(val)) {
    const d = new Date(val)
    if (!isNaN(d.getTime())) return formatDateTime(d)
  }
  return String(val)
}

const profileFields = computed(() => {
  const info = userInfo.value
  if (!info || typeof info !== 'object') return []
  return Object.entries(info)
    .filter(([key]) => !EXCLUDE_KEYS.includes(key.toLowerCase()))
    .map(([key, value]) => ({
      key,
      label: FIELD_LABELS[key] || key,
      value: formatFieldValue(value),
    }))
})

// 用户名 / 邮箱（兼容不同后端字段名）
const userName = computed(() => {
  const info = userInfo.value
  return (
    info.userName ||
    info.username ||
    info.name ||
    info.nickname ||
    info.realName ||
    '管理员'
  )
})

const userEmail = computed(() => userInfo.value.email || userInfo.value.mail || 'admin@example.com')

const menuItems = [
  // {
  //   key: 'home',
  //   label: '主页',
  //   icon: 'home',
  //   description: '系统概览',
  // },
  // {
  //   key: 'profile',
  //   label: '个人信息',
  //   icon: 'user',
  //   description: '查看和编辑个人资料',
  // },

  {
    key: 'upload',
    label: '需求上传',
    icon: 'upload',
    description: '上传和下载需求文件',
  },
  {
    key: 'requirements',
    label: '需求列表',
    icon: 'list',
    description: '查看需求文件列表并下载',
  },
  {
    key: 'account',
    label: '账号管理',
    icon: 'users',
    description: '管理注册账号',
  },
  {
    key: 'channel',
    label: '房间列表',
    icon: 'channel',
    description: '查看系统房间信息',
  },
  {
    key: 'settings',
    label: '设置',
    icon: 'settings',
    description: '系统偏好与应用设置',
  },
]

const iconPaths = {
  home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5-5 5 5 M12 5v10',
  list: 'M3 7h18M3 12h18M3 17h18',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  channel:
    'M4.9 19.1C1 15.2 1 8.8 4.9 4.9 M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5 M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5 M19.1 4.9C23 8.8 23 15.2 19.1 19.1 M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
}

const breadcrumbs = computed(() => {
  const crumbs = [{ label: '主页', key: '' }]
  if (activeMenu.value) {
    const item = menuItems.find((m) => m.key === activeMenu.value)
    if (item) crumbs.push({ label: item.label, key: item.key })
  }
  return crumbs
})

const handleMenuClick = (item) => {
  // 在右侧面板切换内容（不再路由跳转）
  activeMenu.value = item.key
}

// ---- 修改密码弹窗 ----
const showPwdModal = ref(false)
const pwdForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const pwdLoading = ref(false)
const pwdError = ref('')
const pwdSuccess = ref('')

const openPwdModal = () => {
  pwdForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  pwdError.value = ''
  pwdSuccess.value = ''
  showPwdModal.value = true
}

const closePwdModal = () => {
  if (!pwdLoading.value) showPwdModal.value = false
}

const submitPwdChange = async () => {
  pwdError.value = ''
  pwdSuccess.value = ''

  if (!pwdForm.value.oldPassword) {
    pwdError.value = '请输入原密码'
    return
  }
  if (!pwdForm.value.newPassword) {
    pwdError.value = '请输入新密码'
    return
  }
  if (pwdForm.value.newPassword.length < 6) {
    pwdError.value = '新密码长度不能少于6位'
    return
  }
  if (pwdForm.value.newPassword !== pwdForm.value.confirmPassword) {
    pwdError.value = '两次输入的新密码不一致'
    return
  }

  pwdLoading.value = true
  try {
    const res = await fetch(`${API_BASE}/userLogin/updatePassword`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userName: userName.value,
        oldPassword: pwdForm.value.oldPassword,
        newPassword: pwdForm.value.newPassword,
      }),
    })
    if (!res.ok) throw new Error('请求失败')
    const result = await res.json()

    if (result === true || result.code === 200) {
      pwdSuccess.value = '密码修改成功'
      setTimeout(() => {
        showPwdModal.value = false
        // 修改成功后要求重新登录
        localStorage.removeItem('isLogin')
        localStorage.removeItem('userInfo')
        router.replace('/')
      }, 1200)
    } else {
      pwdError.value = '原密码错误或修改失败'
    }
  } catch {
    pwdError.value = '修改失败，请检查网络连接'
  } finally {
    pwdLoading.value = false
  }
}

const handleBreadcrumbClick = (key) => {
  activeMenu.value = key
}

const handleLogout = () => {
  // 清除登录状态并替换当前历史记录，防止浏览器返回按钮回到系统页面
  localStorage.removeItem('isLogin')
  localStorage.removeItem('userInfo')
  router.replace('/')
}
</script>

<template>
  <div class="menu-wrapper">
    <div class="menu-container">
      <div class="menu-sidebar">
        <div class="sidebar-header">
          <div class="avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h2 class="user-name">{{ userName }}</h2>
          <p class="user-email">{{ userEmail }}</p>
        </div>

        <nav class="sidebar-nav">
          <button v-for="item in menuItems" :key="item.key" class="nav-item"
            :class="{ active: activeMenu === item.key }" @click="handleMenuClick(item)">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="iconPaths[item.icon]" />
            </svg>
            <span class="nav-label">{{ item.label }}</span>
          </button>
        </nav>

        <div class="sidebar-footer">
          <button class="logout-btn" @click="handleLogout">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9" />
            </svg>
            <span class="nav-label">退出登录</span>
          </button>
        </div>
      </div>

      <div class="content-right">
        <!-- 面包屑 -->
        <div class="breadcrumb-bar">
          <template v-for="(crumb, index) in breadcrumbs" :key="crumb.key">
            <span v-if="index > 0" class="breadcrumb-sep">/</span>
            <button class="breadcrumb-item" :class="{ active: index === breadcrumbs.length - 1 }"
              @click="handleBreadcrumbClick(crumb.key)">
              {{ crumb.label }}
            </button>
          </template>
        </div>

        <!-- 内容区 -->
        <div class="content-body">
          <template v-if="!activeMenu">
            <div class="home-page">
              <div class="home-column home-left">
                <div class="home-block block-purple">
                  <div class="block-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9,22 9,12 15,12 15,22" />
                    </svg>
                  </div>
                  <div class="block-info">
                    <h3>系统模块</h3>
                    <p>共 12 个功能模块已接入</p>
                  </div>
                  <span class="block-number">12</span>
                </div>

                <div class="home-block block-blue">
                  <div class="block-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <div class="block-info">
                    <h3>活跃用户</h3>
                    <p>当前在线用户 256 人</p>
                  </div>
                  <span class="block-number">256</span>
                </div>

                <div class="home-block block-green">
                  <div class="block-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </div>
                  <div class="block-info">
                    <h3>系统可用率</h3>
                    <p>近 30 天服务稳定运行</p>
                  </div>
                  <span class="block-number">99.9%</span>
                </div>
              </div>

              <div class="home-column home-right">
                <div class="home-block block-orange">
                  <div class="block-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                  </div>
                  <div class="block-info">
                    <h3>待办事项</h3>
                    <p>您有 5 项待处理任务</p>
                  </div>
                  <span class="block-number">5</span>
                </div>

                <div class="home-block block-pink profile-card">
                  <div class="profile-card-header">
                    <div class="block-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </div>
                    <div class="block-info">
                      <h3>个人信息</h3>
                      <p>{{ userName }}</p>
                    </div>
                  </div>
                  <div class="profile-detail">
                    <div v-if="!profileFields.length" class="profile-row">
                      <span class="profile-key">提示</span>
                      <span class="profile-val">暂无用户信息</span>
                    </div>
                    <div v-for="field in profileFields" :key="field.key" class="profile-row">
                      <span class="profile-key">{{ field.label }}</span>
                      <span class="profile-val" :title="field.value">{{ field.value }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <template v-if="activeMenu === 'profile'">
            <div class="content-card">
              <h3 class="content-title">个人信息</h3>
              <div class="profile-info">
                <div class="profile-item">
                  <span class="profile-label">用户名</span>
                  <span class="profile-value">管理员</span>
                </div>
                <div class="profile-item">
                  <span class="profile-label">邮箱</span>
                  <span class="profile-value">admin@example.com</span>
                </div>
                <div class="profile-item">
                  <span class="profile-label">角色</span>
                  <span class="profile-value">系统管理员</span>
                </div>
                <div class="profile-item">
                  <span class="profile-label">注册时间</span>
                  <span class="profile-value">2025-01-01</span>
                </div>
              </div>
            </div>
          </template>

          <template v-if="activeMenu === 'settings'">
            <div class="content-card">
              <h3 class="content-title">系统设置</h3>
              <div class="settings-list">
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-label">消息通知</span>
                    <span class="setting-desc">接收系统推送的通知消息</span>
                  </div>
                  <label class="toggle">
                    <input type="checkbox" checked />
                    <span class="toggle-slider"></span>
                  </label>
                </div>
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-label">深色模式</span>
                    <span class="setting-desc">切换深色/浅色界面主题</span>
                  </div>
                  <label class="toggle">
                    <input type="checkbox" />
                    <span class="toggle-slider"></span>
                  </label>
                </div>
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-label">语言</span>
                    <span class="setting-desc">切换界面显示语言</span>
                  </div>
                  <select class="setting-select">
                    <option>简体中文</option>
                    <option>English</option>
                  </select>
                </div>
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-label">修改密码</span>
                    <span class="setting-desc">定期更换密码以保障账号安全</span>
                  </div>
                  <button class="btn-change-pwd" @click="openPwdModal">修改密码</button>
                </div>
              </div>
            </div>
          </template>

          <!-- 修改密码弹窗 -->
          <Teleport to="body">
            <div v-if="showPwdModal" class="modal-mask" @click.self="closePwdModal">
              <div class="modal-card">
                <div class="modal-header">
                  <h3>修改密码</h3>
                  <button class="modal-close" @click="closePwdModal">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                <div class="modal-body">
                  <div class="modal-form-group">
                    <label class="modal-label">原密码</label>
                    <input v-model="pwdForm.oldPassword" type="password" class="modal-input" placeholder="请输入原密码"
                      autocomplete="current-password" />
                  </div>
                  <div class="modal-form-group">
                    <label class="modal-label">新密码</label>
                    <input v-model="pwdForm.newPassword" type="password" class="modal-input" placeholder="请输入新密码（不少于6位）"
                      autocomplete="new-password" />
                  </div>
                  <div class="modal-form-group">
                    <label class="modal-label">确认新密码</label>
                    <input v-model="pwdForm.confirmPassword" type="password" class="modal-input" placeholder="请再次输入新密码"
                      autocomplete="new-password" />
                  </div>

                  <div v-if="pwdError" class="modal-msg error">{{ pwdError }}</div>
                  <div v-if="pwdSuccess" class="modal-msg success">{{ pwdSuccess }}</div>
                </div>

                <div class="modal-footer">
                  <button class="modal-btn cancel" :disabled="pwdLoading" @click="closePwdModal">取消</button>
                  <button class="modal-btn confirm" :disabled="pwdLoading" @click="submitPwdChange">
                    <span v-if="pwdLoading" class="modal-spinner"></span>
                    <span>{{ pwdLoading ? '提交中...' : '确认修改' }}</span>
                  </button>
                </div>
              </div>
            </div>
          </Teleport>

          <template v-if="activeMenu === 'upload'">
            <div class="content-card">
              <UploadView />
            </div>
          </template>

          <template v-if="activeMenu === 'requirements'">
            <div class="content-card content-card-fill">
              <RequirementList />
            </div>
          </template>

          <template v-if="activeMenu === 'account'">
            <div class="content-card content-card-fill">
              <AccountManage />
            </div>
          </template>

          <template v-if="activeMenu === 'channel'">
            <div class="content-card content-card-fill">
              <ChannelList />
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.menu-wrapper {
  display: flex;
  width: 100vw;
  height: 100vh;
  background: #f0f2f5;
  overflow: hidden;
}

.menu-container {
  display: flex;
  width: 100%;
  height: 100%;
}

/* ---- 侧边栏 ---- */
.menu-sidebar {
  width: 240px;
  background: linear-gradient(180deg, #1e1e2d 0%, #2a2a3d 100%);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-header {
  text-align: center;
  padding: 32px 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  /* 无边框窗口：通过侧边栏顶部用户区拖动窗口 */
  -webkit-app-region: drag;
}

.avatar {
  width: 64px;
  height: 64px;
  margin: 0 auto 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar svg {
  width: 32px;
  height: 32px;
  color: #a8b2ff;
}

.user-name {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 4px;
}

.user-email {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.sidebar-nav {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.65);
  background: transparent;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.nav-item.active {
  background: rgba(102, 126, 234, 0.25);
  color: #a8b2ff;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.nav-label {
  font-weight: 500;
}

.sidebar-footer {
  padding: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.45);
  background: transparent;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
}

/* ---- 右侧区域 ---- */
.content-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ---- 面包屑 ---- */
.breadcrumb-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 32px;
  background: #fff;
  border-bottom: 1px solid #eef0f5;
  flex-shrink: 0;
}

.breadcrumb-sep {
  font-size: 14px;
  color: #ccc;
}

.breadcrumb-item {
  font-size: 14px;
  color: #999;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: color 0.2s, background 0.2s;
}

.breadcrumb-item:hover {
  color: #667eea;
  background: rgba(102, 126, 234, 0.06);
}

.breadcrumb-item.active {
  color: #333;
  font-weight: 500;
  cursor: default;
}

.breadcrumb-item.active:hover {
  background: none;
}

/* ---- 内容区 body ---- */
.content-body {
  flex: 1;
  padding: 40px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

/* ---- 主页：两列布局 ---- */
.home-page {
  display: flex;
  gap: 20px;
  width: 100%;
  height: 100%;
  align-items: stretch;
}

.home-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.home-left {
  flex: 3;
}

.home-right {
  flex: 2;
  min-height: 0;
}

.home-block {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  border-radius: 14px;
  color: #fff;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.home-block:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.block-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.block-icon svg {
  width: 26px;
  height: 26px;
}

.block-info {
  flex: 1;
}

.block-info h3 {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 6px;
}

.block-info p {
  font-size: 13px;
  opacity: 0.85;
}

.block-number {
  font-size: 26px;
  font-weight: 800;
  opacity: 0.95;
}

/* 各块背景颜色 */
.block-purple {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.block-blue {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.block-green {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.block-orange {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.block-pink {
  background: linear-gradient(135deg, #ee9ca7 0%, #ffdde1 100%);
}

.block-green .block-number,
.block-pink .block-number,
.block-pink .block-info h3,
.block-pink .block-info p {
  color: #333;
}

/* ---- 右下角个人信息卡片 ---- */
.profile-card {
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 12px;
  padding: 20px 24px;
  min-height: 0;
  overflow: hidden;
}

.profile-card-header {
  display: flex;
  align-items: center;
  gap: 14px;
}

.profile-card-header .block-info h3 {
  color: #333;
  font-size: 16px;
  margin-bottom: 3px;
}

.profile-card-header .block-info p {
  color: #555;
  font-weight: 600;
  opacity: 1;
}

.profile-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 2px;
}

.profile-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.55);
  border-radius: 10px;
  backdrop-filter: blur(4px);
}

.profile-key {
  font-size: 12px;
  color: #888;
  flex-shrink: 0;
}

.profile-val {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.content-card {
  width: 100%;
}

/* 撑满内容区高度（用于需求列表等整页表格） */
.content-card-fill {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.content-card-fill>* {
  flex: 1;
  min-height: 0;
}

.content-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

/* 个人信息 */
.profile-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.profile-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: #f8f9fc;
  border-radius: 10px;
}

.profile-label {
  font-size: 14px;
  color: #888;
}

.profile-value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

/* 设置 */
.settings-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8f9fc;
  border-radius: 10px;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.setting-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.setting-desc {
  font-size: 12px;
  color: #aaa;
}

/* 开关 */
.toggle {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background-color: #ccc;
  border-radius: 24px;
  transition: 0.3s;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: #fff;
  border-radius: 50%;
  transition: 0.3s;
}

.toggle input:checked+.toggle-slider {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.toggle input:checked+.toggle-slider::before {
  transform: translateX(20px);
}

/* 下拉框 */
.setting-select {
  padding: 8px 12px;
  font-size: 13px;
  border: 1.5px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  color: #333;
  outline: none;
  cursor: pointer;
  transition: border-color 0.2s;
}

.setting-select:focus {
  border-color: #667eea;
}

/* ---- 修改密码按钮 ---- */
.btn-change-pwd {
  padding: 8px 18px;
  font-size: 13px;
  color: #fff;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}

.btn-change-pwd:hover {
  opacity: 0.88;
  transform: translateY(-1px);
}

/* ---- 修改密码弹窗 ---- */
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(2px);
  animation: modalFade 0.2s ease;
}

@keyframes modalFade {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.modal-card {
  width: 400px;
  max-width: 90vw;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  animation: modalPop 0.25s ease;
}

@keyframes modalPop {
  from {
    opacity: 0;
    transform: scale(0.92) translateY(12px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px;
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.modal-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.modal-close svg {
  width: 15px;
  height: 15px;
}

.modal-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal-form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.modal-label {
  font-size: 13px;
  font-weight: 500;
  color: #555;
}

.modal-input {
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  color: #333;
  border: 1.5px solid #e3e5ec;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

.modal-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.12);
}

.modal-msg {
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 13px;
}

.modal-msg.error {
  background: #fff0f0;
  border: 1px solid #fcc;
  color: #d32f2f;
}

.modal-msg.success {
  background: #f0fff4;
  border: 1px solid #c6f6d5;
  color: #2f855a;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f1f5;
}

.modal-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 22px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.modal-btn.cancel {
  color: #666;
  background: #f0f1f5;
}

.modal-btn.confirm {
  color: #fff;
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.modal-btn:hover:not(:disabled) {
  opacity: 0.88;
}

.modal-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.modal-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: modalSpin 0.6s linear infinite;
}

@keyframes modalSpin {
  to {
    transform: rotate(360deg);
  }
}
</style>
