import { defineConfig } from 'tsup';

export default defineConfig([
  // Components use hooks and browser APIs: mark the main entry as client code.
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    target: 'es2022',
    external: ['react', 'react-dom'],
    clean: true,
    banner: { js: '"use client";' },
  },
  // The engine is plain TypeScript and works in server components or Node: no directive.
  {
    entry: { engine: 'src/engine/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    target: 'es2022',
    clean: false,
  },
]);
