import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withCustomConfig } from 'react-docgen-typescript';

// Documents the React components of @kernui/datepicker. Props inherited from
// React's HTML types are filtered out (pages summarise native attributes in
// prose); string-literal unions are rendered the way they are written in
// source.

const COMPONENTS = ['DatePicker', 'Calendar', 'RangeCalendar', 'DateRangePicker'];

const docsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(docsRoot, '../..');

const parser = withCustomConfig(resolve(docsRoot, 'tsconfig.json'), {
  savePropValueAsString: true,
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  propFilter: (prop) => {
    if (prop.parent) return !/node_modules/.test(prop.parent.fileName);
    return true;
  },
});

function formatType(type) {
  if (type.name === 'enum' && Array.isArray(type.value) && type.value.length > 0) {
    return type.value.map((member) => member.value).join(' | ');
  }
  return type.name;
}

const docs = parser.parse(
  COMPONENTS.map((name) => resolve(repoRoot, `packages/datepicker/src/components/${name}.tsx`)),
);

const api = {};
for (const doc of docs) {
  const name = doc.displayName;
  if (!COMPONENTS.includes(name) || api[name]) continue;
  api[name] = {
    description: doc.description,
    props: Object.values(doc.props).map((prop) => ({
      name: prop.name,
      description: prop.description,
      required: prop.required,
      type: formatType(prop.type),
      defaultValue: prop.defaultValue ? prop.defaultValue.value : null,
    })),
  };
}

const missing = COMPONENTS.filter((name) => !api[name]);
if (missing.length > 0) {
  console.error(`No documentation found for: ${missing.join(', ')}`);
  process.exitCode = 1;
}

const outputDir = resolve(docsRoot, 'generated');
mkdirSync(outputDir, { recursive: true });
writeFileSync(resolve(outputDir, 'components-api.json'), `${JSON.stringify(api, null, 2)}\n`);

const summary = Object.entries(api)
  .map(([name, entry]) => `${name} (${entry.props.length})`)
  .join(', ');
console.log(`Extracted component API: ${summary}`);
