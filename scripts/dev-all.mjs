import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const serverProc = spawn(npmCmd, ['run', 'server'], { stdio: 'inherit', shell: isWindows });
const devProc = spawn(npmCmd, ['run', 'dev'], { stdio: 'inherit', shell: isWindows });

const shutdown = (code = 0) => {
  if (!serverProc.killed) serverProc.kill();
  if (!devProc.killed) devProc.kill();
  process.exit(code);
};

serverProc.on('exit', (code) => {
  if (code && code !== 0) shutdown(code);
});

devProc.on('exit', (code) => {
  shutdown(code || 0);
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
