#!/usr/bin/env node
// Builds a static, server-less package registry for apm into site/ (publish it on GitHub Pages):
//
//   site/api/packages/<name>     package document (versions, releases.latest, dist.tarball, readme)
//   site/api/packages/search     every package (apm filters by query/type on the client)
//   site/api/packages/featured   all non-theme packages
//   site/api/themes/featured     all themes
//
// Version history: the registry keeps every version that was ever published. Before building, the previously
// deployed index is fetched (REGISTRY_PREVIOUS_URLS, default https://atomium.app/api, then api.atomium.app, then the github.io URL) and
// its versions are merged with the current package.json versions. Tarballs of old versions stay in the Release.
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

const semverKey = v => String(v).split(/[.+-]/).slice(0, 3).map(n => parseInt(n, 10) || 0);
const cmp = (a, b) => { const x = semverKey(a), y = semverKey(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

const [owner, repoName] = repo.split('/');
const previousUrls = (process.env.REGISTRY_PREVIOUS_URLS || `https://atomium.app/api,https://api.atomium.app/api,https://${owner}.github.io/${repoName}/api`)
  .split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean);

// Previously deployed package document (null when no deployment has it or none is reachable).
async function fetchPrevious(name) {
  for (const base of previousUrls) {
    try {
      const res = await fetch(`${base}/packages/${encodeURIComponent(name)}`, {signal: AbortSignal.timeout(15000)});
      if (!res.ok) continue;
      const doc = await res.json();
      if (doc && doc.name === name && doc.versions) return doc;
    } catch (e) { /* try the next URL */ }
  }
  return null;
}

async function main() {
const docs = [];
let restored = 0;
for (const folder of fs.readdirSync(root).sort()) {
  const pj = path.join(root, folder, 'package.json');
  if (!fs.existsSync(pj)) continue;
  const meta = JSON.parse(fs.readFileSync(pj, 'utf8'));
  const readmeFile = fs.readdirSync(path.join(root, folder)).find(f => /^readme(\.(md|markdown|txt))?$/i.test(f));
  const version = meta.version;
  const versionMeta = {...meta, name: meta.name, version, dist: {tarball: tarballUrl(meta.name, version)}};
  // history: older versions from the previous deployment; the current package.json wins for its own version
  const previous = await fetchPrevious(meta.name);
  const versions = {...(previous ? previous.versions : {}), [version]: versionMeta};
  const latest = Object.keys(versions).sort(cmp).pop();
  restored += Object.keys(versions).length - 1;
  docs.push({
    name: meta.name,
    versions,
    releases: {latest},
    metadata: versions[latest],
    repository: versions[latest].repository || meta.repository,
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
// listings carry only the latest version of each package (keeps them small); package documents have all versions
const listed = docs.map(d => ({...d, versions: {[d.releases.latest]: d.versions[d.releases.latest]}}));
// full index (all versions of every package): source for the server-side registry in Kubernetes (REGISTRY_SOURCE_URL)
write('registry.json', docs);
write('api/packages/search', listed);
write('api/packages/featured', listed.filter(d => !isTheme(d)));
write('api/themes/featured', listed.filter(isTheme));
const apiUrl = process.env.REGISTRY_PUBLIC_URL || previousUrls[0];
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><title>Atomium packages</title><h1>Atomium packages</h1><p>${docs.length} packages. Registry for apm: <code>ATOMIUM_API_URL=${apiUrl}</code></p>`);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
// optional custom domain for GitHub Pages (PAGES_CNAME); by default none: atomium.app/api is served from Kubernetes
if (process.env.PAGES_CNAME) fs.writeFileSync(path.join(out, 'CNAME'), `${process.env.PAGES_CNAME}\n`);
console.log(`registry: ${docs.length} packages -> ${out} (${restored} older versions kept from previous deployment)`);
}

main().catch(e => { console.error(e); process.exit(1); });
