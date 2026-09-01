import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import MenuView from "../views/MenuView.vue";
import RegisterView from "../views/RegisterView.vue";
import UploadView from "../views/UploadView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
      path: "/upload",
      name: "upload",
      component: UploadView,
    },
    {
      path: "/register",
      name: "register",
      component: RegisterView,
    },
  ],
});

// 路由守卫：未登录时禁止访问需要登录的页面
router.beforeEach((to) => {
  const isLogin = localStorage.getItem("isLogin") === "true";
  const needAuth = ["menu", "upload"].includes(to.name);

  if (needAuth && !isLogin) {
    return { path: "/" };
  }
});

export default router;
