import { Navigate, Route, Routes } from "react-router-dom";
import { APP_PATHS } from "./constants";
import LoginPage from "@/pages/login/LoginPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import NotFoundPage from "@/pages/not-found/NotFonudPage";

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={APP_PATHS.dashboard} replace />} />
      <Route path={APP_PATHS.login} element={<LoginPage />} />
      <Route path={APP_PATHS.dashboard} element={<DashboardPage />} />
      <Route path={APP_PATHS.notFound} element={<NotFoundPage />} />
    </Routes>
  );
};
