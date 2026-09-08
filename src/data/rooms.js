// 房间数据：目前为静态示例数据，后端接口就绪后替换为 fetch 获取。
// 结构为两级：房间(room) 内包含若干频道(channel)，频道下挂成员(users)。
// 注意：每个使用方都应通过 buildRooms() 获取一份独立副本，
// 避免多个窗口/页面之间共享同一个可变更对象。

const roomSeed = [
  {
    id: 1,
    name: '后端技术交流',
    owner: '张伟',
    description: '后端架构、中间件与性能优化交流',
    status: 'active',
    createdAt: '2026-08-01 10:20:00',
    channels: [
      { id: 101, name: '架构讨论', users: [ { name: '张伟', online: true }, { name: '李强', online: true }, { name: '王芳', online: true }, { name: '刘洋', online: false }, { name: '陈静', online: true } ] },
      { id: 102, name: '代码评审', users: [ { name: '张伟', online: true }, { name: '王芳', online: false }, { name: '赵磊', online: true } ] },
      { id: 103, name: '问题求助', users: [ { name: '孙悦', online: true }, { name: '李强', online: true }, { name: '周杰', online: false }, { name: '吴丹', online: true } ] },
    ],
  },
  {
    id: 2,
    name: '前端开发',
    owner: '李娜',
    description: '前端框架与工程化经验分享',
    status: 'active',
    createdAt: '2026-07-15 09:08:36',
    channels: [
      { id: 201, name: '框架分享', users: [ { name: '李娜', online: true }, { name: '郑凯', online: true }, { name: '冯雪', online: false }, { name: '林峰', online: true } ] },
      { id: 202, name: '组件库', users: [ { name: '李娜', online: true }, { name: '冯雪', online: true }, { name: '韩梅', online: true } ] },
    ],
  },
  {
    id: 3,
    name: '运维告警通知',
    owner: '王强',
    description: '服务异常与资源告警实时通知',
    status: 'active',
    createdAt: '2026-06-20 14:32:18',
    channels: [
      { id: 301, name: '告警群', users: [ { name: '王强', online: true }, { name: '高翔', online: true }, { name: '何军', online: false }, { name: '郭婷', online: true } ] },
      { id: 302, name: '值班安排', users: [ { name: '王强', online: true }, { name: '高翔', online: true } ] },
    ],
  },
  {
    id: 4,
    name: '产品需求评审',
    owner: '赵敏',
    description: '需求评审与产品方案讨论',
    status: 'maintenance',
    createdAt: '2026-05-11 16:45:52',
    channels: [
      { id: 401, name: '需求池', users: [ { name: '赵敏', online: true }, { name: '杨帆', online: false }, { name: '黄磊', online: true } ] },
    ],
  },
  {
    id: 5,
    name: '测试质量保障',
    owner: '孙磊',
    description: '自动化测试与质量保障实践',
    status: 'active',
    createdAt: '2026-04-08 11:12:09',
    channels: [
      { id: 501, name: '自动化测试', users: [ { name: '孙磊', online: true }, { name: '秦雨', online: true }, { name: '徐亮', online: false } ] },
      { id: 502, name: '缺陷跟踪', users: [ { name: '孙磊', online: true }, { name: '秦雨', online: true }, { name: '徐亮', online: true }, { name: '朱琳', online: false } ] },
    ],
  },
  {
    id: 6,
    name: '数据分析',
    owner: '周婷',
    description: '数据挖掘与可视化分析交流',
    status: 'inactive',
    createdAt: '2026-03-22 15:27:44',
    channels: [
      { id: 601, name: '数据看板', users: [ { name: '周婷', online: false }, { name: '罗丹', online: true }, { name: '夏冰', online: false } ] },
    ],
  },
  {
    id: 7,
    name: '公司公告',
    owner: '系统管理员',
    description: '公司重要公告与政策通知',
    status: 'active',
    createdAt: '2026-02-14 09:30:00',
    channels: [
      { id: 701, name: '全员公告', users: [ { name: '系统管理员', online: true }, { name: '张伟', online: true }, { name: '李娜', online: true }, { name: '王强', online: true }, { name: '孙磊', online: true } ] },
    ],
  },
  {
    id: 8,
    name: '团队活动',
    owner: '吴迪',
    description: '团建活动与生活日常分享',
    status: 'inactive',
    createdAt: '2026-01-05 18:20:33',
    channels: [
      { id: 801, name: '活动报名', users: [ { name: '吴迪', online: false }, { name: '郑凯', online: true } ] },
    ],
  },
]

/** 返回一份独立的房间列表副本（深拷贝一层，房间内频道与成员均为新对象） */
export const buildRooms = () =>
  roomSeed.map((room) => ({
    ...room,
    channels: room.channels.map((ch) => ({
      ...ch,
      users: ch.users.map((u) => ({ ...u })),
    })),
  }))
