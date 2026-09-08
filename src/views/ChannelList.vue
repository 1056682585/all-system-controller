<script setup>
import { ref } from 'vue'
import { buildRooms } from '../data/rooms'

// 房间列表：目前使用本地示例数据（后端接口就绪后再替换为 fetch）
const rooms = ref(buildRooms())

const statusText = { active: '开启中', maintenance: '维护中', inactive: '已关闭' }

const statusClass = (s) => {
  const map = { active: 'ch-tag-active', maintenance: 'ch-tag-maintain', inactive: 'ch-tag-inactive' }
  return map[s] ?? 'ch-tag-inactive'
}

const activeCount = rooms.value.filter((r) => r.status === 'active').length

const ownerInitial = (name) => (name ? String(name).charAt(0) : '?')

// 点击“加入 / 进入”：打开一个与客户端等大的独立聊天窗口，主窗口保持打开
const openRoomChat = (room) => {
  if (room.status === 'inactive') return
  room.joined = true // 主窗口本地标记（用于按钮文案“进入”）

  if (window.desktopWindow && window.desktopWindow.openRoomChat) {
    // Electron 环境：由主进程新开无边框聊天窗口
    window.desktopWindow.openRoomChat(room.id)
  } else {
    // 纯浏览器(web 开发)环境兜底：新标签页打开同一聊天页面
    const base = window.location.href.split('#')[0]
    window.open(`${base}#/room-chat/${room.id}`, '_blank', 'noopener')
  }
}
</script>

<template>
  <div class="ch-page">
    <div class="ch-header">
      <h3 class="ch-title">房间列表</h3>
      <span class="ch-count">共 {{ rooms.length }} 个房间 · 开启 {{ activeCount }} 个</span>
    </div>

    <div class="ch-table-wrap">
      <table class="ch-table">
        <thead>
          <tr>
            <th>房间名称</th>
            <th>房主</th>
            <th>说明</th>
            <th>状态</th>
            <th>创建时间</th>
            <th class="ch-col-op">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in rooms" :key="c.id">
            <td class="ch-name">
              <span class="ch-name-dot" :class="statusClass(c.status)"></span>
              {{ c.name }}
            </td>
            <td>
              <span class="ch-owner">
                <span class="ch-owner-avatar">{{ ownerInitial(c.owner) }}</span>
                {{ c.owner }}
              </span>
            </td>
            <td class="ch-desc" :title="c.description">{{ c.description }}</td>
            <td>
              <span class="ch-status-tag" :class="statusClass(c.status)">{{ statusText[c.status] ?? c.status }}</span>
            </td>
            <td class="ch-time">{{ c.createdAt }}</td>
            <td class="ch-col-op">
              <button class="ch-join-btn" :class="c.joined ? 'ch-join-btn-joined' : 'ch-join-btn-default'"
                :disabled="c.status === 'inactive'" @click="openRoomChat(c)">
                {{ c.status === 'inactive' ? '不可加入' : c.joined ? '进入' : '加入' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ch-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.ch-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.ch-title {
  margin: 0;
  font-size: 18px;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ch-title::before {
  content: '';
  width: 4px;
  height: 18px;
  border-radius: 4px;
  background: linear-gradient(180deg, #667eea, #764ba2);
}

.ch-count {
  font-size: 13px;
  color: #64748b;
  background: #eef1ff;
  padding: 4px 12px;
  border-radius: 999px;
}

.ch-table-wrap {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 6px 24px rgba(31, 45, 61, 0.08);
}

.ch-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.ch-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8f9fc;
  color: #666;
  font-weight: 600;
  text-align: left;
  padding: 13px 16px;
  letter-spacing: 0.5px;
  white-space: nowrap;
}

.ch-table td {
  padding: 11px 16px;
  border-bottom: 1px solid #f1f3f9;
  color: #334155;
  white-space: nowrap;
}

.ch-table tbody tr {
  transition: background 0.2s;
}

.ch-table tbody tr:nth-child(even) {
  background: #fafbff;
}

.ch-table tbody tr:hover {
  background: #eef1ff;
}

.ch-table tbody tr:last-child td {
  border-bottom: none;
}

/* 房间名称前的状态小圆点 */
.ch-name {
  font-weight: 600;
  color: #1e293b;
}

.ch-name-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
  vertical-align: middle;
}

.ch-name-dot.ch-tag-active {
  background: #10b981;
}

.ch-name-dot.ch-tag-maintain {
  background: #f59e0b;
}

.ch-name-dot.ch-tag-inactive {
  background: #cbd5e1;
}

/* 房主：首字头像 + 名字 */
.ch-owner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #334155;
}

.ch-owner-avatar {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ch-desc {
  max-width: 300px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ch-time {
  color: #94a3b8;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

/* 状态徽章 */
.ch-status-tag {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
}

.ch-tag-active {
  background: rgba(16, 185, 129, 0.12);
  color: #0d9488;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.ch-tag-maintain {
  background: rgba(245, 158, 11, 0.12);
  color: #b45309;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.ch-tag-inactive {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

/* 操作列 */
.ch-col-op {
  width: 120px;
  text-align: center;
}

.ch-join-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 78px;
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s;
}

.ch-join-btn-default {
  color: #667eea;
  background: rgba(102, 126, 234, 0.08);
  border-color: rgba(102, 126, 234, 0.35);
}

.ch-join-btn-default:hover {
  color: #fff;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-color: transparent;
}

.ch-join-btn-joined {
  color: #0d9488;
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.35);
}

.ch-join-btn-joined:hover {
  background: rgba(16, 185, 129, 0.18);
}

.ch-join-btn:disabled {
  color: #94a3b8;
  background: #f1f5f9;
  border-color: #e2e8f0;
  cursor: not-allowed;
}
</style>
