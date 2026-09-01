<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import UploadView from './UploadView.vue'
import RequirementList from './RequirementList.vue'

const router = useRouter()

const activeMenu = ref('')

const menuItems = [
  {
    key: 'home',
    label: '主页',
    icon: 'home',
    description: '系统概览',
  },
  {
    key: 'profile',
    label: '个人信息',
    icon: 'user',
    description: '查看和编辑个人资料',
  },
  {
    key: 'settings',
    label: '设置',
    icon: 'settings',
    description: '系统偏好与应用设置',
  },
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
]

const iconPaths = {
  home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5-5 5 5 M12 5v10',
  list: 'M3 7h18M3 12h18M3 17h18',
}

const currentLabel = computed(() => {
  const item = menuItems.find((m) => m.key === activeMenu.value)
  return item ? item.label : '主页'
})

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
            <div class="content-welcome">
              <div class="welcome-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9,22 9,12 15,12 15,22" />
                </svg>
              </div>
              <h1>主页</h1>
              <p>欢迎使用系统管理平台</p>
              <div class="stats-row">
                <div class="stat-card">
                  <span class="stat-number">12</span>
                  <span class="stat-label">系统模块</span>
                </div>
                <div class="stat-card">
                  <span class="stat-number">256</span>
                  <span class="stat-label">活跃用户</span>
                </div>
                <div class="stat-card">
                  <span class="stat-number">99.9%</span>
                  <span class="stat-label">系统可用率</span>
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
            <div class="content-card">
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
  align-items: center;
  justify-content: center;
}

.content-welcome {
  text-align: center;
}

.welcome-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.welcome-icon svg {
  width: 40px;
  height: 40px;
  color: #fff;
}

.content-welcome h1 {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.content-welcome p {
  font-size: 14px;
  color: #999;
}

.stats-row {
  display: flex;
  gap: 20px;
  margin-top: 32px;
}

.stat-card {
  flex: 1;
  padding: 24px 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 14px;
  color: #fff;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-number {
  font-size: 28px;
  font-weight: 700;
}

.stat-label {
  font-size: 13px;
  opacity: 0.85;
}

.content-card {
  width: 100%;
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
