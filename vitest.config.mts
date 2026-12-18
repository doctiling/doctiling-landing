import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// `.ui` is a symlink to the design-system source of the doctiling-studio checkout
// (scripts/link-ui.sh); tsconfig.json maps the same alias for the typecheck.
const ui = fileURLToPath(new URL('./.ui/src', import.meta.url));

// Node 25 ships Web Storage on by default: its global `localStorage` shadows
// jsdom's, and without `--localstorage-file` it has no methods (`clear is not
// a function`). Turn Node's own storage off in the test workers only when this
// runtime defines it, so jsdom's storage is the one the tests see. Node 22
// (storage off by default) gets no extra flag. The descriptor check does not
// touch the getter, so it does not trigger Node's warning.
const nodeHasWebStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage') !== undefined;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [{ find: /^@doctiling\/ui\/(.*)$/, replacement: `${ui}/$1` }],
    // Keep the symlink path: the linked design system then resolves React,
    // Radix and lucide from THIS repo's node_modules (what package.json
    // declares), not from the web checkout — two Reacts make every hook throw.
    preserveSymlinks: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    globals: true,
    execArgv: nodeHasWebStorage ? ['--no-experimental-webstorage'] : [],
  },
});
