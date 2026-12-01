#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const removeMode = process.argv.includes('--remove');

function log(msg) {
  console.log(msg);
}

function getRepoRoot() {
  return execFileSync('git', ['rev-parse', '--show-toplevel'], {
    cwd: process.cwd(),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function resolveRotaterPath(repoRoot) {
  const candidates = [
    path.join(repoRoot, '3d/apps/rotater'),
    path.join(repoRoot, 'rotater'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate;
  }
  throw new Error('Could not locate rotater/package.json from repo root.');
}

function installHook(repoRoot) {
  const hookPath = path.join(repoRoot, '.githooks', 'pre-commit');
  if (!fs.existsSync(hookPath)) {
    throw new Error(`Missing versioned hook at ${hookPath}`);
  }
  fs.chmodSync(hookPath, 0o755);
  execFileSync('git', ['config', '--local', 'core.hooksPath', '.githooks'], {
    cwd: repoRoot,
    stdio: 'inherit',
  });
  log(`Enabled versioned pre-commit hook at ${hookPath}`);
  log('The hook optimizes preview images and runs Rotater smoke checks.');
}

function removeHook(repoRoot) {
  let hooksPath = '';
  try {
    hooksPath = execFileSync('git', ['config', '--local', '--get', 'core.hooksPath'], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch (_) {
    // No local hooks path is configured.
  }

  if (hooksPath === '.githooks') {
    execFileSync('git', ['config', '--local', '--unset', 'core.hooksPath'], {
      cwd: repoRoot,
      stdio: 'inherit',
    });
    log('Disabled the versioned pre-commit hook.');
    return;
  }

  log('Versioned pre-commit hook is not configured. Nothing to remove.');
}

try {
  const repoRoot = getRepoRoot();
  if (removeMode) {
    removeHook(repoRoot);
    process.exit(0);
  }

  resolveRotaterPath(repoRoot);
  installHook(repoRoot);
} catch (err) {
  console.error(`Failed to configure pre-commit smoke hook: ${err.message}`);
  process.exit(1);
}
