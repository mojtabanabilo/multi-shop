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
  code: z.string().regex(/^\d{6}$/, "کد باید ۶ رقم باشد"),
  display_name: z.string().trim().min(2, "نام را وارد کنید"),
});

export const currentUserSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  platform_role: z.string(),
  phone_number: z.string(),
  phone_verified: z.boolean(),
});

export type PhoneValues = z.infer<typeof phoneSchema>;
export type CodeValues = z.infer<typeof codeSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type TCurrentUser = z.infer<typeof currentUserSchema>;
