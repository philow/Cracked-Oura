#!/usr/bin/env node
/**
 * Cross-platform driver for the PyInstaller backend build.
 *
 * Replaces the old POSIX-only `cd ../backend && ./venv/bin/python -m PyInstaller`
 * npm script: on Windows the virtualenv interpreter lives in venv\Scripts and
 * `./venv/bin/python` does not exist.
 *
 * Output: ../backend/dist/backend/  (backend.exe on Windows)
 * electron-builder packages that directory as resources/backend, which is where
 * frontend/electron/main.ts expects to find it in production.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(here, '..');
const backendDir = path.resolve(frontendDir, '..', 'backend');
const isWindows = process.platform === 'win32';

function findVenvPython() {
    const candidates = isWindows
        ? [
            path.join(backendDir, 'venv', 'Scripts', 'python.exe'),
            path.join(backendDir, '.venv', 'Scripts', 'python.exe'),
        ]
        : [
            path.join(backendDir, 'venv', 'bin', 'python'),
            path.join(backendDir, '.venv', 'bin', 'python'),
        ];

    return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

const python = findVenvPython();

if (!python) {
    console.error('\n[build-backend] No backend virtualenv found.');
    console.error(`[build-backend] Expected one of:\n  ${isWindows
        ? 'backend\\venv\\Scripts\\python.exe'
        : 'backend/venv/bin/python'}`);
    console.error('[build-backend] Run "npm run setup:backend" first to create it.\n');
    process.exit(1);
}

const hasPyInstaller = spawnSync(python, ['-c', 'import PyInstaller'], {
    cwd: backendDir,
    stdio: 'ignore',
}).status === 0;

if (!hasPyInstaller) {
    console.error('\n[build-backend] PyInstaller is not installed in the backend virtualenv.');
    console.error(`[build-backend] Install it with:\n  "${python}" -m pip install -r requirements.txt\n`);
    process.exit(1);
}

console.log(`[build-backend] Using interpreter: ${python}`);
console.log(`[build-backend] Running PyInstaller (platform: ${process.platform}/${process.arch})...`);

const args = [
    '-m', 'PyInstaller',
    '--noconfirm',
    '--distpath', path.join(backendDir, 'dist'),
    '--workpath', path.join(backendDir, 'build'),
    // extra flags, e.g. `npm run build:backend -- --clean`
    ...process.argv.slice(2),
    'build.spec',
];

const result = spawnSync(python, args, {
    cwd: backendDir, // build.spec resolves its own paths, but keep output predictable
    stdio: 'inherit',
    env: process.env,
});

if (result.error) {
    console.error(`[build-backend] Failed to start PyInstaller: ${result.error.message}`);
    process.exit(1);
}

if (result.status !== 0) {
    console.error(`[build-backend] PyInstaller exited with code ${result.status}.`);
    process.exit(result.status ?? 1);
}

const artifact = path.join(backendDir, 'dist', 'backend', isWindows ? 'backend.exe' : 'backend');

if (!existsSync(artifact)) {
    console.error(`[build-backend] Build reported success but ${artifact} is missing.`);
    process.exit(1);
}

console.log(`[build-backend] Backend executable built: ${artifact}`);
