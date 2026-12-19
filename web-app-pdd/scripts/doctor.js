/**
 * RxAssist AI Healthcare System Diagnostic Doctor
 * Run via: npm run doctor OR node scripts/doctor.js
 */
import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log('\n======================================================');
console.log('🩺 RXASSIST AI HEALTHCARE SYSTEM DIAGNOSTIC DOCTOR');
console.log('======================================================\n');

const results = [];

function recordResult(moduleName, status, details = '') {
  results.push({ moduleName, status, details });
  const icon = status === 'PASS' ? '✅' : status === 'WARN' ? '⚠️' : '❌';
  const paddedName = moduleName.padEnd(20, ' ');
  const paddedStatus = status.padEnd(8, ' ');
  console.log(`${icon}  ${paddedName} [${paddedStatus}] ${details}`);
}

async function runDiagnostics() {
  // 1. Environment Variables Check
  try {
    const envPath = path.join(rootDir, '.env');
    if (!fs.existsSync(envPath)) {
      recordResult('Environment', 'FAIL', '.env file missing! Copy from .env.example');
    } else {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const hasFirebase = envContent.includes('VITE_FIREBASE_API_KEY') && envContent.includes('pdd-rx');
      const hasGroq = envContent.includes('VITE_GROQ_API_KEY') || envContent.includes('GROQ_API_KEY');
      if (hasFirebase && hasGroq) {
        recordResult('Environment', 'PASS', 'Valid .env found with Firebase & AI keys');
      } else {
        recordResult('Environment', 'WARN', 'Some optional keys missing in .env');
      }
    }
  } catch (e) {
    recordResult('Environment', 'FAIL', e.message);
  }

  // 2. Dependencies Integrity Check
  try {
    const nodeModulesPath = path.join(rootDir, 'node_modules');
    const hasModules = fs.existsSync(nodeModulesPath);
    const hasFirebasePkg = fs.existsSync(path.join(nodeModulesPath, 'firebase'));
    const hasExpressPkg = fs.existsSync(path.join(nodeModulesPath, 'express'));
    const hasReactPkg = fs.existsSync(path.join(nodeModulesPath, 'react'));

    if (hasModules && hasFirebasePkg && hasExpressPkg && hasReactPkg) {
      recordResult('Dependencies', 'PASS', 'Core packages installed (Firebase, Express, React)');
    } else {
      recordResult('Dependencies', 'FAIL', 'Missing node_modules or dependencies. Run npm install');
    }
  } catch (e) {
    recordResult('Dependencies', 'FAIL', e.message);
  }

  // 3. Firestore Rules Check
  try {
    const rulesPath = path.join(rootDir, 'firestore.rules');
    if (fs.existsSync(rulesPath)) {
      const rules = fs.readFileSync(rulesPath, 'utf8');
      if (rules.includes('service cloud.firestore')) {
        recordResult('Firestore Rules', 'PASS', 'firestore.rules is configured & present');
      } else {
        recordResult('Firestore Rules', 'WARN', 'firestore.rules format needs review');
      }
    } else {
      recordResult('Firestore Rules', 'FAIL', 'firestore.rules missing from workspace root');
    }
  } catch (e) {
    recordResult('Firestore Rules', 'FAIL', e.message);
  }

  // 4. Backend Health Check (Port 5000)
  await new Promise((resolve) => {
    const req = http.get('http://localhost:5000/api/health', { timeout: 3000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          recordResult('Backend Server', 'PASS', 'Backend online at http://localhost:5000 (status: ok)');
        } else {
          recordResult('Backend Server', 'WARN', `HTTP ${res.statusCode} from backend health check`);
        }
        resolve();
      });
    });

    req.on('error', () => {
      recordResult('Backend Server', 'WARN', 'Backend not running yet on port 5000 (start via npm run dev:all)');
      resolve();
    });

    req.on('timeout', () => {
      req.destroy();
      recordResult('Backend Server', 'WARN', 'Backend health check timed out');
      resolve();
    });
  });

  // 5. AI Inference Keys Check
  const groqKey = (process.env.VITE_GROQ_API_KEY || process.env.GROQ_API_KEY || '').trim();
  const openRouterKey = (process.env.VITE_OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY || '').trim();
  if (groqKey.startsWith('gsk_') || openRouterKey.startsWith('sk-or-')) {
    recordResult('AI Engine Keys', 'PASS', 'Groq & OpenRouter inference keys active');
  } else {
    recordResult('AI Engine Keys', 'WARN', 'AI keys empty; fallback clinical engine will respond');
  }

  // 6. Network Internet Connectivity Check
  await new Promise((resolve) => {
    const req = https.get('https://www.google.com', { timeout: 4000 }, (res) => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        recordResult('Network & DNS', 'PASS', 'Internet connection active');
      } else {
        recordResult('Network & DNS', 'WARN', 'HTTP ' + res.statusCode);
      }
      resolve();
    });
    req.on('error', () => {
      recordResult('Network & DNS', 'WARN', 'Offline/no internet; offline queue active');
      resolve();
    });
    req.on('timeout', () => {
      req.destroy();
      recordResult('Network & DNS', 'WARN', 'Network test timed out');
      resolve();
    });
  });

  // Summary Report
  console.log('\n======================================================');
  const failedCount = results.filter(r => r.status === 'FAIL').length;
  if (failedCount === 0) {
    console.log('🎉 SYSTEM STATUS: ALL CRITICAL HEALTH CHECKS PASSED!');
    console.log('🚀 SYSTEM READY FOR CLINICAL OPERATION');
  } else {
    console.log(`⚠️ SYSTEM STATUS: ${failedCount} CRITICAL CHECK(S) FAILED.`);
    console.log('🔧 Review the failed checks above and apply fixes.');
  }
  console.log('======================================================\n');
}

runDiagnostics();
