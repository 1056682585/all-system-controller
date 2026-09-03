// 后端服务地址：开发环境(localhost) 与 部署环境(123.57.60.152) 自动切换
// pnpm dev 时 MODE = development → localhost
// pnpm build / 部署时 MODE = production → 123.57.60.152
const PORT = 8999
const DEV_HOST = 'localhost'
const PROD_HOST = '123.57.60.152'

export const API_BASE = `http://${import.meta.env.MODE === 'production' ? PROD_HOST : DEV_HOST}:${PORT}`
