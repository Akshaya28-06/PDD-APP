/**
 * Centralized Backend Server Configuration
 * Loads environment variables, sets ports, CORS whitelist, and service thresholds.
 */
import dotenv from 'dotenv';
dotenv.config();

const getEnv = (key, fallback = '') => {
  const val = process.env[key] || fallback;
  return typeof val === 'string' ? val.trim() : val;
};

export const backendConfig = {
  env: getEnv('NODE_ENV', 'development'),
  port: parseInt(getEnv('PORT', '5000'), 10),
  
  // CORS Allowed Origins
  corsOrigins: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://localhost:3000',
    'https://pdd-rx.web.app',
    'https://pdd-rx.firebaseapp.com'
  ],

  // AI Inference Credentials
  ai: {
    groqApiKey: getEnv('GROQ_API_KEY') || getEnv('VITE_GROQ_API_KEY'),
    openRouterApiKey: getEnv('OPENROUTER_API_KEY') || getEnv('VITE_OPENROUTER_API_KEY'),
    groqModel: 'openai/gpt-oss-20b',
    openRouterModel: 'meta-llama/llama-3.2-3b-instruct:free',
    requestTimeoutMs: 15000,
    maxRetries: 2
  },

  // Limits
  bodyLimit: '20mb',
  rateLimitWindowMs: 15 * 60 * 1000, // 15 mins
  rateLimitMax: 300
};

export default backendConfig;
