#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], {
    cwd: process.cwd(),
    encoding: 'utf8',
}).trim();
const hook = path.join(root, '.githooks', 'pre-commit');

if (!fs.existsSync(hook)) {
    throw new Error(`Missing versioned hook: ${hook}`);
}

fs.chmodSync(hook, 0o755);
execFileSync('git', ['config', '--local', 'core.hooksPath', '.githooks'], {
    cwd: root,
    stdio: 'inherit',
});

console.log('[git hooks] Enabled .githooks/pre-commit for this clone.');
