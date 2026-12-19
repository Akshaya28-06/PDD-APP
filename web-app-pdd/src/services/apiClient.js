/**
 * Centralized Resilient API Client
 * Features: Exponential backoff retries, connection timeouts, circuit-breaker offline fallback,
 * and zero-silent-failure structured response parsing.
 */
import appConfig from '../config/appConfig';
import { MEDICAL_TRANSLATION_DATA } from '../data/medicalTranslationData';

// Connection status cache
let isBackendAvailable = true;
let lastHealthCheckTime = 0;

/**
 * Health check to verify backend connectivity
 */
export async function checkBackendHealth() {
  const now = Date.now();
  if (now - lastHealthCheckTime < 10000) {
    return isBackendAvailable;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const response = await fetch(`${appConfig.apiBaseUrl.replace('/api', '')}/api/health`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    isBackendAvailable = response.ok;
    lastHealthCheckTime = now;
    return isBackendAvailable;
  } catch (err) {
    isBackendAvailable = false;
    lastHealthCheckTime = now;
    return false;
  }
}

/**
 * Core Request Dispatcher with Retries and Exponential Backoff
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body = null,
    headers = {},
    retries = appConfig.maxRetryAttempts,
    timeoutMs = appConfig.apiTimeoutMs,
    fallbackData = null
  } = options;

  const url = endpoint.startsWith('http') ? endpoint : `${appConfig.apiBaseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  let attempt = 0;
  let lastError = null;

  while (attempt <= retries) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const fetchOptions = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...headers
        },
        signal: controller.signal
      };

      if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
      }

      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutId);

      const contentType = response.headers.get('content-type');
      let data = {};
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { text };
      }

      if (!response.ok) {
        // Handle standard HTTP status codes
        const error = new Error(data.message || data.error || `HTTP ${response.status}: Request failed`);
        error.status = response.status;
        error.errorCode = data.errorCode || `HTTP_${response.status}`;
        error.data = data;

        // If rate limited or 5xx server error, retry with backoff
        if ((response.status >= 500 || response.status === 429) && attempt < retries) {
          attempt++;
          const delay = Math.min(1000 * Math.pow(2, attempt), 4000);
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
        throw error;
      }

      isBackendAvailable = true;
      return {
        success: true,
        data,
        status: response.status
      };
    } catch (err) {
      lastError = err;
      if (err.name === 'AbortError') {
        lastError = new Error(`Request timed out after ${timeoutMs}ms`);
        lastError.errorCode = 'TIMEOUT';
      }

      if (attempt < retries && method === 'GET') {
        attempt++;
        const delay = 1000 * Math.pow(2, attempt);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }
      break;
    }
  }

  // Graceful Circuit Breaker: Return fallbackData if provided instead of crashing UI
  if (fallbackData !== null) {
    console.warn(`[API Fallback] Backend unreachable at ${endpoint}. Using localized clinical fallback data.`);
    return {
      success: true,
      data: fallbackData,
      isFallback: true,
      error: lastError?.message
    };
  }

  return {
    success: false,
    message: lastError?.message || 'Unable to connect to healthcare backend.',
    errorCode: lastError?.errorCode || 'NETWORK_FAILURE',
    error: lastError
  };
}

export const apiClient = {
  get: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'DELETE' }),
  checkHealth: checkBackendHealth
};

export default apiClient;
