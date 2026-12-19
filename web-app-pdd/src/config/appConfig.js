/**
 * Centralized Application Configuration (Frontend)
 * Validates required environment variables and provides unified app settings.
 */

// Helper to safely get and trim env vars
const getEnv = (key, fallback = '') => {
  const val = import.meta.env[key] || fallback;
  return typeof val === 'string' ? val.trim() : val;
};

// Validate critical Firebase configs
const validateConfig = () => {
  const required = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_APP_ID'
  ];
  const missing = required.filter(k => !import.meta.env[k]);
  if (missing.length > 0) {
    console.error(`🚨 [Config Error] Missing required environment variables: ${missing.join(', ')}`);
  }
};

validateConfig();

export const appConfig = {
  env: import.meta.env.MODE || 'development',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,

  // API Backend Base URL
  apiBaseUrl: getEnv('VITE_API_BASE_URL', '/api'),
  apiTimeoutMs: 12000,
  maxRetryAttempts: 3,

  // Firebase Configuration
  firebase: {
    apiKey: getEnv('VITE_FIREBASE_API_KEY', 'AIzaSyB1Es22F87F_khizuutdgHhZ7_BX1vPuKc'),
    authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN', 'pdd-rx.firebaseapp.com'),
    projectId: getEnv('VITE_FIREBASE_PROJECT_ID', 'pdd-rx'),
    storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET', 'pdd-rx.firebasestorage.app'),
    messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID', '831778488595'),
    appId: getEnv('VITE_FIREBASE_APP_ID', '1:831778488595:web:d83178c682700e2c6c5ae6'),
    measurementId: getEnv('VITE_FIREBASE_MEASUREMENT_ID', 'G-FN6ERBLS0J')
  },

  // AI Service Keys
  ai: {
    groqApiKey: getEnv('VITE_GROQ_API_KEY'),
    openRouterApiKey: getEnv('VITE_OPENROUTER_API_KEY'),
    defaultGroqModel: 'openai/gpt-oss-20b',
    defaultOpenRouterModel: 'meta-llama/llama-3.2-3b-instruct:free'
  },

  // HIPAA & Application Defaults
  app: {
    name: 'AI RxTranslate',
    subtitle: 'Clinical Healthcare & Prescription Translation Portal',
    version: '1.0.0',
    hipaaSecure: true,
    offlineSyncKey: 'rxtranslate_offline_sync_queue'
  }
};

export default appConfig;
