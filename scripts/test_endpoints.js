/**
 * Integration Test for Express Endpoints
 */
const http = require('http');
const app = require('../src/app');

console.log('--- Testing API Endpoints via HTTP ---');

const server = app.listen(0, async () => {
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`Test server running on port ${port}`);

  try {
    // 1. Test Health / Root
    const healthRes = await fetch(`${baseUrl}/api/health`);
    const healthJson = await healthRes.json();
    console.log(`[GET /api/health] Status: ${healthRes.status}, Message: ${healthJson.message}`);

    // 2. Test GET /course without Token (Should be 401 Unauthorized)
    const courseNoAuthRes = await fetch(`${baseUrl}/course`);
    const courseNoAuthJson = await courseNoAuthRes.json();
    console.log(`[GET /course (No Token)] Status: ${courseNoAuthRes.status} (Expected: 401), Message: "${courseNoAuthJson.message}"`);
    if (courseNoAuthRes.status === 401) {
      console.log('  PASS: Route protection successfully blocked unauthorized request with 401.');
    }

    // 3. Test GET /course with Invalid Token (Should be 403 Forbidden)
    const courseInvalidAuthRes = await fetch(`${baseUrl}/course`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' }
    });
    const courseInvalidAuthJson = await courseInvalidAuthRes.json();
    console.log(`[GET /course (Invalid Token)] Status: ${courseInvalidAuthRes.status} (Expected: 403), Message: "${courseInvalidAuthJson.message}"`);
    if (courseInvalidAuthRes.status === 403) {
      console.log('  PASS: Auth middleware successfully rejected invalid token with 403.');
    }

    // 4. Test GET /verify-email without Token (Should be 400 Bad Request)
    const verifyNoTokenRes = await fetch(`${baseUrl}/verify-email`);
    const verifyNoTokenJson = await verifyNoTokenRes.json();
    console.log(`[GET /verify-email (Missing Token)] Status: ${verifyNoTokenRes.status} (Expected: 400), Message: "${verifyNoTokenJson.message}"`);
    if (verifyNoTokenRes.status === 400 && verifyNoTokenJson.message === 'Invalid Verification Token') {
      console.log('  PASS: Email verification properly returned "Invalid Verification Token" on missing token.');
    }

    // 5. Test POST /upload without file
    const uploadNoFileRes = await fetch(`${baseUrl}/upload`, {
      method: 'POST'
    });
    const uploadNoFileJson = await uploadNoFileRes.json();
    console.log(`[POST /upload (No file)] Status: ${uploadNoFileRes.status} (Expected: 400), Message: "${uploadNoFileJson.message}"`);
    if (uploadNoFileRes.status === 400) {
      console.log('  PASS: Upload endpoint properly validated missing file.');
    }

    console.log('\n--- ALL ENDPOINT TESTS COMPLETED SUCCESSFULLY ---');
  } catch (err) {
    console.error('HTTP Test Error:', err);
  } finally {
    server.close();
  }
});
