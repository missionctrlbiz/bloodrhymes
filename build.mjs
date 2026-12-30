import { mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.platform !== 'win32') throw new Error('This preview builds on Windows.');

const source = fileURLToPath(new URL('./apps/desktop/Preview.cs', import.meta.url));
const output = fileURLToPath(new URL('./build/', import.meta.url));
const executable = join(output, 'BloodRhymes.exe');
const compiler = join(process.env.SystemRoot ?? 'C:\\Windows', 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe');
await mkdir(output, { recursive: true });
const build = spawnSync(compiler, ['/nologo', '/target:winexe', `/out:${executable}`, source], { stdio: 'inherit' });
if (build.status !== 0) throw build.error ?? new Error('BloodRhymes preview compilation failed');
console.log('BloodRhymes preview built at build/BloodRhymes.exe');

if (process.argv.includes('--start')) {
  const preview = spawnSync(executable, { stdio: 'inherit' });
  if (preview.status !== 0) throw preview.error ?? new Error('BloodRhymes preview could not run');
}
