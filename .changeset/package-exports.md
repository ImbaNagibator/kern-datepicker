---
'@kern-ui/datepicker': patch
---

Fix the package exports so CommonJS consumers resolve the `.d.cts` type declarations: `exports["."]` now declares separate `import` and `require` conditions with matching `.d.ts` and `.d.cts` files, and `engines.node` is set to `>= 20`. `publint` and `@arethetypeswrong/cli` both pass for the package.
