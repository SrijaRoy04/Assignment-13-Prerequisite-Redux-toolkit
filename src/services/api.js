import axios from 'axios';

/**
 * Simulated network delay helper for realistic async thunks.
 */
export const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Centralized Axios client configured with base URL and interceptors.
 * When no live backend is attached, service modules execute through
 * the local mock adapter so Axios request/response pipelines still work.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://mock-api.attendiq.local/v1',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: Date.now() };
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

/**
 * Executes a mock API request through Axios using a custom adapter.
 * Keeps API logic decoupled from Redux slices while honoring Axios semantics.
 */
export async function mockAxiosRequest({ method = 'GET', url, data, handler, delayMs = 240 }) {
  const response = await apiClient.request({
    method,
    url,
    data,
    adapter: async (config) => {
      await delay(delayMs);
      const result = await handler(config);
      return {
        data: result,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        request: {},
      };
    },
  });
  return response.data;
}
