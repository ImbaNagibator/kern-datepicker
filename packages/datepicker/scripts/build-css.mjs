import { build } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Bundle src/styles/index.css (which imports the component stylesheet) into
// a single dist/styles.css.
await build({
  entryPoints: [resolve(root, 'src/styles/index.css')],
  outfile: resolve(root, 'dist/styles.css'),
  bundle: true,
  target: ['es2020'],
  logLevel: 'info',
});
