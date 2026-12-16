import z from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Enter your username"),
  password: z.string().min(1, "Enter your password"),
});

const digits = z.string().trim().transform((value) =>
  value.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 15)),
);

export const phoneSchema = z.object({
  phone: digits.pipe(z.string().regex(/^09\d{9}$/, "Enter a valid mobile number")),
});

export const codeSchema = z.object({
  code: digits.pipe(z.string().regex(/^\d{6}$/, "Enter the six-digit code")),
  display_name: z.string().trim().max(150, "Name must be 150 characters or fewer"),
});

export const currentUserSchema = z.object({
  id: z.uuid(),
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