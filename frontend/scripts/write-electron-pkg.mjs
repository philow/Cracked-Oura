#!/usr/bin/env node
/**
 * Writes dist-electron/package.json with {"type":"commonjs"}.
 *
 * Replaces the old `echo '{"type":"commonjs"}' > dist-electron/package.json`
 * shell redirect, which is broken on Windows: cmd.exe echoes the single quotes
 * literally, producing invalid JSON that Node then fails to parse.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..', 'dist-electron');

mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, 'package.json'), `${JSON.stringify({ type: 'commonjs' }, null, 2)}\n`, 'utf8');

console.log('[write-electron-pkg] dist-electron/package.json written (type=commonjs)');
