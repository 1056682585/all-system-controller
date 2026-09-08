import { createRouter, createWebHashHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import MenuView from "../views/MenuView.vue";
import RegisterView from "../views/RegisterView.vue";
import RoomChatView from "../views/RoomChatView.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: LoginView,
    },
    {
      path: "/menu",
      name: "menu",
      component: MenuView,
    },

    {
      path: "/register",
      name: "register",
      component: RegisterView,
    },
    {
      // 独立聊天窗口页面（由 Electron 主进程以新窗口打开，routeId 为频道 id）
      path: "/room-chat/:roomId",
      name: "room-chat",
      component: RoomChatView,
    },
  ],
});

// 路由守卫：未登录时禁止访问需要登录的页面
router.beforeEach((to) => {
  const isLogin = localStorage.getItem("isLogin") === "true";
  const needAuth = to.name === "menu";

  if (needAuth && !isLogin) {
    return { path: "/" };
  }
});

export default router;
