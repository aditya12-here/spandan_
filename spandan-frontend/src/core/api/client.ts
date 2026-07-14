import axios, { type AxiosInstance } from 'axios';
import { installRequestInterceptor } from './interceptors/request';
import { installResponseInterceptor } from './interceptors/response';

/**
 * Single API client instance — the only Axios instance in the codebase.
 *
 * Decision D-1: every feature imports `apiClient` directly. Per-domain
 * Axios instances are forbidden — they cause drift in auth, errors,
 * and baseURL.
 *
 * Interceptors are installed by separate modules to keep this file
 * focused on the instance configuration.
 */

export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? '/api',
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

installRequestInterceptor(apiClient);
installResponseInterceptor(apiClient);