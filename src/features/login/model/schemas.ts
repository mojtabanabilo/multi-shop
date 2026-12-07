import z from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(3, "نام کاربری باید حداقل ۳ کاراکتر باشد."),
  password: z.string().min(6, "حداقل تعداد کاراکترهای رمز عبور ۶ است."),
});

export const phoneSchema = z.object({
  phone: z
    .string()
    .regex(/^09\d{9}$/, "شماره موبایل معتبر وارد کنید (مثلاً 09123456789)"),
});

export const codeSchema = z.object({
  code: z.string().length(6, "کد تایید باید ۶ رقم باشد"),
});

export type PhoneValues = z.infer<typeof phoneSchema>;
export type CodeValues = z.infer<typeof codeSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
