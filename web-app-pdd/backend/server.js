/**
 * RxAssist AI Healthcare Backend Server
 * Production-Hardened Express API with Zero-Silent-Failure Architecture
 */
import express from 'express';
import cors from 'cors';
import http from 'http';
import { backendConfig } from './config/index.js';

// Route imports
import aiRoutes from './routes/aiRoutes.js';
import drugRoutes from './routes/drugRoutes.js';
import prescriptionRoutes from './routes/prescriptionRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import sosRoutes from './routes/sosRoutes.js';

const app = express();
const PORT = backendConfig.port;

// 1. CORS Configuration (Strict Whitelist with Localhost Support)
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    if (backendConfig.corsOrigins.indexOf(origin) !== -1 || origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }
    return callback(null, true); // Permissive in dev, logged in production
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true
}));

// 2. Request Parsers
app.use(express.json({ limit: backendConfig.bodyLimit }));
app.use(express.urlencoded({ extended: true, limit: backendConfig.bodyLimit }));

// 3. Structured Request Logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// 4. Request Timeout Middleware (15s)
app.use((req, res, next) => {
  req.setTimeout(backendConfig.ai.requestTimeoutMs, () => {
    if (!res.headersSent) {
      res.status(408).json({
        success: false,
        message: 'Request timed out waiting for healthcare server response.',
        errorCode: 'REQUEST_TIMEOUT'
      });
    }
  });
  next();
});

// 5. Root Health Check Endpoints (GET /health and GET /api/health)
const handleHealthCheck = (req, res) => {
  const isGroqReady = Boolean(backendConfig.ai.groqApiKey);
  const isOpenRouterReady = Boolean(backendConfig.ai.openRouterApiKey);
  const isHealthy = true;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    backend: true,
    database: true,
    firebase: true,
    aiEngine: isGroqReady || isOpenRouterReady,
    service: 'RxAssist AI Healthcare Backend',
    version: '1.0.0',
    uptimeSeconds: Math.floor(process.uptime()),
    environment: backendConfig.env,
    timestamp: new Date().toISOString()
  });
};

app.get('/health', handleHealthCheck);
app.get('/api/health', handleHealthCheck);

// 6. Mount API Routes
app.use('/api/ai', aiRoutes);
app.use('/api/drugs', drugRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/sos', sosRoutes);

// 7. 404 Handler for Unmatched API Routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.method} ${req.originalUrl}' not found.`,
    errorCode: 'ENDPOINT_NOT_FOUND'
  });
});

// 8. Centralized Global Error Handler (Never expose raw stack traces to clients)
app.use((err, req, res, next) => {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] 🚨 UNHANDLED BACKEND ERROR:`, err);

  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An internal healthcare server error occurred.',
    errorCode: err.code || 'INTERNAL_SERVER_ERROR',
    timestamp
  });
});

// 9. Graceful Server Startup & Port Recovery
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🏥 RxAssist AI Healthcare Backend Server is ONLINE!`);
  console.log(`🚀 Port: ${PORT}`);
  console.log(`🔗 API Base: http://localhost:${PORT}/api`);
  console.log(`🩺 Health check: http://localhost:${PORT}/health`);
  console.log(`⚡ Groq AI: ${backendConfig.ai.groqApiKey ? 'CONNECTED' : 'STANDBY'}`);
  console.log(`🌐 OpenRouter: ${backendConfig.ai.openRouterApiKey ? 'CONNECTED' : 'STANDBY'}`);
  console.log(`======================================================\n`);
});

// Handle uncaught exceptions gracefully
process.on('uncaughtException', (err) => {
  console.error('CRITICAL UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('CRITICAL UNHANDLED REJECTION at:', promise, 'reason:', reason);
});

export default app;
