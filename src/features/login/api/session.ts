import { queryClient } from "@/lib/react-query/queryClient";
import { tokenStorage } from "@/lib/api/tokenStorage";
import { useAuthStore } from "@/stores/auth.store";
import { currentUserQueryOptions } from "./queries";

// پاک کردن کامل نشست (توکن + کش + store)
export const logout = () => {
  tokenStorage.clear();
  queryClient.clear();
  useAuthStore.getState().clearAuth();
};

// یک‌بار موقع بالا اومدن اپ (بازسازی وضعیت بعد از رفرش)
export const bootstrapAuth = async () => {
  const { setLoading, setUser } = useAuthStore.getState();

  if (!tokenStorage.getAccess() && !tokenStorage.getRefresh()) {
    useAuthStore.getState().clearAuth();
    return;
  }

  setLoading();

  try {
    // اگه access منقضی شده باشه، interceptor خودش refresh می‌کنه
    const user = await queryClient.fetchQuery(currentUserQueryOptions());
    setUser(user);
  } catch {
    logout();
  }
};
