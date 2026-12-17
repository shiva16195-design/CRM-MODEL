import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npmCommand = 'npm';

const processes = [
  ['backend', path.join(root, 'voicecrm-fullstack', 'voicecrm-fullstack', 'backend')],
  ['frontend', path.join(root, 'voicecrm-fullstack', 'voicecrm-fullstack', 'frontend')],
].map(([name, cwd]) => {
  const child = spawn(npmCommand, ['run', 'dev'], {
    cwd,
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  });
  child.on('exit', (code, signal) => {
    if (signal) return;
    if (code !== 0) {
      console.error(`${name} exited with code ${code}`);
    }
  });
  return child;
});

function stopChildren() {
  processes.forEach((child) => {
    if (!child.killed) child.kill();
  });
}

process.on('SIGINT', () => {
  stopChildren();
  process.exit(0);
});

process.on('SIGTERM', () => {
  stopChildren();
  process.exit(0);
});
