#!/usr/bin/env node
// Builds a static, server-less package registry for apm into site/ (publish it on GitHub Pages):
//
//   site/api/packages/<name>     package document (versions, releases.latest, dist.tarball, readme)
//   site/api/packages/search     every package (apm filters by query/type on the client)
//   site/api/packages/featured   all non-theme packages
//   site/api/themes/featured     all themes
//
// Tarballs are GitHub Release assets: https://github.com/<repo>/releases/download/packages/<name>-<version>.tgz
// (upload them with `gh release upload packages dist/*.tgz`, see .github/workflows/build-publish.yml).
//
//   node script/build-registry.js [--out site]     env: GITHUB_REPOSITORY=owner/repo
const fs = require('fs');
const path = require('path');

const repo = process.env.GITHUB_REPOSITORY || 'tldr-it-stepankutaj/atomium-packages';
const out = path.resolve(process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'site');
const root = path.resolve(__dirname, '..', 'packages');
const tarballUrl = (name, version) => `https://github.com/${repo}/releases/download/packages/${name}-${version}.tgz`;

const docs = [];
for (const folder of fs.readdirSync(root).sort()) {
  const pj = path.join(root, folder, 'package.json');
  if (!fs.existsSync(pj)) continue;
  const meta = JSON.parse(fs.readFileSync(pj, 'utf8'));
  const readmeFile = fs.readdirSync(path.join(root, folder)).find(f => /^readme(\.(md|markdown|txt))?$/i.test(f));
  const version = meta.version;
  const versionMeta = {...meta, name: meta.name, version, dist: {tarball: tarballUrl(meta.name, version)}};
  docs.push({
    name: meta.name,
    versions: {[version]: versionMeta},
    releases: {latest: version},
    metadata: versionMeta,
    repository: meta.repository,
    readme: readmeFile ? fs.readFileSync(path.join(root, folder, readmeFile), 'utf8') : '',
    downloads: 0,
    stargazers_count: 0
  });
}

const write = (rel, data) => {
  const file = path.join(out, rel);
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, JSON.stringify(data));
};
fs.rmSync(out, {recursive: true, force: true});
for (const d of docs) write(`api/packages/${d.name}`, d);
const isTheme = d => !!d.metadata.theme;
write('api/packages/search', docs);
write('api/packages/featured', docs.filter(d => !isTheme(d)));
write('api/themes/featured', docs.filter(isTheme));
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><title>Atomium packages</title><h1>Atomium packages</h1><p>${docs.length} packages. Registry for apm: <code>ATOM_API_URL=https://${repo.split('/')[0]}.github.io/${repo.split('/')[1]}/api</code></p>`);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log(`registry: ${docs.length} packages -> ${out}`);
