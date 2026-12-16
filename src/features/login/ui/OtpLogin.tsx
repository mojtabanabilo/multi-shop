import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { codeSchema, phoneSchema, type CodeValues, type PhoneValues } from "../model/schemas";
import { useRequestOtp, useVerifyOtp } from "../api/hooks";
import { useCompleteLogin } from "../api/useCompleteLogin";
import { appToast } from "@/lib/toast/toast";

type Step = "phone" | "code";

export default function OtpLogin() {
  const { t } = useTranslation();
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
          appToast.success("Verification code sent");
        },
      },
    );
  };

  const onVerify = (values: CodeValues) => {
    verifyOtp(
      {
        phone_number: phone,
        code: values.code,
        display_name: values.display_name || undefined,
      },
      {
        onSuccess: async (data) => {
          const ok = await completeLogin(data.access, data.refresh);
          if (ok) codeForm.reset();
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
            {t("Mobile number")}</Label>
          <Input
            id="phone"
            type="tel"
            dir="ltr"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="09123456789"
            className="border-base-300 text-start text-base md:text-base"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-danger-600 text-md">{t(errors.phone.message ?? "Invalid value")}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full text-base"
          disabled={isRequesting}
        >
          {isRequesting && <Loader2 className="size-4 animate-spin" />}
          {isRequesting ? t("Sending…") : t("Send code")}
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
        {t("We sent a six-digit code to {{phone}}.", { phone: "\u2066" + phone + "\u2069" })}
      </p>

      <div className="space-y-2">
        <Label htmlFor="display_name" className="text-base-700 text-base">
          {t("Name (optional)")}</Label>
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
            {t(errors.display_name.message ?? "Invalid value")}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="code" className="text-base-700 text-base">
          {t("Verification code")}</Label>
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
          <p className="text-danger-600 text-md">{t(errors.code.message ?? "Invalid value")}</p>
        )}
      </div>

      <Button type="submit" className="w-full text-base" disabled={isBusy}>
        {isBusy && <Loader2 className="size-4 animate-spin" />}
        {isBusy ? t("Verifying…") : t("Verify and sign in")}
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="text-base-600 hover:text-primary-600 hover:bg-primary-50 w-full text-base"
        onClick={handleChangePhone}
        disabled={isBusy}
      >
        {t("Change mobile number")}</Button>
    </form>
  );
}
