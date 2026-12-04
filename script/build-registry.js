#!/usr/bin/env node
// Builds the registry index for the Atomium package registry API (https://api.atomium.app/api, registry-server.js in
// Kubernetes) from packages/*/package.json:
//
//   <out>/registry.json   JSON array of package documents (name, versions, releases.latest, metadata, readme, ...)
//
// CI (.github/workflows/build-publish.yml, job registry-index) uploads it as the asset registry.json of the Release
// "packages"; the server loads it from there (REGISTRY_SOURCE_URL) and answers search/filter queries.
//
// Version history: the index keeps every version that was ever published. Before building, the previously published
// registry.json (REGISTRY_PREVIOUS_URL, default: the one in the Release) is fetched and its versions are merged with the
// current package.json versions. Old tarballs stay in the Release and are never deleted.
//
// Tarballs are GitHub Release assets: https://github.com/<repo>/releases/download/packages/<name>-<version>.tgz
// (uploaded by CI, see build-publish.yml).
//
//   node script/build-registry.js [--out site]     env: GITHUB_REPOSITORY=owner/repo, REGISTRY_PREVIOUS_URL
const fs = require('fs');
const path = require('path');

const repo = process.env.GITHUB_REPOSITORY || 'tldr-it-stepankutaj/atomium-packages';
const out = path.resolve(process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'site');
const root = path.resolve(__dirname, '..', 'packages');
const releaseUrl = `https://github.com/${repo}/releases/download/packages`;
const tarballUrl = (name, version) => `${releaseUrl}/${name}-${version}.tgz`;
const previousUrl = process.env.REGISTRY_PREVIOUS_URL || `${releaseUrl}/registry.json`;

const semverKey = v => String(v).split(/[.+-]/).slice(0, 3).map(n => parseInt(n, 10) || 0);
const cmp = (a, b) => { const x = semverKey(a), y = semverKey(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

// Previously published index by package name (empty when there is none yet or it is unreachable).
async function fetchPrevious() {
  try {
    const res = await fetch(previousUrl, {redirect: 'follow', signal: AbortSignal.timeout(30000)});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const docs = await res.json();
    return new Map(docs.filter(d => d && d.name && d.versions).map(d => [d.name, d]));
  } catch (e) {
    console.warn(`previous index not available (${previousUrl}: ${e.message}); history starts from the current versions`);
    return new Map();
  }
}

async function main() {
  const previous = await fetchPrevious();
  const docs = [];
  let restored = 0;
  for (const folder of fs.readdirSync(root).sort()) {
    const pj = path.join(root, folder, 'package.json');
    if (!fs.existsSync(pj)) continue;
    const meta = JSON.parse(fs.readFileSync(pj, 'utf8'));
    const readmeFile = fs.readdirSync(path.join(root, folder)).find(f => /^readme(\.(md|markdown|txt))?$/i.test(f));
    const version = meta.version;
    const versionMeta = {...meta, name: meta.name, version, dist: {tarball: tarballUrl(meta.name, version)}};
    // older versions from the previous index; the current package.json wins for its own version
    const old = previous.get(meta.name);
    const versions = {...(old ? old.versions : {}), [version]: versionMeta};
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
  fs.rmSync(out, {recursive: true, force: true});
  fs.mkdirSync(out, {recursive: true});
  fs.writeFileSync(path.join(out, 'registry.json'), JSON.stringify(docs));
  console.log(`registry: ${docs.length} packages -> ${out}/registry.json (${restored} older versions kept from the previous index)`);
}

main().catch(e => { console.error(e); process.exit(1); });
