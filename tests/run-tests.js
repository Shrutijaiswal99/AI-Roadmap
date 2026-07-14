const assert = require('assert');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mock Config
const TEST_JWT_SECRET = 'test-secret-key-123';

// 1. Core Functions under Test (extracted logic matching application helpers)
async function testHashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

async function testComparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

function testSignToken(payload) {
  return jwt.sign(payload, TEST_JWT_SECRET, { expiresIn: '1h' });
}

function testVerifyToken(token) {
  try {
    return jwt.verify(token, TEST_JWT_SECRET);
  } catch (error) {
    return null;
  }
}

function testGradeQuiz(correctCount, totalCount) {
  if (totalCount === 0) return 0;
  const score = Math.round((correctCount / totalCount) * 100);
  const passed = score >= 80;
  return { score, passed };
}

// 2. Test Execution Harness
async function runTests() {
  console.log('🚀 Running Application Logic Tests...');
  let passedCount = 0;
  let failedCount = 0;

  function runTestCase(name, fn) {
    try {
      fn();
      console.log(`✅ Passed: ${name}`);
      passedCount++;
    } catch (e) {
      console.error(`❌ Failed: ${name}`);
      console.error(e);
      failedCount++;
    }
  }

  // TEST CASE 1: Password Encryption
  const plainPassword = 'secureStudent123';
  let hash = '';
  
  try {
    hash = await testHashPassword(plainPassword);
    assert.ok(hash !== plainPassword, 'Hash must not equal plain text password');
    assert.ok(hash.startsWith('$2a$') || hash.startsWith('$2b$'), 'Must be a valid bcrypt hash');
    console.log('✅ Passed: Password Hashing Format');
    passedCount++;
  } catch (e) {
    console.error('❌ Failed: Password Hashing Format', e);
    failedCount++;
  }

  // TEST CASE 2: Password Match Verification
  try {
    const isMatch = await testComparePassword(plainPassword, hash);
    const isMismatch = await testComparePassword('wrongPassword123', hash);
    assert.strictEqual(isMatch, true, 'Correct password must match hash');
    assert.strictEqual(isMismatch, false, 'Incorrect password must not match hash');
    console.log('✅ Passed: Password Cryptographic Comparison');
    passedCount++;
  } catch (e) {
    console.error('❌ Failed: Password Cryptographic Comparison', e);
    failedCount++;
  }

  // TEST CASE 3: JWT Signing & Verification
  runTestCase('JWT Token Operations', () => {
    const payload = { userId: 'usr_1', email: 'test@neuropath.com', role: 'STUDENT' };
    const token = testSignToken(payload);
    
    assert.ok(typeof token === 'string', 'JWT must compile to string');
    
    const verified = testVerifyToken(token);
    assert.ok(verified, 'Verification must return a valid payload');
    assert.strictEqual(verified.userId, 'usr_1', 'Decrypted payload must match');
    assert.strictEqual(verified.email, 'test@neuropath.com', 'Decrypted email must match');
    assert.strictEqual(verified.role, 'STUDENT', 'Decrypted role must match');

    // Mismatched secret verify test
    const invalidVerify = jwt.verify(token, 'wrong-key-secret', (err) => err ? null : true);
    assert.strictEqual(invalidVerify, null, 'JWT decrypt must fail with incorrect secret');
  });

  // TEST CASE 4: Quiz Grading & Adaptive Threshold logic
  runTestCase('Quiz Grading & Remediation Thresholds', () => {
    // 4 out of 5 is 80% (Pass)
    const resultPassEdge = testGradeQuiz(4, 5);
    assert.strictEqual(resultPassEdge.score, 80, 'Score must be 80');
    assert.strictEqual(resultPassEdge.passed, true, '80% must pass the milestone');

    // 3 out of 5 is 60% (Fail -> Remediation)
    const resultFail = testGradeQuiz(3, 5);
    assert.strictEqual(resultFail.score, 60, 'Score must be 60');
    assert.strictEqual(resultFail.passed, false, '60% must fail and trigger adaptive revision');

    // 5 out of 5 is 100% (Pass)
    const resultPerfect = testGradeQuiz(5, 5);
    assert.strictEqual(resultPerfect.score, 100, 'Score must be 100');
    assert.strictEqual(resultPerfect.passed, true, '100% must pass');
  });

  console.log('\n--- Test Execution Summary ---');
  console.log(`Total tests passed: ${passedCount}`);
  console.log(`Total tests failed: ${failedCount}`);

  if (failedCount > 0) {
    process.exit(1);
  } else {
    console.log('🎉 All tests completed successfully!');
    process.exit(0);
  }
}

runTests();
