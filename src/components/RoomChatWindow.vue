<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { buildRooms } from '../data/rooms'

const props = defineProps({
  /** 进入的房间 id（来自独立窗口 URL 参数） */
  initialRoomId: { type: Number, default: null },
})

// 本实例持有独立的一份房间副本，互不影响
const rooms = ref(buildRooms())

const statusText = { active: '开启中', maintenance: '维护中', inactive: '已关闭' }

const statusClass = (s) => {
  const map = { active: 'ch-tag-active', maintenance: 'ch-tag-maintain', inactive: 'ch-tag-inactive' }
  return map[s] ?? 'ch-tag-inactive'
}

const initialOf = (name) => (name ? String(name).charAt(0) : '?')

// 根据姓名生成稳定且不重复的头像渐变色
const AV_COLORS = ['#667eea', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#ec4899']
const colorOf = (name) => {
  let h = 0
  for (const c of String(name ?? '')) h = (h * 31 + c.codePointAt(0)) >>> 0
  return AV_COLORS[h % AV_COLORS.length]
}

// 当前进入的房间（根据 URL 中的房间 id 定位）
const activeRoom = computed(
  () => rooms.value.find((r) => r.id === Number(props.initialRoomId)) || null,
)

const isRoomOpen = computed(() => activeRoom.value && activeRoom.value.status !== 'inactive')

// 当前频道与展开的成员面板
const activeChannelId = ref(null)
const expandedId = ref(null)

const activeChannel = computed(() => {
  const room = activeRoom.value
  if (!room) return null
  return room.channels.find((ch) => ch.id === activeChannelId.value) || null
})

const draft = ref('')
const msgBoxEl = ref(null)

const now = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

// 为每个频道生成一段初始模拟聊天记录（同一频道只生成一次）
const seedMessages = (room, ch) => [
  {
    name: ch.users[0]?.name || room.owner,
    mine: false,
    time: '09:12',
    text: `大家好，欢迎来到「${room.name}」的「${ch.name}」频道。`,
  },
  {
    name: ch.users[1]?.name || '小助手',
    mine: false,
    time: '09:14',
    text: '点击左侧频道名称可展开/折叠查看该频道的成员。',
  },
]

const ensureMessages = (ch) => {
  const room = activeRoom.value
  if (room && !ch.messages) ch.messages = seedMessages(room, ch)
}

const scrollBottom = () => {
  nextTick(() => {
    if (msgBoxEl.value) msgBoxEl.value.scrollTop = msgBoxEl.value.scrollHeight
  })
}

// 点击频道名称：选中该频道，并展开/折叠频道下的成员
const toggleChannel = (ch) => {
  if (!isRoomOpen.value) return
  activeChannelId.value = ch.id
  expandedId.value = expandedId.value === ch.id ? null : ch.id
  ensureMessages(ch)
  scrollBottom()
}

// 发送消息到当前频道
const sendMsg = () => {
  const text = draft.value.trim()
  const ch = activeChannel.value
  if (!isRoomOpen.value || !ch || !text) return
  ch.messages.push({ name: '我', mine: true, time: now(), text })
  draft.value = ''
  scrollBottom()
}

// 打开房间：默认选中并展开第一个可用频道
const openRoom = (room) => {
  if (!room || room.status === 'inactive' || !room.channels.length) return
  const first = room.channels[0]
  activeChannelId.value = first.id
  expandedId.value = first.id
  ensureMessages(first)
  scrollBottom()
}

// —— 左栏空白处右键菜单（创建频道 / 刷新） ——
const ctxMenu = ref(null) // { x, y }
const showCtx = (e) => {
  // 只响应空白处：点在频道条目或用户行上时不弹
  if (e.target.closest('.rw-item') || e.target.closest('.rw-user')) return
  ctxMenu.value = { x: e.clientX, y: e.clientY }
}
const hideCtx = () => {
  ctxMenu.value = null
}

// 创建频道（在当前房间下新建一个频道）
const creating = ref(false)
const newChName = ref('')
const nameInput = ref(null)
const openCreateDlg = () => {
  hideCtx()
  newChName.value = ''
  creating.value = true
  nextTick(() => nameInput.value && nameInput.value.focus())
}
const createChannel = () => {
  const name = newChName.value.trim()
  const room = activeRoom.value
  if (!room || !name) return
  const ch = { id: Date.now(), name, users: [{ name: '我', online: true }] }
  room.channels.push(ch)
  activeChannelId.value = ch.id
  expandedId.value = ch.id
  ensureMessages(ch)
  creating.value = false
  newChName.value = ''
  scrollBottom()
}

// 刷新：重新拉取房间数据并回到默认频道（本地示例即重建初始数据）
const refreshRooms = () => {
  rooms.value = buildRooms()
  activeChannelId.value = null
  expandedId.value = null
  hideCtx()
  openRoom(activeRoom.value)
}

const onDocKeydown = (e) => {
  if (e.key !== 'Escape') return
  if (creating.value) {
    creating.value = false
    return
  }
  hideCtx()
}

onMounted(() => {
  openRoom(activeRoom.value)
  document.addEventListener('click', hideCtx)
  document.addEventListener('keydown', onDocKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', hideCtx)
  document.removeEventListener('keydown', onDocKeydown)
})
</script>

<template>
  <div class="rw">
    <!-- 左栏：当前房间内的频道列表（30%） -->
    <aside class="rw-left" @contextmenu.prevent="showCtx">
      <template v-if="activeRoom">
        <div class="rw-room-head">
          <div class="rw-room-line">
            <strong>{{ activeRoom.name }}</strong>
            <span class="ch-status-tag" :class="statusClass(activeRoom.status)">
              {{ statusText[activeRoom.status] ?? activeRoom.status }}
            </span>
          </div>
          <div class="rw-room-sub">房主 · {{ activeRoom.owner }} ｜ 共 {{ activeRoom.channels.length }} 个频道</div>
        </div>

        <div class="rw-left-head">
          <span class="rw-left-title">频道列表</span>
          <span class="rw-left-count">{{ activeRoom.channels.length }}</span>
        </div>

        <div class="rw-list">
          <!-- 频道节点：点击展开/折叠并进入该频道聊天 -->
          <div v-for="ch in activeRoom.channels" :key="ch.id" class="rw-item"
            :class="{ active: ch.id === activeChannelId, expanded: expandedId === ch.id, disabled: !isRoomOpen }"
            :title="ch.name" @click="toggleChannel(ch)">
            <div class="rw-item-main">
              <span class="rw-caret" :class="{ open: expandedId === ch.id }">▶</span>
              <span class="rw-item-name">{{ ch.name }}</span>
              <span class="rw-item-count">{{ ch.users.length }}</span>
            </div>

            <!-- 折叠区内展示频道里的用户（成员） -->
            <Transition name="fold">
              <div v-if="expandedId === ch.id" class="rw-users">
                <div v-for="(u, ui) in ch.users" :key="ui" class="rw-user">
                  <span class="rw-user-av" :style="{ background: colorOf(u.name) }">{{ initialOf(u.name) }}</span>
                  <span class="rw-user-name">
                    <i class="rw-user-dot" :class="{ off: !u.online }"></i>
                    {{ u.name }}
                  </span>
                </div>
                <p v-if="!ch.users.length" class="rw-users-empty">该频道暂无成员</p>
              </div>
            </Transition>
          </div>
          <p v-if="!activeRoom.channels.length" class="rw-list-empty">该房间暂无频道</p>
        </div>
      </template>

      <!-- 房间未找到 / 已关闭 -->
      <div v-else class="rw-left-empty">房间不存在或已被关闭</div>
    </aside>

    <!-- 右栏：聊天信息 + 输入框（70%） -->
    <section class="rw-right">
      <template v-if="isRoomOpen && activeChannel">
        <header class="rw-chat-head">
          <div class="rw-chat-title">
            <strong>{{ activeRoom.name }} / {{ activeChannel.name }}</strong>
            <span class="ch-status-tag" :class="statusClass(activeRoom.status)">
              {{ statusText[activeRoom.status] ?? activeRoom.status }}
            </span>
            <small>{{ activeChannel.users.length }} 位成员</small>
          </div>
        </header>

        <!-- 上 70%：聊天信息区 -->
        <div ref="msgBoxEl" class="rw-msgs">
          <div v-for="(m, i) in activeChannel.messages || []" :key="i" class="rw-msg"
            :class="{ mine: m.mine }">
            <span class="rw-av" :style="m.mine ? {} : { background: colorOf(m.name) }">{{ initialOf(m.name) }}</span>
            <div class="rw-msg-body">
              <p class="rw-msg-meta">
                <span>{{ m.name }}</span>
                <span class="rw-msg-time">{{ m.time }}</span>
              </p>
              <p class="rw-bubble">{{ m.text }}</p>
            </div>
          </div>
        </div>

        <!-- 下 30%：聊天输入框 -->
        <footer class="rw-input">
          <textarea v-model="draft" placeholder="输入聊天内容，Enter 发送，Shift+Enter 换行"
            @keydown.enter.exact.prevent="sendMsg"></textarea>
          <div class="rw-input-bar">
            <span class="rw-hint">Enter 发送 / Shift+Enter 换行</span>
            <button class="rw-send-btn" :disabled="!draft.trim()" @click="sendMsg">发 送</button>
          </div>
        </footer>
      </template>

      <!-- 未选中频道 / 房间不可用时的空态 -->
      <div v-else class="rw-empty">
        <div class="rw-empty-icon">💬</div>
        <p>{{ activeRoom && !isRoomOpen ? '该房间已关闭，无法聊天' : '请从左侧选择频道开始聊天' }}</p>
      </div>
    </section>

    <!-- 左栏空白处右键菜单 -->
    <Transition name="fade">
      <div v-if="ctxMenu" class="ctx-menu" :style="{ left: ctxMenu.x + 'px', top: ctxMenu.y + 'px' }"
        @contextmenu.prevent>
        <button type="button" class="ctx-item" @click="openCreateDlg">
          <span class="ctx-ico">＋</span>
          <span>创建频道</span>
        </button>
        <div class="ctx-sep"></div>
        <button type="button" class="ctx-item" @click="refreshRooms">
          <span class="ctx-ico">⟳</span>
          <span>刷新</span>
        </button>
      </div>
    </Transition>

    <!-- 创建频道弹窗 -->
    <Teleport to="body">
      <div v-if="creating" class="nch-mask" @click.self="creating = false" @contextmenu.prevent>
        <div class="nch-card">
          <h3 class="nch-title">创建频道</h3>
          <p class="nch-sub">将在「{{ activeRoom ? activeRoom.name : '' }}」房间中新建一个频道</p>
          <input ref="nameInput" v-model="newChName" class="nch-input" placeholder="请输入频道名称，如：需求讨论"
            maxlength="20" @keydown.enter.prevent="createChannel" />
          <div class="nch-actions">
            <button type="button" class="nch-btn nch-btn-ghost" @click="creating = false">取消</button>
            <button type="button" class="nch-btn nch-btn-primary" :disabled="!newChName.trim()"
              @click="createChannel">创建</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
/* 整体布局：占满父容器，左侧 30% 列表 + 右侧 70% 聊天 */
.rw {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f4f6fb;
}

/* 左栏 30%：当前房间的频道列表 */
.rw-left {
  width: 30%;
  min-width: 280px;
  max-width: 420px;
  flex-shrink: 0;
  background: #fafbfe;
  border-right: 1px solid #e7eaf3;
  display: flex;
  flex-direction: column;
}

/* 当前房间信息 */
.rw-room-head {
  flex-shrink: 0;
  padding: 14px 16px 12px 20px;
  border-bottom: 1px solid #eef1f6;
}

.rw-room-line {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 5px;
}

.rw-room-line strong {
  font-size: 16px;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rw-room-sub {
  font-size: 12px;
  color: #94a3b8;
}

.rw-left-head {
  height: 46px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 0 20px;
}

.rw-left-title {
  font-size: 13px;
  font-weight: 700;
  color: #64748b;
  letter-spacing: 0.5px;
}

.rw-left-count {
  min-width: 26px;
  text-align: center;
  font-size: 11px;
  color: #64748b;
  background: #eef1ff;
  padding: 2px 8px;
  border-radius: 999px;
}

.rw-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px 10px 14px;
}

/* 频道节点 */
.rw-item {
  border-radius: 12px;
  margin-bottom: 2px;
  cursor: pointer;
}

.rw-item:hover {
  background: #eef1ff;
}

.rw-item.active {
  background: #e9ecff;
}

.rw-item.disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.rw-item-main {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 10px;
}

.rw-caret {
  display: inline-flex;
  align-items: center;
  font-size: 10px;
  color: #a5aebd;
  transition: transform 0.18s ease;
  flex-shrink: 0;
}

.rw-caret.open {
  transform: rotate(90deg);
  color: #667eea;
}

.rw-item-name {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  font-weight: 500;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rw-item.active .rw-item-name {
  font-weight: 600;
  color: #667eea;
}

.rw-item-count {
  flex-shrink: 0;
  min-width: 20px;
  text-align: center;
  font-size: 11px;
  color: #94a3b8;
  background: #eef1f6;
  border-radius: 999px;
  padding: 1px 6px;
}

/* 折叠区内：频道里的用户 */
.rw-users {
  padding: 2px 6px 8px 14px;
  border-top: 1px dashed #e6eaf3;
  margin: 0 6px;
}

.rw-user {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 6px;
  border-radius: 8px;
  transition: background 0.15s;
}

.rw-user:hover {
  background: #f1f3ff;
}

.rw-user-av {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.rw-user-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #334155;
}

.rw-user-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
}

.rw-user-dot.off {
  background: #cbd5e1;
}

.rw-users-empty,
.rw-list-empty {
  padding: 8px 4px;
  font-size: 12px;
  color: #b0b8c4;
}

.rw-list-empty {
  text-align: center;
}

.rw-left-empty {
  padding: 40px 16px;
  text-align: center;
  font-size: 13px;
  color: #b0b8c4;
}

/* 折叠动画 */
.fold-enter-active,
.fold-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.fold-enter-from,
.fold-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* 右栏 70%：聊天 */
.rw-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.rw-chat-head {
  height: 56px;
  flex-shrink: 0;
  background: #fff;
  border-bottom: 1px solid #eef1f6;
  padding: 0 22px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.rw-chat-title {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.rw-chat-title strong {
  font-size: 15.5px;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rw-chat-title small {
  color: #94a3b8;
  font-size: 12.5px;
  white-space: nowrap;
  flex-shrink: 0;
}

/* 消息区：右栏高度的 70% */
.rw-msgs {
  height: 70%;
  min-height: 0;
  overflow-y: auto;
  background: #f4f6fb;
  padding: 20px 26px;
}

.rw-msg {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 18px;
}

.rw-msg.mine {
  flex-direction: row-reverse;
}

.rw-av {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.rw-msg.mine .rw-av {
  background: linear-gradient(135deg, #34d399, #0ea5e9);
}

.rw-msg-body {
  max-width: 62%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rw-msg.mine .rw-msg-body {
  align-items: flex-end;
}

.rw-msg-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 12px;
  color: #94a3b8;
}

.rw-msg-meta span:first-child {
  font-weight: 600;
  color: #64748b;
}

.rw-msg-time {
  font-variant-numeric: tabular-nums;
}

.rw-bubble {
  margin: 0;
  padding: 9px 14px;
  border-radius: 12px 12px 12px 4px;
  background: #fff;
  color: #1f2937;
  font-size: 13.5px;
  line-height: 1.55;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  word-break: break-word;
  white-space: pre-wrap;
}

.rw-msg.mine .rw-bubble {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  border-radius: 12px 12px 4px 12px;
}

/* 输入区：右栏高度的 30% */
.rw-input {
  height: 30%;
  min-height: 0;
  flex-shrink: 0;
  background: #fff;
  border-top: 1px solid #eef1f6;
  padding: 12px 18px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rw-input textarea {
  flex: 1;
  min-height: 0;
  width: 100%;
  resize: none;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fbfcfe;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  color: #1e293b;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.rw-input textarea:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.15);
}

.rw-input textarea::placeholder {
  color: #b0b8c4;
}

.rw-input-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.rw-hint {
  font-size: 12px;
  color: #b0b8c4;
}

.rw-send-btn {
  padding: 8px 26px;
  border: none;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #667eea, #764ba2);
  cursor: pointer;
  transition: box-shadow 0.2s, opacity 0.2s;
}

.rw-send-btn:hover:not(:disabled) {
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
}

.rw-send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 空态 */
.rw-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #94a3b8;
  font-size: 14px;
  background: #f4f6fb;
}

.rw-empty-icon {
  font-size: 42px;
  opacity: 0.7;
}

/* 左栏空白处右键菜单 */
.ctx-menu {
  position: fixed;
  z-index: 1200;
  min-width: 168px;
  padding: 6px;
  background: #fff;
  border: 1px solid #e6eaf3;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
}

.ctx-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 13px;
  color: #334155;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s, color 0.15s;
}

.ctx-item:hover {
  background: #eef1ff;
  color: #667eea;
}

.ctx-ico {
  width: 18px;
  flex-shrink: 0;
  text-align: center;
  font-size: 15px;
  line-height: 1;
  color: #94a3b8;
}

.ctx-item:hover .ctx-ico {
  color: #667eea;
}

.ctx-sep {
  height: 1px;
  margin: 5px 6px;
  background: #eef1f6;
}

/* 创建频道弹窗 */
.nch-mask {
  position: fixed;
  inset: 0;
  z-index: 1300;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.35);
  backdrop-filter: blur(3px);
  padding: 16px;
}

.nch-card {
  width: min(380px, 92vw);
  background: #fff;
  border-radius: 16px;
  padding: 22px 24px 20px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);
}

.nch-title {
  margin: 0 0 4px;
  font-size: 16px;
  color: #1e293b;
}

.nch-sub {
  margin: 0 0 14px;
  font-size: 12px;
  color: #94a3b8;
}

.nch-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  font-family: inherit;
  color: #1e293b;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.nch-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.15);
}

.nch-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}

.nch-btn {
  padding: 8px 18px;
  border-radius: 999px;
  border: none;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, box-shadow 0.2s;
}

.nch-btn-ghost {
  background: #f1f5f9;
  color: #64748b;
}

.nch-btn-ghost:hover {
  background: #e2e8f0;
}

.nch-btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
}

.nch-btn-primary:hover:not(:disabled) {
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.35);
}

.nch-btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.96) translateY(-4px);
}

/* 状态小圆点与徽章（多处共用） */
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

.ch-status-tag {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  flex-shrink: 0;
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
</style>
