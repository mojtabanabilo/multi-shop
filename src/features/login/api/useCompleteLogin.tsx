import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import { tokenStorage } from "@/lib/api/tokenStorage";
import { appToast } from "@/lib/toast/toast";
import { currentUserQueryOptions } from "./queries";

export const useCompleteLogin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isCompleting, setIsCompleting] = useState(false);

  const completeLogin = async (
    accessToken: string,
    refreshToken?: string,
  ): Promise<boolean> => {
    setIsCompleting(true);
    tokenStorage.setTokens(accessToken, refreshToken);

    try {
      await queryClient.fetchQuery(currentUserQueryOptions());

      appToast.success("ورود موفقیت‌آمیز بود");
      navigate("/dashboard", { replace: true });
      return true;
    } catch (error) {
      console.error(error);
      tokenStorage.clear();
      queryClient.removeQueries({
        queryKey: currentUserQueryOptions().queryKey,
      });
      appToast.error("دریافت اطلاعات کاربر ناموفق بود");
      setIsCompleting(false);
      return false;
    }
  };

  return { completeLogin, isCompleting };
};
