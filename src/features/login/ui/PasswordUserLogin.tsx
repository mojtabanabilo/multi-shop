import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginFormValues } from "../model/schemas";
import { useLogin } from "../api/hooks";
import { useCompleteLogin } from "../api/useCompleteLogin";

export default function PasswordUserLogin() {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { username: "", password: "" },
  });

  const { mutate, isPending } = useLogin();
  const { completeLogin, isCompleting } = useCompleteLogin();

  const isBusy = isPending || isCompleting;

  const onSubmit = (values: LoginFormValues) => {
    mutate(values, {
      onSuccess: async (data) => {
        const ok = await completeLogin(data.access, data.refresh);
        if (ok) reset();
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* نام کاربری */}
      <div className="space-y-2">
        <Label htmlFor="username" className="text-base-700 text-base">
          {t("Username")}</Label>
        <Input
          id="username"
          type="text"
          dir="ltr" // نام کاربری معمولاً انگلیسی است
          className="border-base-300 text-start text-base md:text-base"
          autoComplete="username"
          aria-invalid={!!errors.username}
          {...register("username")}
        />
        {errors.username && (
          <p className="text-danger-600 text-md">{t(errors.username.message ?? "Invalid value")}</p>
        )}
      </div>

      {/* رمز عبور */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-base-700 text-base">
          {t("Password")}</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            dir="ltr" // رمز عبور چپ‌به‌راست نوشته می‌شود
            autoComplete="current-password"
            className="border-base-300 [html[dir=rtl]_&]:ps-12 [html[dir=ltr]_&]:pe-12 text-base md:text-base"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          {/* در RTL دکمه چشم در سمت چپ فیلد قرار می‌گیرد */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-base-500 hover:text-primary-600 hover:bg-primary-50 absolute top-1 end-1 size-10"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? t("Hide password") : t("Show password")}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </Button>
        </div>
        {errors.password && (
          <p className="text-danger-600 text-md">{t(errors.password.message ?? "Invalid value")}</p>
        )}
      </div>

      <Button type="submit" className="w-full text-base" disabled={isBusy}>
        {isBusy && <Loader2 className="size-4 animate-spin" />}
        {isBusy ? t("Signing in…") : t("Sign in")}
      </Button>
    </form>
  );
}
