import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/*
  نکته: در globals.css سایزها عوض شده‌اند:
  text-sm = 10px | text-md = 12px | text-base = 14px | text-lg = 16px
  کامپوننت‌های shadcn به‌صورت پیش‌فرض text-sm دارند، برای همین اینجا
  text-base را صریح می‌دهیم تا فونت‌ها ۱۴ پیکسل بمانند.
*/

// اسکیماها: بهتر است بعداً به features/login/model/schemas.ts منتقل شوند
const phoneSchema = z.object({
  phone: z
    .string()
    .regex(/^09\d{9}$/, "شماره موبایل معتبر وارد کنید (مثلاً 09123456789)"),
});

const codeSchema = z.object({
  code: z.string().length(6, "کد تایید باید ۶ رقم باشد"),
});

type PhoneValues = z.infer<typeof phoneSchema>;
type CodeValues = z.infer<typeof codeSchema>;

// مرحله‌ها: اول شماره، بعد کد
type Step = "phone" | "code";

export default function OtpLogin() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState(""); // شماره‌ای که کد برایش ارسال شده

  // فرم مرحله اول
  const phoneForm = useForm<PhoneValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  // فرم مرحله دوم
  const codeForm = useForm<CodeValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });

  const onSendCode = async (values: PhoneValues) => {
    // TODO: اینجا API ارسال کد یکبار مصرف را صدا بزن
    console.log("send otp to", values.phone);
    setPhone(values.phone);
    setStep("code");
  };

  const onVerify = async (values: CodeValues) => {
    // TODO: اینجا API تایید کد را صدا بزن
    console.log("verify", { phone, code: values.code });
  };

  const handleChangePhone = () => {
    codeForm.reset();
    setStep("phone");
  };

  // ---------- مرحله ۱: شماره موبایل ----------
  if (step === "phone") {
    const { register, handleSubmit, formState } = phoneForm;
    const { errors, isSubmitting } = formState;

    return (
      <form
        onSubmit={handleSubmit(onSendCode)}
        noValidate
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-base-700 text-base">
            شماره موبایل
          </Label>
          <Input
            id="phone"
            type="tel"
            dir="ltr" // اعداد چپ‌به‌راست
            inputMode="numeric"
            autoComplete="tel"
            placeholder="09123456789"
            className="border-base-300 text-right text-base placeholder:text-right md:text-base"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-danger-600 text-md">{errors.phone.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full text-base"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isSubmitting ? "در حال ارسال..." : "ارسال کد"}
        </Button>
      </form>
    );
  }

  // ---------- مرحله ۲: وارد کردن کد ----------
  const { register, handleSubmit, formState } = codeForm;
  const { errors, isSubmitting } = formState;

  return (
    <form onSubmit={handleSubmit(onVerify)} noValidate className="space-y-4">
      <p className="text-base-600 text-base">
        کد ۶ رقمی به شماره{" "}
        {/* شماره داخل متن فارسی؛ dir="ltr" تا ترتیب ارقام به‌هم نریزد */}
        <span dir="ltr" className="text-base-800 inline-block font-medium">
          {phone}
        </span>{" "}
        ارسال شد
      </p>

      <div className="space-y-2">
        <Label htmlFor="code" className="text-base-700 text-base">
          کد تایید
        </Label>
        <Input
          id="code"
          type="text"
          dir="ltr"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="------"
          className="border-base-300 text-center text-lg font-medium tracking-[0.5em] md:text-lg"
          aria-invalid={!!errors.code}
          {...register("code")}
        />
        {errors.code && (
          <p className="text-danger-600 text-md">{errors.code.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full text-base"
        disabled={isSubmitting}
      >
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        {isSubmitting ? "در حال بررسی..." : "تایید و ورود"}
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="text-base-600 hover:text-primary-600 hover:bg-primary-50 w-full text-base"
        onClick={handleChangePhone}
      >
        تغییر شماره موبایل
      </Button>
    </form>
  );
}