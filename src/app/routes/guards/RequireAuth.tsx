import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "@/stores/auth.store";
import { APP_PATHS } from "../constants";
import PageLoader from "@/shared/PageLoader";

export default function RequireAuth() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  // تا تکلیف کاربر معلوم نشده ریدایرکت نکن
  if (status === "idle" || status === "loading") return <PageLoader />;

  if (status === "unauthenticated") {
    return (
      <Navigate to={APP_PATHS.login} replace state={{ from: location }} />
    );
  }

  return <Outlet />;
}