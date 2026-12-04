#!/usr/bin/env node
// Transpiles src/*.ts to CommonJS in lib/ (one output file per source file, as
// the package's `main` and the specs expect). Type checking is done by
// `npm run typecheck` (tsc), esbuild only strips types.
const fs = require('fs')
const path = require('path')
const esbuild = require('esbuild')

const root = path.join(__dirname, '..')
const srcDir = path.join(root, 'src')
const outDir = path.join(root, 'lib')

fs.rmSync(outDir, {recursive: true, force: true})
const entryPoints = fs.readdirSync(srcDir)
  .filter(name => name.endsWith('.ts') && !name.endsWith('.d.ts'))
  .map(name => path.join(srcDir, name))

esbuild.buildSync({
  entryPoints,
  outdir: outDir,
  platform: 'node',
  format: 'cjs',
  target: 'node24' /* Electron 45 */,
  bundle: false,
  sourcemap: 'linked',
  logLevel: 'info'
})
