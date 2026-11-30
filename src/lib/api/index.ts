import axios, { type AxiosInstance } from "axios";
import { BASE_URL } from "./constants";
import { setupInterceptors } from "./interceptors";
import type { ApiRequestConfig } from "./types";

export const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

export const baseApi = async <T>(
  url: string,
  config?: ApiRequestConfig,
): Promise<T> => {
  const { data } = await axiosInstance.request<T>({ url, ...config });
  return data;
};

setupInterceptors(axiosInstance);
