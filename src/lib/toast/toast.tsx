// src/lib/toast/toast.tsx
import { toast, ToastContainer, type ToastOptions } from "react-toastify";
import { isAxiosError } from "axios";
import { TOAST_MESSAGES } from "./messages";
import "react-toastify/dist/ReactToastify.css";

/** کانفیگ سراسری، یک‌بار در main.tsx رندر می‌شود */
export function AppToastContainer() {
  return (
    <ToastContainer
      position="top-center"
      rtl
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      pauseOnHover
      draggable
      limit={3}
      theme="colored"
      toastClassName="!font-sans"
    />
  );
}

const baseOptions: ToastOptions = {
  rtl: true,
};

/** استخراج پیام از خطا (Axios / Error / string) */
export function getErrorMessage(error: unknown, fallback?: string): string {
  if (isAxiosError(error)) {
    if (!error.response) return TOAST_MESSAGES.networkError;
    const data = error.response.data as
      | { message?: string; error?: string }
      | undefined;
    return data?.message ?? data?.error ?? fallback ?? TOAST_MESSAGES.error;
  }
  if (error instanceof Error)
    return error.message || fallback || TOAST_MESSAGES.unknown;
  if (typeof error === "string") return error;
  return fallback ?? TOAST_MESSAGES.unknown;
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
