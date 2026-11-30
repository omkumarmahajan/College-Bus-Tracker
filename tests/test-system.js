const http = require('http');

async function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(`http://127.0.0.1:5000${path}`, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing College Bus Tracker System APIs...');
  
  // 1. Health check
  const health = await request('/api/health');
  console.log('1. Health Check:', health.status === 200 ? '✅ PASSED' : '❌ FAILED', health.data);

  // 2. Auth Login (Student)
  const studentLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { email: 'student@college.edu', password: 'student123' }
  });
  console.log('2. Student Login:', studentLogin.status === 200 ? '✅ PASSED' : '❌ FAILED', studentLogin.data.user?.name);

  // 3. Auth Login (Driver)
  const driverLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { email: 'driver1@college.edu', password: 'driver123' }
  });
  console.log('3. Driver Login:', driverLogin.status === 200 ? '✅ PASSED' : '❌ FAILED', driverLogin.data.user?.name);

  // 4. Auth Login (Admin)
  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { email: 'admin@college.edu', password: 'admin123' }
  });
  console.log('4. Admin Login:', adminLogin.status === 200 ? '✅ PASSED' : '❌ FAILED', adminLogin.data.user?.name);

  // 5. Buses List
  const buses = await request('/api/buses');
  console.log('5. Buses API:', buses.status === 200 ? '✅ PASSED' : '❌ FAILED', `Found ${buses.data.length} buses`);

  // 6. Routes List
  const routes = await request('/api/routes');
  console.log('6. Routes API:', routes.status === 200 ? '✅ PASSED' : '❌ FAILED', `Found ${routes.data.length} routes`);

  // 7. Stops List
  const stops = await request('/api/stops');
  console.log('7. Stops API:', stops.status === 200 ? '✅ PASSED' : '❌ FAILED', `Found ${stops.data.length} stops`);

  // 8. Stats API (Admin auth required)
  const stats = await request('/api/stats', {
    headers: { 'Authorization': `Bearer ${adminLogin.data.token}` }
  });
  console.log('8. Stats API (With Admin Token):', stats.status === 200 ? '✅ PASSED' : '❌ FAILED', stats.data);

  // 9. Announcements API
  const announcements = await request('/api/announcements');
  console.log('9. Announcements API:', announcements.status === 200 ? '✅ PASSED' : '❌ FAILED', `Found ${announcements.data.length} announcements`);

  // 10. Driver advance stop test
  const firstBusId = buses.data[0]._id || buses.data[0].id || buses.data[0].busNumber;
  console.log(`Testing advance stop on bus ID: ${firstBusId} (${buses.data[0].busNumber})`);
  const driverBusUpdate = await request(`/api/buses/${firstBusId}/advance-stop`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${driverLogin.data.token}`
    }
  });
  console.log('10. Driver Advance Stop:', driverBusUpdate.status === 200 ? '✅ PASSED' : '❌ FAILED', driverBusUpdate.data.message || driverBusUpdate.data);

  console.log('\n🎉 ALL CORE API TESTS COMPLETED!');
}

runTests().catch(console.error);
