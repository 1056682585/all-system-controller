<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import RoomChatWindow from '../components/RoomChatWindow.vue'

const route = useRoute()

// 从 URL 参数读取要进入的房间 id（#/room-chat/:roomId）
const roomId = computed(() => {
  const id = Number(route.params.roomId)
  return Number.isFinite(id) ? id : null
})

// 关闭当前（聊天）窗口：Electron 走 IPC 只关闭本窗口，不影响主窗口；浏览器走兜底
const closeSelf = () => {
  if (window.desktopWindow && window.desktopWindow.close) {
    window.desktopWindow.close()
  } else {
    window.close()
  }
}

// Esc 也可关闭当前聊天窗口
const onKeydown = (e) => {
  if (e.key === 'Escape') closeSelf()
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="rcv">
    <!-- 无边框窗口：顶部拖拽区 + 关闭按钮（只关闭本窗口） -->
    <div class="rcv-bar">
      <div class="rcv-bar-title">
        <span class="rcv-bar-logo">进入房间</span>
      </div>
      <button type="button" class="rcv-bar-close" aria-label="关闭" title="关闭" @click="closeSelf">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
      </button>
    </div>

    <div class="rcv-body">
      <RoomChatWindow :initial-room-id="roomId" />
    </div>
  </div>
</template>

<style scoped>
.rcv {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f4f6fb;
}

.rcv-bar {
  height: 44px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 18px;
  background: #1e1e2d;
  color: #fff;
  -webkit-app-region: drag;
  user-select: none;
}

.rcv-bar-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rcv-bar-logo {
  position: relative;
  padding-left: 16px;
  font-size: 13.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 0.4px;
}

.rcv-bar-logo::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.rcv-bar-close {
  -webkit-app-region: no-drag;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-right: 10px;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.14);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.rcv-bar-close:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.3);
}

.rcv-bar-close svg {
  width: 13px;
  height: 13px;
}

.rcv-body {
  flex: 1;
  min-height: 0;
}
</style>
