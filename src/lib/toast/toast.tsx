import i18n from "@/lib/i18n";
// src/lib/toast/toast.tsx
import { toast, type ToastOptions } from "react-toastify";
import { TOAST_MESSAGES } from "./messages";


const baseOptions: ToastOptions = {
  get rtl() { return i18n.dir() === "rtl"; },
};

/** استخراج پیام از خطا (Axios / Error / string) */
export function getErrorMessage(error: unknown, fallback?: string): string {
  if (error && typeof error === "object" && "status" in error) {
    if (error.status === null) return TOAST_MESSAGES.networkError;
    if (error.status === 403) return "You do not have access to this section";
    if (error.status === 401) return "Invalid credentials or session";
    if (error.status === 400) return "Check the submitted information";
  }
  return fallback ?? TOAST_MESSAGES.error;
}

export const appToast = {
  success: (message: string = TOAST_MESSAGES.success, options?: ToastOptions) =>
    toast.success(i18n.t(message), { ...baseOptions, ...options }),

  error: (message: string = TOAST_MESSAGES.error, options?: ToastOptions) =>
    toast.error(i18n.t(message), { ...baseOptions, ...options }),

  info: (message: string, options?: ToastOptions) =>
    toast.info(i18n.t(message), { ...baseOptions, ...options }),

  warning: (message: string, options?: ToastOptions) =>
    toast.warning(i18n.t(message), { ...baseOptions, ...options }),

  /** مستقیم از یک catch: appToast.fromError(err) */
  fromError: (error: unknown, fallback?: string, options?: ToastOptions) =>
    toast.error(i18n.t(getErrorMessage(error, fallback)), {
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
        pending: i18n.t(messages?.pending ?? "Working…"),
        success: i18n.t(messages?.success ?? TOAST_MESSAGES.success),
        error: {
          render: ({ data }) => i18n.t(getErrorMessage(data, messages?.error)),
        },
      },
      baseOptions,
    ),

  dismiss: toast.dismiss,
};
