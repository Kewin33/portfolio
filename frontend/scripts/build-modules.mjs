// Builds each app in modules/ as plain files and puts it where the core serves it.
// All modules:  node scripts/build-modules.mjs      One:  node scripts/build-modules.mjs schach
import { spawn } from 'node:child_process';
import { cp, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const next = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
const wanted = process.argv.slice(2);
const all = (await readdir(path.join(root, 'modules'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
const names = wanted.length ? wanted : all;

async function build(name) {
  const cwd = path.join(root, 'modules', name);
  let log = '';
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, [next, 'build'], { cwd, env: process.env });
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    child.on('close', resolve);
  });
  if (code !== 0) throw new Error(`Module ${name} failed:\n${log}`);
  const target = path.join(root, 'public', 'modules', name);
  await rm(target, { recursive: true, force: true });
  await cp(path.join(cwd, 'out'), target, { recursive: true });
  console.log(`module ${name}: ok`);
}

// Two at a time keeps memory use reasonable on small build machines.
const queue = [...names];
await Promise.all([0, 1].map(async () => { for (let n; (n = queue.shift()); ) await build(n); }));
