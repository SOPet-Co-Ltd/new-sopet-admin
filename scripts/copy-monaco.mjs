import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const destRoot = join(root, 'public', 'monaco');
const dest = join(destRoot, 'vs');

function resolveMonacoVsDir() {
  const local = join(root, 'node_modules', 'monaco-editor', 'min', 'vs');
  if (existsSync(local)) {
    return local;
  }

  // Yarn workspaces hoist monaco-editor to the app-root node_modules.
  try {
    const require = createRequire(join(root, 'package.json'));
    const entry = require.resolve('monaco-editor');
    const vsDir = dirname(entry);
    if (existsSync(vsDir)) {
      return vsDir;
    }
  } catch {
    // Missing from both the app install and any hoisted parent.
  }

  return null;
}

const source = resolveMonacoVsDir();

if (!source) {
  console.error('[copy-monaco] monaco-editor not found — run yarn install first.');
  process.exit(1);
}

rmSync(destRoot, { recursive: true, force: true });
mkdirSync(destRoot, { recursive: true });
cpSync(source, dest, { recursive: true });
console.log('[copy-monaco] Copied monaco-editor assets to public/monaco/vs');
