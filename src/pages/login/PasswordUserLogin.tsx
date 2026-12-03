import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, useLogin, type LoginFormValues } from "@/features/login";

/*
  نکته: در globals.css سایزها عوض شده‌اند:
  text-sm = 10px | text-md = 12px | text-base = 14px | text-lg = 16px
  کامپوننت‌های shadcn به‌صورت پیش‌فرض text-sm دارند، برای همین اینجا
  text-base را صریح می‌دهیم تا فونت‌ها ۱۴ پیکسل بمانند.
*/

export default function PasswordUserLogin() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { username: "", password: "" },
  });

  const { mutate, isPending, error } = useLogin();

  const onSubmit = (values: LoginFormValues) => {
    mutate(values, {
      onSuccess: (data) => {
        // TODO: ذخیرهٔ توکن (tokenStorage) و ریدایرکت به داشبورد
        console.log(data);
      },
      onError(error) {
        console.error(error);
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* نام کاربری */}
      <div className="space-y-2">
        <Label htmlFor="username" className="text-base-700 text-base">
          نام کاربری
        </Label>
        <Input
          id="username"
          type="text"
          dir="ltr" // نام کاربری معمولاً انگلیسی است
          className="border-base-300 text-right text-base placeholder:text-right md:text-base"
          autoComplete="username"
          aria-invalid={!!errors.username}
          {...register("username")}
        />
        {errors.username && (
          <p className="text-danger-600 text-md">{errors.username.message}</p>
        )}
      </div>

      {/* رمز عبور */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-base-700 text-base">
          رمز عبور
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            dir="ltr" // رمز عبور چپ‌به‌راست نوشته می‌شود
            autoComplete="current-password"
            className="border-base-300 pl-10 text-base md:text-base" // pl-10: جای آیکن چشم
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          {/* در RTL دکمه چشم در سمت چپ فیلد قرار می‌گیرد */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-base-500 hover:text-primary-600 hover:bg-primary-50 absolute top-0 left-0 size-8"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </Button>
        </div>
        {errors.password && (
          <p className="text-danger-600 text-md">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full text-base" disabled={isPending}>
        {isPending && <Loader2 className="size-4 animate-spin" />}
        {isPending ? "در حال ورود..." : "ورود"}
      </Button>
    </form>
  );
}
