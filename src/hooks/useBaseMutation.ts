// src/lib/react-query/use-base-mutation.ts
import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from '@tanstack/react-query'
import type { ApiError } from '@/lib/api/types'

// TError پیش‌فرض را ApiError گذاشتم چون interceptor ما همیشه همین شکل را reject می‌کند
export const useBaseMutation = <
  TData = unknown,
  TVariables = void,
  TError = ApiError,
  TContext = unknown,
>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<
    UseMutationOptions<TData, TError, TVariables, TContext>,
    'mutationFn'
  >,
): UseMutationResult<TData, TError, TVariables, TContext> => {
  return useMutation<TData, TError, TVariables, TContext>({
    ...options,
    mutationFn,

    // TODO: منطق مشترک قبل از callback کاربر (toast، لاگ، ...)
    onSuccess: (data, variables, onMutateResult, context) => {
      options?.onSuccess?.(data, variables, onMutateResult, context)
    },

    // TODO: مثلاً نمایش toast خطا
    onError: (error, variables, onMutateResult, context) => {
      options?.onError?.(error, variables, onMutateResult, context)
    },
  })
}