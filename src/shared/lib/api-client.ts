import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { clearAllAppCache } from './query-client';

const API_BASE_URL = '/api/v1';

export class ApiError extends Error {
  public statusCode: number;
  public details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

let inMemoryToken: string | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setInMemoryAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function setOnUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  timeout: 15000,
});

// Request Interceptor: Attach in-memory JWT Bearer Token when available
axiosInstance.interceptors.request.use(
  (config) => {
    if (inMemoryToken && config.headers) {
      config.headers.Authorization = `Bearer ${inMemoryToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Standardize API responses & errors
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: unknown; message?: unknown; details?: unknown }>) => {
    if (error.response) {
      const { status, data } = error.response;
      const rawMessage = data?.error || data?.message;
      const message =
        typeof rawMessage === 'string'
          ? rawMessage
          : rawMessage && typeof rawMessage === 'object' && 'message' in rawMessage &&
              typeof rawMessage.message === 'string'
            ? rawMessage.message
            : `Error del servidor (${status})`;

      // If token expired or unauthorized on protected route, clean in-memory token & cache
      const url = error.config?.url || '';
      if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/me')) {
        inMemoryToken = null;
        clearAllAppCache();
        onUnauthorizedHandler?.();
      }

      return Promise.reject(new ApiError(message, status, data?.details));
    }

    if (error.request) {
      return Promise.reject(
        new ApiError('No se pudo establecer conexión con el servidor. Verifique su red.', 0)
      );
    }

    return Promise.reject(new ApiError(error.message, 500));
  }
);

// Seamless wrapper for typed requests compatible with existing features
export async function apiClient<T>(
  endpoint: string,
  options: {
    method?: string;
    data?: unknown;
    params?: Record<string, any>;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  const config: AxiosRequestConfig = {
    url: cleanEndpoint,
    method: options.method || (options.data ? 'POST' : 'GET'),
    data: options.data,
    params: options.params,
    headers: options.headers,
  };

  const response = await axiosInstance.request<T>(config);
  return response.data;
}
