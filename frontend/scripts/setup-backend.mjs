#!/usr/bin/env node
/**
 * Creates the backend virtualenv and installs its requirements, cross-platform.
 *
 * Usage: npm run setup:backend
 *
 * This exists because the README instructions (`source venv/bin/activate`) are
 * bash-only, and Windows needs venv\Scripts\activate instead.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(here, '..');
const backendDir = path.resolve(frontendDir, '..', 'backend');
const venvDir = path.join(backendDir, 'venv');
const isWindows = process.platform === 'win32';

function run(command, args, extra = {}) {
    const result = spawnSync(command, args, { stdio: 'inherit', env: process.env, ...extra });
    if (result.error) {
        return { ok: false, error: result.error.message };
    }
    return { ok: result.status === 0 };
}

function findSystemPython() {
    const candidates = isWindows ? ['python', 'py', 'python3'] : ['python3', 'python'];

    for (const candidate of candidates) {
        // --version is a cheap, side-effect free probe
        const probe = spawnSync(candidate, ['--version'], { stdio: 'ignore' });
        if (probe.status === 0) {
            return candidate;
        }
    }

    return null;
}

const venvPython = isWindows
    ? path.join(venvDir, 'Scripts', 'python.exe')
    : path.join(venvDir, 'bin', 'python');

if (!existsSync(venvPython)) {
    const systemPython = findSystemPython();

    if (!systemPython) {
        console.error('[setup-backend] No Python interpreter found on PATH.');
        console.error('[setup-backend] Install Python 3.10+ and re-run "npm run setup:backend".');
        process.exit(1);
    }

    console.log(`[setup-backend] Creating virtualenv at ${venvDir} using "${systemPython}"...`);
    const created = run(systemPython, ['-m', 'venv', venvDir]);

    if (!created.ok || !existsSync(venvPython)) {
        console.error('[setup-backend] Failed to create the virtualenv.');
        if (created.error) console.error(`[setup-backend] ${created.error}`);
        process.exit(1);
    }
} else {
    console.log(`[setup-backend] Reusing existing virtualenv: ${venvPython}`);
}

console.log('[setup-backend] Upgrading pip...');
run(venvPython, ['-m', 'pip', 'install', '--upgrade', 'pip']);

console.log('[setup-backend] Installing backend requirements (this takes a few minutes)...');
const installed = run(venvPython, ['-m', 'pip', 'install', '-r', path.join(backendDir, 'requirements.txt')]);

if (!installed.ok) {
    console.error('[setup-backend] Dependency installation failed.');
    process.exit(1);
}

console.log('\n[setup-backend] Verifying the frozen-build dependency (PyInstaller)...');
const verified = run(venvPython, ['-c', 'import PyInstaller, fastapi, pandas, sqlalchemy, playwright; print("ok")']);

if (!verified.ok) {
    console.error('[setup-backend] Verification failed. PyInstaller may be missing from requirements.txt.');
    process.exit(1);
}

console.log('[setup-backend] Done. You can now run "npm run build".');
