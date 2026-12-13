import { Navigate, Route, Routes } from "react-router";
import { APP_PATHS } from "./constants";
import RequireAuth from "./guards/RequireAuth";
import GuestOnly from "./guards/GuestOnly";
import LoginPage from "@/pages/login/LoginPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import NotFoundPage from "@/pages/not-found/NotFonudPage";

export const AppRoutes = () => {
  return (
    <Routes>
      {/* فقط مهمان‌ها */}
      <Route element={<GuestOnly />}>
        <Route path={APP_PATHS.login} element={<LoginPage />} />
      </Route>

      {/* فقط کاربران واردشده */}
      <Route element={<RequireAuth />}>
        <Route path={APP_PATHS.dashboard} element={<DashboardPage />} />
      </Route>

      <Route path="/" element={<Navigate to={APP_PATHS.dashboard} replace />} />
      <Route path={APP_PATHS.notFound} element={<NotFoundPage />} />
    </Routes>
  );
};
