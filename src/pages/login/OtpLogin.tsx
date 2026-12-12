import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  codeSchema,
  phoneSchema,
  useCompleteLogin,
  useRequestOtp,
  useVerifyOtp,
  type CodeValues,
  type PhoneValues,
} from "@/features/login";
import { appToast } from "@/lib/toast/toast";

type Step = "phone" | "code";

export default function OtpLogin() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");

  const { mutate: requestOtp, isPending: isRequesting } = useRequestOtp();
  const { mutate: verifyOtp, isPending: isVerifying } = useVerifyOtp();
  const { completeLogin, isCompleting } = useCompleteLogin();

  const isBusy = isVerifying || isCompleting;

  const phoneForm = useForm<PhoneValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const codeForm = useForm<CodeValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "", display_name: "" },
  });

  const onSendCode = (values: PhoneValues) => {
    requestOtp(
      { phone_number: values.phone },
      {
        onSuccess: () => {
          setPhone(values.phone);
          setStep("code");
          appToast.success("کد تایید ارسال شد");
        },
        onError: (error) => {
          console.error(error);
        },
      },
    );
  };

  const onVerify = (values: CodeValues) => {
    verifyOtp(
      {
        phone_number: phone,
        code: Number(values.code),
        display_name: values.display_name,
      },
      {
        onSuccess: async (data) => {
          const ok = await completeLogin(data.access, data.refresh);
          if (ok) codeForm.reset();
        },
        onError: (error) => {
          console.error(error);
        },
      },
    );
  };

  const handleChangePhone = () => {
    codeForm.reset();
    setStep("phone");
  };

  // ---------- مرحله ۱: شماره موبایل ----------
  if (step === "phone") {
    const { register, handleSubmit, formState } = phoneForm;
    const { errors } = formState;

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
            dir="ltr"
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
          disabled={isRequesting}
        >
          {isRequesting && <Loader2 className="size-4 animate-spin" />}
          {isRequesting ? "در حال ارسال..." : "ارسال کد"}
        </Button>
      </form>
    );
  }

  // ---------- مرحله ۲: وارد کردن کد ----------
  const { register, handleSubmit, formState } = codeForm;
  const { errors } = formState;

  return (
    <form onSubmit={handleSubmit(onVerify)} noValidate className="space-y-4">
      <p className="text-base-600 text-base">
        کد ۶ رقمی به شماره{" "}
        <span dir="ltr" className="text-base-800 inline-block font-medium">
          {phone}
        </span>{" "}
        ارسال شد
      </p>

      <div className="space-y-2">
        <Label htmlFor="display_name" className="text-base-700 text-base">
          نام
        </Label>
        <Input
          id="display_name"
          type="text"
          autoComplete="name"
          className="border-base-300 text-base md:text-base"
          aria-invalid={!!errors.display_name}
          {...register("display_name")}
        />
        {errors.display_name && (
          <p className="text-danger-600 text-md">
            {errors.display_name.message}
          </p>
        )}
      </div>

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

      <Button type="submit" className="w-full text-base" disabled={isBusy}>
        {isBusy && <Loader2 className="size-4 animate-spin" />}
        {isBusy ? "در حال بررسی..." : "تایید و ورود"}
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="text-base-600 hover:text-primary-600 hover:bg-primary-50 w-full text-base"
        onClick={handleChangePhone}
        disabled={isBusy}
      >
        تغییر شماره موبایل
      </Button>
    </form>
  );
}
