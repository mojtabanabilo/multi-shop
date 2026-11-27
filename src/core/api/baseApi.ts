// src/core/api/baseApi.ts
import axios, { type AxiosInstance } from 'axios'
import { BASE_URL } from './constants'
import { setupInterceptors } from './interceptors'

export const baseApi: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

setupInterceptors(baseApi)