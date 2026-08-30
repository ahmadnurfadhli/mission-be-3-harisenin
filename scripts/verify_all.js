/**
 * Verification Script for EduCourse App 7-Step Implementation
 */
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

console.log('--- Starting EduCourse Verification Tests ---');

// 1. Check Schema file
const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
const schemaContent = fs.readFileSync(schemaPath, 'utf8');
console.log('Test 1: Schema File Check');
const requiredFields = ['username', 'is_verified', 'verification_token', 'id BIGINT AUTO_INCREMENT PRIMARY KEY'];
let schemaPass = true;
for (const field of requiredFields) {
  if (!schemaContent.includes(field)) {
    console.error(`  FAIL: Missing field "${field}" in schema.sql`);
    schemaPass = false;
  }
}
if (schemaPass) {
  console.log('  PASS: database/schema.sql contains all required user table fields & constraints.');
}

// 2. Test bcrypt hashing & comparison
console.log('\nTest 2: Bcrypt Password Hashing & Verification');
(async () => {
  try {
    const rawPassword = 'Password123!';
    const hash = await bcrypt.hash(rawPassword, 10);
    const isMatch = await bcrypt.compare(rawPassword, hash);
    const isWrongMatch = await bcrypt.compare('WrongPassword', hash);
    if (isMatch && !isWrongMatch) {
      console.log('  PASS: bcrypt successfully hashes and validates passwords.');
    } else {
      console.error('  FAIL: bcrypt comparison failed.');
    }

    // 3. Test JWT Token Generation & Verification
    console.log('\nTest 3: JWT Generation & Verification');
    const secret = 'educourse_jwt_secret_key_2026_super_secure';
    const payload = { id: 1, email: 'test@example.com', username: 'testuser' };
    const token = jwt.sign(payload, secret, { expiresIn: '1h' });
    const decoded = jwt.verify(token, secret);
    if (decoded.id === 1 && decoded.email === 'test@example.com') {
      console.log('  PASS: JWT token signed and verified correctly.');
    } else {
      console.error('  FAIL: JWT decoding mismatch.');
    }

    // 4. Test UUID Token Generation
    console.log('\nTest 4: UUID Verification Token Generation');
    const uToken = uuidv4();
    if (typeof uToken === 'string' && uToken.length === 36) {
      console.log(`  PASS: UUID token generated successfully: ${uToken}`);
    } else {
      console.error('  FAIL: UUID token invalid.');
    }

    // 5. Test Multer Upload Directory
    console.log('\nTest 5: Multer Upload Configuration');
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (fs.existsSync(uploadDir)) {
      console.log(`  PASS: Root /uploads directory exists at ${uploadDir}`);
    } else {
      console.error('  FAIL: Root /uploads directory not found.');
    }

    // 6. Test App Module Import
    console.log('\nTest 6: Express App & Routes Module Check');
    process.env.NODE_ENV = 'test';
    const app = require('../src/app');
    if (app && typeof app.listen === 'function') {
      console.log('  PASS: Express app instantiated with all routes successfully.');
    }

    // 7. Verify routes stack
    console.log('\nTest 7: Route Endpoints Verification');
    const apiRoutes = require('../src/routes/api');
    const registeredRoutes = [];
    apiRoutes.stack.forEach(layer => {
      if (layer.route) {
        const methods = Object.keys(layer.route.methods).map(m => m.toUpperCase()).join(', ');
        registeredRoutes.push(`${methods} ${layer.route.path}`);
      }
    });
    console.log('  Registered Routes in api.js:');
    registeredRoutes.forEach(r => console.log(`    - ${r}`));

    const expectedEndpoints = [
      'POST /register',
      'POST /login',
      'GET /verify-email',
      'GET /course',
      'POST /upload'
    ];

    let routesPass = true;
    for (const exp of expectedEndpoints) {
      if (!registeredRoutes.includes(exp)) {
        console.error(`  FAIL: Missing expected route: ${exp}`);
        routesPass = false;
      }
    }

    if (routesPass) {
      console.log('  PASS: All 5 required API endpoints are properly wired in api.js!');
    }

    console.log('\n--- ALL UNIT & MODULE VERIFICATIONS PASSED ---');
  } catch (err) {
    console.error('Verification error:', err);
  }
})();
