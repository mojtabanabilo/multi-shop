// src/lib/toast/toast.tsx
import { toast, type ToastOptions } from "react-toastify";
import { TOAST_MESSAGES } from "./messages";


const baseOptions: ToastOptions = {
  rtl: true,
};

/** استخراج پیام از خطا (Axios / Error / string) */
export function getErrorMessage(error: unknown, fallback?: string): string {
  if (error && typeof error === "object" && "status" in error) {
    if (error.status === null) return TOAST_MESSAGES.networkError;
    if (error.status === 403) return "به این بخش دسترسی ندارید";
    if (error.status === 401) return "اطلاعات ورود یا نشست معتبر نیست";
    if (error.status === 400) return "اطلاعات ارسالی را بررسی کنید";
  }
  return fallback ?? TOAST_MESSAGES.error;
}

export const appToast = {
  success: (message: string = TOAST_MESSAGES.success, options?: ToastOptions) =>
    toast.success(message, { ...baseOptions, ...options }),

  error: (message: string = TOAST_MESSAGES.error, options?: ToastOptions) =>
    toast.error(message, { ...baseOptions, ...options }),

  info: (message: string, options?: ToastOptions) =>
    toast.info(message, { ...baseOptions, ...options }),

  warning: (message: string, options?: ToastOptions) =>
    toast.warning(message, { ...baseOptions, ...options }),

  /** مستقیم از یک catch: appToast.fromError(err) */
  fromError: (error: unknown, fallback?: string, options?: ToastOptions) =>
    toast.error(getErrorMessage(error, fallback), {
      ...baseOptions,
      ...options,
    }),

  /** برای درخواست‌های async: loading → success/error */
  promise: <T,>(
    promise: Promise<T>,
    messages?: { pending?: string; success?: string; error?: string },
  ) =>
    toast.promise(
      promise,
      {
        pending: messages?.pending ?? "در حال انجام...",
        success: messages?.success ?? TOAST_MESSAGES.success,
        error: {
          render: ({ data }) => getErrorMessage(data, messages?.error),
        },
      },
      baseOptions,
    ),

  dismiss: toast.dismiss,
};
