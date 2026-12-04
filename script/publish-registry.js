#!/usr/bin/env node
// Packs every package in packages/* and uploads versions the registry does not have yet.
//
//   node script/publish-registry.js [--list] [--check] [--dry-run] [name...]
//
// Destination (first that is set):
//   REGISTRY_DIR     local registry data dir (<name>/<version>.tgz), e.g. ../apm/registry
//   REGISTRY_RSYNC   rsync target, e.g. user@host:/srv/registry/   (used by CI)
// Idempotent: a version that is already in the registry is skipped, so the pipeline
// only ever publishes packages whose package.json "version" was bumped.
const fs = require('fs');
const os = require('os');
const path = require('path');
const {execFileSync} = require('child_process');

const args = process.argv.slice(2);
const flags = new Set(args.filter(a => a.startsWith('--')));
const only = args.filter(a => !a.startsWith('--'));
const root = path.resolve(__dirname, '..', 'packages');
const registryDir = process.env.REGISTRY_DIR && path.resolve(process.env.REGISTRY_DIR);
const rsyncTarget = process.env.REGISTRY_RSYNC;

const packages = fs.readdirSync(root)
  .filter(d => fs.existsSync(path.join(root, d, 'package.json')))
  .filter(d => !only.length || only.includes(d))
  .map(d => ({dir: path.join(root, d), folder: d, meta: JSON.parse(fs.readFileSync(path.join(root, d, 'package.json'), 'utf8'))}));

let problems = 0;
for (const {folder, meta} of packages) {
  const issues = [];
  if (meta.name !== folder) issues.push(`name "${meta.name}" != folder`);
  if (!meta.version) issues.push('no version');
  if (!meta.engines || !meta.engines.atomium) issues.push('no engines.atomium');
  else if (/>=?\s*1\.(?!0\.0)\d/.test(meta.engines.atomium) || /[>=^~]+\s*[2-9]\./.test(meta.engines.atomium)) issues.push(`engines.atomium ${meta.engines.atomium} excludes Atomium 1.0.0`);
  if (flags.has('--list')) console.log(`${folder.padEnd(32)} ${meta.version}`);
  if (issues.length) { problems++; console.log(`! ${folder}: ${issues.join(', ')}`); }
}
if (flags.has('--list') || flags.has('--check')) process.exit(flags.has('--check') && problems ? 1 : 0);

if (!registryDir && !rsyncTarget) { console.error('Set REGISTRY_DIR or REGISTRY_RSYNC'); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'atomium-pack-'));
let published = 0, skipped = 0;
for (const {dir, folder, meta} of packages) {
  const target = registryDir && path.join(registryDir, folder, `${meta.version}.tgz`);
  if (target && fs.existsSync(target)) { skipped++; continue; }
  if (flags.has('--dry-run')) { console.log(`would publish ${folder}@${meta.version}`); continue; }
  const file = execFileSync('npm', ['pack', dir, '--ignore-scripts', '--silent', '--pack-destination', tmp], {encoding: 'utf8'}).trim().split('\n').pop();
  if (registryDir) {
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.copyFileSync(path.join(tmp, file), target);
  } else {
    const stage = path.join(tmp, 'stage', folder);
    fs.mkdirSync(stage, {recursive: true});
    fs.copyFileSync(path.join(tmp, file), path.join(stage, `${meta.version}.tgz`));
    execFileSync('rsync', ['-a', '--ignore-existing', path.join(tmp, 'stage') + '/', rsyncTarget], {stdio: 'inherit'});
  }
  published++; console.log(`published ${folder}@${meta.version}`);
}
console.log(`${published} published, ${skipped} already in registry`);
