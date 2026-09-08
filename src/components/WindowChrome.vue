<script setup>
// 无边框窗口：顶部拖拽区 + 自绘圆形关闭按钮
defineProps({
  /** 顶部栏标题文本（可留空，用于不显示标题的页面） */
  title: { type: String, default: '' },
  /** 是否使用深色实底背景（用于主界面等），默认透明背景（用于渐变页） */
  dark: { type: Boolean, default: false },
})

const closeWindow = () => {
  // Electron 环境走 IPC 关闭窗口；纯浏览器(web 开发)环境做兜底
  if (window.desktopWindow) {
    window.desktopWindow.close()
  } else {
    window.close()
  }
}
</script>

<template>
  <div class="window-chrome" :class="{ 'window-chrome--dark': dark }">
    <div v-if="title" class="window-chrome-title">{{ title }}</div>
    <button type="button" class="window-chrome-close" aria-label="关闭" title="关闭" @click="closeWindow">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <line x1="6" y1="6" x2="18" y2="18" />
        <line x1="18" y1="6" x2="6" y2="18" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.window-chrome {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 40px;
  z-index: 100;
  display: flex;
  align-items: center;
  user-select: none;
  -webkit-app-region: drag;
}

.window-chrome--dark {
  background: #1e1e2d;
}

.window-chrome-title {
  padding-left: 16px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  letter-spacing: 0.3px;
}

.window-chrome-close {
  -webkit-app-region: no-drag;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  margin-left: auto;
  margin-right: 8px;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.14);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.window-chrome-close:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.3);
}

.window-chrome-close svg {
  width: 13px;
  height: 13px;
}
</style>
