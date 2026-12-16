// src/lib/toast/messages.ts
export const TOAST_MESSAGES = {
  success: "Done successfully",
  error: "Something went wrong. Please try again.",
  networkError: "Could not connect to the server",
  unauthorized: "Session expired. Please sign in again.",
  unknown: "An unknown error occurred",
} as const;
