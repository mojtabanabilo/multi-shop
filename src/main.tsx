import "@/lib/i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppToastContainer } from "@/lib/toast/AppToastContainer";
import App from "./app/App.tsx";
import { setUnauthorizedHandler } from "@/lib/api/interceptors";
import { bootstrapAuth, logout } from "@/features/login";
import "./global.css";

// وقتی refresh شکست بخوره: توکن + کش + store پاک می‌شن
// و RequireAuth خودش کاربر رو به /login می‌بره (نیازی به navigate نیست)
setUnauthorizedHandler(logout);

// قبل از اولین رندر status رو "loading" می‌کنه، پس لودینگ فوراً نشون داده می‌شه
bootstrapAuth();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <AppToastContainer />
  </StrictMode>,
);
