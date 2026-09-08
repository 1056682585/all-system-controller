const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('node:path')

// 渲染进程通用安全配置（主窗口与聊天子窗口共用）
const WEB_PREFERENCES = {
  preload: path.join(__dirname, 'preload.cjs'),
  contextIsolation: true,
  nodeIntegration: false,
}

// 根据运行环境加载页面：打包后加载构建产物，开发时加载 Vite 开发服务器
function loadApp(win, hashPath = '') {
  if (app.isPackaged) {
    win.loadFile(path.join(__dirname, '../dist/index.html'), { hash: hashPath })
  } else {
    win.loadURL(`http://localhost:5173/#${hashPath}`)
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    // 无边框：去掉系统标题栏及右上角最小化/最大化/关闭按钮，呈现 PC 客户端风格
    frame: false,
    show: false,
    autoHideMenuBar: true,
    webPreferences: WEB_PREFERENCES,
  })

  win.once('ready-to-show', () => {
    win.show()
  })

  loadApp(win)
}

// 打开与主窗口等大的独立聊天窗口（用于“加入房间”），不关闭主窗口
function createChatWindow(parent, roomId) {
  const parentBounds = parent && !parent.isDestroyed() ? parent.getBounds() : null
  const bounds = parentBounds || { width: 1280, height: 800 }

  const chat = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    minWidth: 960,
    minHeight: 640,
    // 相对主窗口向右下方错开一点，便于区分
    x: parentBounds ? parentBounds.x + 40 : undefined,
    y: parentBounds ? parentBounds.y + 40 : undefined,
    frame: false,
    show: false,
    autoHideMenuBar: true,
    webPreferences: WEB_PREFERENCES,
  })

  chat.once('ready-to-show', () => {
    chat.show()
  })

  loadApp(chat, `/room-chat/${roomId}`)
}

app.whenReady().then(() => {
  createWindow()

  // 渲染进程中的自绘关闭按钮请求关闭窗口（仅关闭发起请求的窗口）
  ipcMain.on('window:close', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close()
  })

  // “加入房间”：在主窗口保持打开的情况下，另开一个与客户端等大的聊天窗口
  ipcMain.on('window:open-room-chat', (event, roomId) => {
    const id = Number(roomId)
    if (!Number.isFinite(id)) return
    const parent = BrowserWindow.fromWebContents(event.sender)
    createChatWindow(parent, id)
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
