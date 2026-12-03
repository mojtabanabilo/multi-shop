import z from "zod";

export const loginSchema = z.object({
  username: z.email('ایمیل معتبر وارد کنید.'),
  password: z.string().min(6, 'حداقل تعداد کاراکتر های رمز عبور 6 است.'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
