const { spawn } = require('child_process');
const path = require('path');

console.log('====================================================');
console.log('🚌 STARTING COLLEGE BUS TRACKER FULL STACK SYSTEM');
console.log('====================================================');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// 1. Start Server
console.log('▶️ Starting Backend Server (Port 5000)...');
const server = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true
});

// 2. Start Client
console.log('▶️ Starting React Frontend (Port 5173)...');
const client = spawn(npmCmd, ['run', 'dev', '--', '--host'], {
  cwd: path.join(__dirname, 'client'),
  stdio: 'inherit',
  shell: true
});

const cleanup = () => {
  console.log('\n🛑 Stopping College Bus Tracker services...');
  server.kill();
  client.kill();
  process.exit();
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
