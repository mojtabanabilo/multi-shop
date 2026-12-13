import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { tokenStorage } from "@/lib/api/tokenStorage";
import { appToast } from "@/lib/toast/toast";
import { useAuthStore } from "@/stores/auth.store";
import { currentUserQueryOptions } from "./queries";

export const useCompleteLogin = () => {
  const queryClient = useQueryClient();
  const [isCompleting, setIsCompleting] = useState(false);

  const completeLogin = async (
    accessToken: string,
    refreshToken?: string,
  ): Promise<boolean> => {
    setIsCompleting(true);
    tokenStorage.setTokens(accessToken, refreshToken);

    try {
      // staleTime: 0 یعنی همیشه تازه از سرور بگیر، نه از کش کاربر قبلی
      const user = await queryClient.fetchQuery({
        ...currentUserQueryOptions(),
        staleTime: 0,
      });

      useAuthStore.getState().setUser(user);
      appToast.success("ورود موفقیت‌آمیز بود");
      return true;
    } catch (error) {
      console.error(error);
      tokenStorage.clear();
      queryClient.removeQueries({
        queryKey: currentUserQueryOptions().queryKey,
      });
      useAuthStore.getState().clearAuth();
      appToast.error("دریافت اطلاعات کاربر ناموفق بود");
      setIsCompleting(false);
      return false;
    }
  };

  return { completeLogin, isCompleting };
};
