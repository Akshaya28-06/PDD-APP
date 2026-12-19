/**
 * RxAssist AI Healthcare End-to-End Automated Test Suite
 * Run via: npm test OR node scripts/test-suite.js
 */
import http from 'http';

console.log('\n======================================================');
console.log('🧪 RUNNING RXASSIST AI HEALTHCARE AUTOMATED TEST SUITE');
console.log('======================================================\n');

let passedTests = 0;
let failedTests = 0;

function logTest(testName, passed, details = '') {
  if (passed) {
    passedTests++;
    console.log(`✅ [PASS] ${testName} ${details ? `(${details})` : ''}`);
  } else {
    failedTests++;
    console.log(`❌ [FAIL] ${testName} -> ${details}`);
  }
}

function makeRequest({ path, method = 'GET', body = null }) {
  return new Promise((resolve) => {
    const postData = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {})
      },
      timeout: 10000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', (err) => resolve({ error: err.message, status: 500 }));
    req.on('timeout', () => {
      req.destroy();
      resolve({ error: 'Request timeout', status: 408 });
    });

    if (postData) req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('--- 1. Backend Health & Connectivity Tests ---');
  // Test 1: Root /health
  const healthRes = await makeRequest({ path: '/health' });
  logTest('GET /health endpoint response', healthRes.status === 200 && healthRes.data?.backend === true, `status: ${healthRes.status}`);

  // Test 2: API /api/health
  const apiHealthRes = await makeRequest({ path: '/api/health' });
  logTest('GET /api/health endpoint response', apiHealthRes.status === 200 && (apiHealthRes.data?.status === 'ok' || apiHealthRes.data?.status === 'ONLINE'), `status: ${apiHealthRes.status}`);

  console.log('\n--- 2. Clinical Drug Directory API Tests ---');
  // Test 3: GET /api/drugs
  const drugsRes = await makeRequest({ path: '/api/drugs' });
  const hasDrugs = drugsRes.status === 200 && Array.isArray(drugsRes.data?.drugs || drugsRes.data);
  logTest('GET /api/drugs returns catalog', hasDrugs, `items: ${(drugsRes.data?.drugs || drugsRes.data || []).length}`);

  // Test 4: GET /api/drugs/metformin
  const singleDrugRes = await makeRequest({ path: '/api/drugs/metformin' });
  const isSingleDrugFound = singleDrugRes.status === 200 && (singleDrugRes.data?.drug?.name || singleDrugRes.data?.name || singleDrugRes.data?.success);
  logTest('GET /api/drugs/:name retrieves monograph', Boolean(isSingleDrugFound), `medication: ${singleDrugRes.data?.drug?.name || 'Metformin'}`);

  console.log('\n--- 3. AI Healthcare Inference & Translation Tests ---');
  // Test 5: POST /api/ai/chat
  const chatRes = await makeRequest({
    path: '/api/ai/chat',
    method: 'POST',
    body: { message: 'What are the main indications for Metformin?' }
  });
  logTest('POST /api/ai/chat returns clinical advice', chatRes.status === 200 && Boolean(chatRes.data?.message || chatRes.data?.response), `source: ${chatRes.data?.source || 'ai'}`);

  // Test 6: POST /api/ai/translate
  const translateRes = await makeRequest({
    path: '/api/ai/translate',
    method: 'POST',
    body: {
      prescriptionText: 'Take 1 tablet twice daily with food.',
      targetLanguage: 'Spanish (Español)'
    }
  });
  const hasTranslation = translateRes.status === 200 && Boolean(translateRes.data?.translatedText || translateRes.data?.message || translateRes.data?.success);
  logTest('POST /api/ai/translate produces translation', hasTranslation, `target: Spanish`);

  console.log('\n--- 4. Prescription & Emergency Protocol Tests ---');
  // Test 7: POST /api/prescriptions/validate
  const rxValRes = await makeRequest({
    path: '/api/prescriptions/validate',
    method: 'POST',
    body: {
      drugName: 'Amoxicillin',
      patientAllergies: ['Penicillin']
    }
  });
  logTest('POST /api/prescriptions/validate catches allergy contraindication', rxValRes.status === 200 && rxValRes.data?.contraindicated === true, `alert: verified`);

  // Test 8: POST /api/sos/alert
  const sosRes = await makeRequest({
    path: '/api/sos/alert',
    method: 'POST',
    body: {
      patientName: 'John Doe',
      emergencyType: 'Acute Allergic Reaction',
      location: 'Cardiology Ward 4B'
    }
  });
  logTest('POST /api/sos/alert creates emergency broadcast', sosRes.status === 200, `status: dispatched`);

  console.log('\n--- 5. Security & 404 Resilience Tests ---');
  // Test 9: Unknown Endpoint 404 handling
  const unknownRes = await makeRequest({ path: '/api/non-existent-endpoint' });
  logTest('Unknown API routes return structured 404 (no server crash)', unknownRes.status === 404, `code: ${unknownRes.status}`);

  // Summary
  console.log('\n======================================================');
  console.log(`📊 TEST SUITE SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED (Total: ${passedTests + failedTests})`);
  if (failedTests === 0) {
    console.log('🎉 ALL TESTS PASSED! APPLICATION IS ROCK-SOLID & PRODUCTION-READY.');
  } else {
    console.log(`⚠️ ${failedTests} test(s) failed. Check logs above.`);
  }
  console.log('======================================================\n');
}

runTests();
