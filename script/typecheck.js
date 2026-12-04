#!/usr/bin/env node
// Runs `tsc -p` in every package that has a tsconfig.json (those are the packages already typed
// without `// @ts-nocheck`). Usage: node script/typecheck.js [name...]
const fs = require('fs');
const path = require('path');
const {spawnSync} = require('child_process');
const root = path.resolve(__dirname, '..');
const tsc = path.join(root, 'node_modules', '.bin', 'tsc');
const only = process.argv.slice(2);
let failed = 0, n = 0;
for (const d of fs.readdirSync(path.join(root, 'packages')).sort()) {
  const dir = path.join(root, 'packages', d);
  if (!fs.existsSync(path.join(dir, 'tsconfig.json'))) continue;
  if (only.length && !only.includes(d)) continue;
  n++;
  const r = spawnSync(tsc, ['-p', dir], {stdio: 'pipe', encoding: 'utf8'});
  if (r.status !== 0) { failed++; console.error(`✗ ${d}\n${r.stdout}${r.stderr}`); } else console.log(`✓ ${d}`);
}
console.log(`${n - failed}/${n} packages type-check`);
process.exit(failed ? 1 : 0);
