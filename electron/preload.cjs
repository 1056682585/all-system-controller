const { contextBridge, ipcRenderer } = require('electron')

// 暴露给渲染进程的桌面窗口能力（无边框窗口的自绘按钮使用）
contextBridge.exposeInMainWorld('desktopWindow', {
  // 关闭当前窗口（仅关闭发起请求的窗口本身）
  close: () => ipcRenderer.send('window:close'),
  // 打开一个独立的房间聊天窗口（与客户端同尺寸），主窗口保持打开
  openRoomChat: (roomId) => ipcRenderer.send('window:open-room-chat', roomId),
})
