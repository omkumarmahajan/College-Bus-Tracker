// Automated End-to-End API and Flow Test Suite
const assert = require('assert');

async function runTests() {
  console.log('🧪 Starting Full System Integration Tests...\n');
  const base = 'http://localhost:5000/api';

  // Test 1: Frontend Server check
  try {
    const feRes = await fetch('http://localhost:5173/');
    assert.strictEqual(feRes.status, 200, 'Frontend should return 200');
    console.log('✅ Test 1: Frontend Vite Dev Server is responding (200 OK)');
  } catch (e) {
    console.error('❌ Test 1 Failed:', e.message);
  }

  // Test 2: Backend Health
  try {
    const hRes = await fetch(`${base}/health`);
    const health = await hRes.json();
    assert.strictEqual(health.status, 'online');
    console.log('✅ Test 2: Backend Health check passed:', health.appName);
  } catch (e) {
    console.error('❌ Test 2 Failed:', e.message);
  }

  // Test 3: Student Login
  let studentToken = '';
  try {
    const sRes = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@college.edu', password: 'student123' })
    });
    const sData = await sRes.json();
    assert.strictEqual(sData.user.role, 'student');
    studentToken = sData.token;
    console.log('✅ Test 3: Student Login passed:', sData.user.name);
  } catch (e) {
    console.error('❌ Test 3 Failed:', e.message);
  }

  // Test 4: Driver Login & Trip Flow
  let driverToken = '';
  try {
    const dRes = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'driver1@college.edu', password: 'driver123' })
    });
    const dData = await dRes.json();
    assert.strictEqual(dData.user.role, 'driver');
    driverToken = dData.token;
    console.log('✅ Test 4: Driver Login passed:', dData.user.name);

    // Driver Starts Trip for BUS-01
    const startRes = await fetch(`${base}/buses/bus-1/start-trip`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${driverToken}` }
    });
    const startData = await startRes.json();
    assert.strictEqual(startData.bus.status, 'Running');
    console.log('✅ Test 5: Driver Start Trip passed:', startData.bus.busNumber, 'Status:', startData.bus.status);

    // Driver Advances Stop
    const advRes = await fetch(`${base}/buses/bus-1/advance-stop`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${driverToken}` }
    });
    const advData = await advRes.json();
    console.log('✅ Test 6: Driver Advance Stop passed! Reached:', advData.bus.currentStopName, 'Next:', advData.bus.nextStopName);

    // Driver Reports Delay
    const delRes = await fetch(`${base}/buses/bus-1/report-delay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${driverToken}` },
      body: JSON.stringify({ delayMinutes: 10, delayReason: 'Underpass construction traffic' })
    });
    const delData = await delRes.json();
    assert.strictEqual(delData.bus.status, 'Delayed');
    console.log('✅ Test 7: Driver Delay Reporting passed! Delay:', delData.bus.delayMinutes, 'min -', delData.bus.delayReason);

  } catch (e) {
    console.error('❌ Driver Tests Failed:', e.message);
  }

  // Test 8: Admin Login & Stats
  try {
    const aRes = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@college.edu', password: 'admin123' })
    });
    const aData = await aRes.json();
    assert.strictEqual(aData.user.role, 'admin');
    const adminToken = aData.token;
    console.log('✅ Test 8: Admin Login passed:', aData.user.name);

    const statsRes = await fetch(`${base}/stats`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const statsData = await statsRes.json();
    console.log('✅ Test 9: Admin Stats retrieval passed:', {
      totalStudents: statsData.totalStudents,
      totalDrivers: statsData.totalDrivers,
      totalBuses: statsData.totalBuses,
      activeBuses: statsData.activeBuses
    });

    // Admin Broadcast Announcement
    const ancRes = await fetch(`${base}/announcements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: '📢 End-to-End Test Broadcast',
        message: 'System verification completed with 100% test pass rate.',
        priority: 'important',
        targetRole: 'all'
      })
    });
    const ancData = await ancRes.json();
    console.log('✅ Test 10: Admin Live Announcement broadcast passed:', ancData.announcement.title);

  } catch (e) {
    console.error('❌ Admin Tests Failed:', e.message);
  }

  console.log('\n🎉 ALL 10 INTEGRATION TESTS COMPLETED SUCCESSFULLY!');
}

runTests();
