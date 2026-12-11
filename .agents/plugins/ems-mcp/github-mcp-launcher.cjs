'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

/**
 * Reads a token value from an env file without mutating process.env globally.
 * @param {string} envPath
 * @param {string[]} keys
 * @returns {string}
 */
function readTokenFromEnvFile(envPath, keys) {
  if (!fs.existsSync(envPath)) {
    return '';
  }

  const parsed = {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const line = trimmed.startsWith('export ') ? trimmed.slice(7).trim() : trimmed;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) {
      continue;
    }

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();

    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }

    parsed[key] = value;
  }

  for (const key of keys) {
    const candidate = (parsed[key] || '').trim();
    if (candidate) {
      return candidate;
    }
  }

  return '';
}

function resolveGitHubToken() {
  const keys = ['GITHUB_PERSONAL_ACCESS_TOKEN', 'GITHUB_TOKEN'];

  for (const key of keys) {
    const fromEnv = (process.env[key] || '').trim();
    if (fromEnv) {
      return fromEnv;
    }
  }

  const envPath = path.resolve(__dirname, '..', '..', '..', '.env');
  return readTokenFromEnvFile(envPath, keys);
}

function resolveNpxCliPath() {
  const dynamicPath = path.join(
    path.dirname(process.execPath),
    'node_modules',
    'npm',
    'bin',
    'npx-cli.js'
  );
  if (fs.existsSync(dynamicPath)) {
    return dynamicPath;
  }
  return 'C:\\nvm4w\\nodejs\\node_modules\\npm\\bin\\npx-cli.js';
}

const token = resolveGitHubToken();
if (!token) {
  process.stderr.write(
    'Missing GITHUB_PERSONAL_ACCESS_TOKEN (or GITHUB_TOKEN) in environment or workspace .env.\n'
  );
  process.exit(1);
}

const npxCliPath = resolveNpxCliPath();
if (!fs.existsSync(npxCliPath)) {
  process.stderr.write(`Unable to locate npx-cli.js at ${npxCliPath}.\n`);
  process.exit(1);
}

const child = spawn(
  process.execPath,
  [
    npxCliPath,
    '-y',
    'mcp-remote',
    'https://api.githubcopilot.com/mcp/',
    '--transport',
    'http-only',
    '--no-oauth',
    '--header',
    'Authorization:${GITHUB_AUTH_HEADER}',
  ],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      GITHUB_AUTH_HEADER: `Bearer ${token}`,
    },
  }
);

function forwardSignal(signal) {
  if (!child.killed) {
    try {
      child.kill(signal);
    } catch {
      // Ignore if child already exited.
    }
  }
}

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('error', (err) => {
  process.stderr.write(`Failed to launch GitHub MCP proxy: ${err.message}\n`);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0));
});
