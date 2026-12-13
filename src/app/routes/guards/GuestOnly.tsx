import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "@/stores/auth.store";
import { APP_PATHS } from "../constants";
import PageLoader from "@/shared/PageLoader";

type LocationState = { from?: { pathname: string } } | null;

export default function GuestOnly() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === "idle" || status === "loading") return <PageLoader />;

  if (status === "authenticated") {
    const from = (location.state as LocationState)?.from?.pathname;
    return <Navigate to={from ?? APP_PATHS.dashboard} replace />;
  }

  return <Outlet />;
}
