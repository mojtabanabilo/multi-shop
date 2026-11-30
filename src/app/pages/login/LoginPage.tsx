import { useState } from "react";
import { LogIn } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PasswordUserLogin from "./PasswordUserLogin";
import OtpLogin from "./OtpLogin";

// نوع حالت‌های ممکن برای سوییچ
type LoginMode = "password" | "otp";

export default function LoginPage() {
  // استیت سوییچ: پیش‌فرض ورود با رمز عبور
  const [mode, setMode] = useState<LoginMode>("password");

  return (
    // چون body در globals.css روی overflow:hidden است، اسکرول را خودمان اینجا مدیریت می‌کنیم
    // dir="rtl" جهت کل صفحه را راست‌به‌چپ می‌کند
    <div dir="rtl" className="bg-gradient-brand h-svh overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <Card className="border-base-200 w-full max-w-sm shadow-xl">
          <CardHeader className="text-center">
            {/* آیکن برند: primary-500 با متن سفید */}
            <div className="bg-primary-500 mx-auto mb-2 flex size-10 items-center justify-center rounded-full text-white">
              <LogIn className="size-5" />
            </div>
            {/* font-dana چون Yekan فقط یک وزن دارد و Dana وزن‌های 600/700 دارد */}
            <CardTitle className="font-dana text-base-800 text-2xl font-semibold">
              خوش آمدید
            </CardTitle>
            <CardDescription className="text-base-500 text-base">
              برای ادامه وارد حساب کاربری خود شوید
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* دکمه‌های سوییچ */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                className="text-base"
                variant={mode === "password" ? "default" : "outline"}
                onClick={() => setMode("password")}
              >
                رمز عبور
              </Button>
              <Button
                type="button"
                className="text-base"
                variant={mode === "otp" ? "default" : "outline"}
                onClick={() => setMode("otp")}
              >
                کد یکبار مصرف
              </Button>
            </div>

            {/* بر اساس mode یکی از دو فرم رندر می‌شود */}
            {mode === "password" ? <PasswordUserLogin /> : <OtpLogin />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
