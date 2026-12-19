import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// Reads packages/datepicker/src/engine/index.ts and emits a JSON description of
// every public export: its signature in TypeScript syntax, its JSDoc text and —
// for interfaces — the list of members. Grouped by the source module that
// declares each export, the engine docs page renders these as API cards.
//
// Internal helpers (tokens.ts, utc.ts) are not re-exported from the entry and
// are pulled under the module they serve through INTERNAL_MODULE_ALIASES.

const INTERNAL_MODULE_ALIASES = {
  tokens: 'format',
};

const docsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(docsRoot, '../..');
const entry = resolve(repoRoot, 'packages/datepicker/src/engine/index.ts');

const program = ts.createProgram([entry], {
  strict: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const entrySource = program.getSourceFile(entry);

if (!entrySource) {
  console.error(`Entry file not found: ${entry}`);
  process.exit(1);
}

const entrySymbol = checker.getSymbolAtLocation(entrySource);
if (!entrySymbol) {
  console.error('Could not resolve the engine entry module.');
  process.exit(1);
}

function documentation(symbol) {
  return ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
}

function jsDocTags(symbol) {
  return (symbol.getJsDocTags(checker) ?? [])
    .map((tag) => ({ name: tag.name, text: ts.displayPartsToString(tag.text ?? []).trim() }))
    .filter((tag) => tag.text.length > 0);
}

function typeText(node) {
  return checker.typeToString(
    checker.getTypeAtLocation(node),
    node,
    ts.TypeFormatFlags.NoTruncation,
  );
}

// Prefer the type text written in the source (aliases such as `PresetName`
// stay readable); fall back to the checker for inferred annotations.
function annotationText(node, fallbackNode = node) {
  return node ? node.getText() : typeText(fallbackNode);
}

function formatFunction(declaration) {
  const signature = checker.getSignatureFromDeclaration(declaration);
  const parameters = declaration.parameters.map((parameter) => {
    const name = parameter.name.getText();
    const optional = Boolean(parameter.questionToken || parameter.initializer);
    const rest = parameter.dotDotDotToken ? '...' : '';
    return `${rest}${name}${optional ? '?' : ''}: ${annotationText(parameter.type, parameter)}`;
  });
  const returnType = declaration.type
    ? declaration.type.getText()
    : signature
      ? checker.typeToString(signature.getReturnType(), declaration)
      : 'void';
  return `${declaration.name.getText()}(${parameters.join(', ')}): ${returnType}`;
}

function interfaceMembers(declaration) {
  const members = [];
  for (const member of declaration.members) {
    if (!ts.isPropertySignature(member) || !member.name) continue;
    const name = member.name.getText();
    const rawType = annotationText(member.type, member);
    const optional = Boolean(member.questionToken);
    members.push({
      name,
      type: rawType,
      optional,
      description: member.symbol ? documentation(member.symbol) : '',
    });
  }
  return members;
}

const modules = {};
const seen = new Set();

for (const exportedSymbol of checker.getExportsOfModule(entrySymbol)) {
  const name = exportedSymbol.getName();
  if (seen.has(name)) continue;
  seen.add(name);

  const target =
    exportedSymbol.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(exportedSymbol)
      : exportedSymbol;
  const declaration = target.valueDeclaration ?? target.declarations?.[0];
  if (!declaration) continue;

  const sourceFile = declaration.getSourceFile();
  const moduleName = sourceFile.fileName.replace(/^.*[\\/]/, '').replace(/\.ts$/, '');
  const group = INTERNAL_MODULE_ALIASES[moduleName] ?? moduleName;

  let entryInfo;

  if (ts.isFunctionDeclaration(declaration)) {
    entryInfo = {
      name,
      kind: 'function',
      signature: formatFunction(declaration),
      description: documentation(target),
      tags: jsDocTags(target),
    };
  } else if (ts.isInterfaceDeclaration(declaration)) {
    const extended = (declaration.heritageClauses ?? [])
      .filter((clause) => clause.token === ts.SyntaxKind.ExtendsKeyword)
      .flatMap((clause) => clause.types.map((type) => type.getText()))
      .join(', ');
    entryInfo = {
      name,
      kind: 'interface',
      signature: `interface ${name}${extended ? ` extends ${extended}` : ''}`,
      description: documentation(target),
      members: interfaceMembers(declaration),
    };
  } else if (ts.isTypeAliasDeclaration(declaration)) {
    // InTypeAlias expands the underlying union instead of printing the alias name.
    const expanded = checker.typeToString(
      checker.getTypeAtLocation(declaration.type),
      declaration,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias,
    );
    entryInfo = {
      name,
      kind: 'type',
      signature: `type ${name} = ${expanded}`,
      description: documentation(target),
    };
  } else if (ts.isVariableDeclaration(declaration)) {
    const initializerType = declaration.type ? declaration.type.getText() : typeText(declaration);
    entryInfo = {
      name,
      kind: 'const',
      signature: `const ${name}: ${initializerType}`,
      description: documentation(target),
    };
  } else {
    continue;
  }

  (modules[group] ??= []).push({
    ...entryInfo,
    _position: declaration.getStart(sourceFile),
  });
}

// Drop helper keys and order each module by declaration position.
const output = {};
for (const [moduleName, entries] of Object.entries(modules)) {
  output[moduleName] = entries
    .sort((a, b) => a._position - b._position)
    .map(({ _position, ...rest }) => rest);
}

const outputDir = resolve(docsRoot, 'generated');
mkdirSync(outputDir, { recursive: true });
writeFileSync(resolve(outputDir, 'engine-api.json'), `${JSON.stringify(output, null, 2)}\n`);

const summary = Object.entries(output)
  .map(([moduleName, entries]) => `${moduleName} (${entries.length})`)
  .join(', ');
console.log(`Extracted engine API: ${summary}`);
