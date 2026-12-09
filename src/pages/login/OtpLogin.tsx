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
  useOtp,
  type CodeValues,
  type PhoneValues,
} from "@/features/login";
import { appToast } from "@/lib/toast/toast";

type Step = "phone" | "code";

export default function OtpLogin() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const { mutate, isPending } = useOtp();

  const phoneForm = useForm<PhoneValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const codeForm = useForm<CodeValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });

  const onSendCode = (values: PhoneValues) => {
    mutate(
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

  const onVerify = async (values: CodeValues) => {
    console.log("verify", { phone, code: values.code });
  };

  const handleChangePhone = () => {
    codeForm.reset();
    setStep("phone");
  };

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

        <Button type="submit" className="w-full text-base" disabled={isPending}>
          {isPending && <Loader2 className="size-4 animate-spin" />}
          {isPending ? "در حال ارسال..." : "ارسال کد"}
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
        disabled={isPending}
      >
        تغییر شماره موبایل
      </Button>
    </form>
  );
}
