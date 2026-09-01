<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import UploadView from './UploadView.vue'
import RequirementList from './RequirementList.vue'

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

// 兼容不同后端字段名
const userName = computed(() => userInfo.value.userName || userInfo.value.username || userInfo.value.name || '管理员')
const userEmail = computed(() => userInfo.value.email || userInfo.value.mail || 'admin@example.com')
const userRole = computed(() => userInfo.value.role || userInfo.value.roleName || '系统管理员')
const userPhone = computed(() => userInfo.value.phone || userInfo.value.mobile || '-')
const userRegisterTime = computed(() => {
  const t = userInfo.value.registerTime || userInfo.value.createTime || userInfo.value.createdAt
  if (!t) return '2025-01-01'
  const d = new Date(t)
  return isNaN(d.getTime()) ? t : d.toLocaleDateString()
})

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
          <h2 class="user-name">管理员</h2>
          <p class="user-email">admin@example.com</p>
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
                    <div class="profile-row">
                      <span class="profile-key">邮箱</span>
                      <span class="profile-val" :title="userEmail">{{ userEmail }}</span>
                    </div>
                    <div class="profile-row">
                      <span class="profile-key">角色</span>
                      <span class="profile-val">{{ userRole }}</span>
                    </div>
                    <div class="profile-row">
                      <span class="profile-key">电话</span>
                      <span class="profile-val">{{ userPhone }}</span>
                    </div>
                    <div class="profile-row">
                      <span class="profile-key">注册时间</span>
                      <span class="profile-val">{{ userRegisterTime }}</span>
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
              </div>
            </div>
          </template>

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
  justify-content: center;
  gap: 12px;
  padding: 20px 24px;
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
</style>
