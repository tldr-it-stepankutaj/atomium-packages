# atomium-packages

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE.md)
[![last commit](https://img.shields.io/github/last-commit/tldr-it-stepankutaj/atomium-packages?color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/commits/main)

All packages bundled with [Atomium](https://github.com/tldr-it-stepankutaj/atomium), one folder per package in `packages/`.

- Every folder is named `atomium-<name>` (same for the `name` in its `package.json`); author: Stepan Kutaj, original authors in `contributors`.
- 28 first-party packages (themes, `about`, `git-diff`, `welcome`, ...) copied from `atomium/packages`.
- `github`, `tree-view`: our modernized forks (from `atomium-github`, `atomium-tree-view`).
- 63 former `atomium/*` packages, source taken at the commit pinned in Atomium's `package.json`
  (listed in `UPSTREAM.txt`: name, upstream repo, commit). History was not kept.
- Packages are versioned independently (most are at `1.0.2`; see `npm run list`); `engines.atomium` was lowered to `>=1.0.0` where needed.

## Development
    npm install            # typescript, oxlint, oxfmt
    npm run typecheck      # tsc in every package that has a tsconfig.json
    npm run lint           # oxlint;  npm run fmt  # oxfmt (singleQuote)

Packages are TypeScript. A package is *typed* when it has a `tsconfig.json` (extends `tsconfig.base.json`,
types for the `atomium` global/module live in `types/atomium.d.ts`) and its files have no `// @ts-nocheck`.
Typed so far: `atomium-go-to-line`, `atomium-autoflow`, `atomium-update-package-dependencies`, `atomium-link`,
`atomium-one-dark-ui`, `atomium-one-light-ui`, `atomium-language-rust-bundled`. To type another package: remove `// @ts-nocheck`, add the
`tsconfig.json`, fix what `npm run typecheck` reports (extend `types/atomium.d.ts` as needed).
`npm run pack` builds packages that define a `build` script (tree-view) before packing.

## Release
Bump `version` in the package's `package.json` and push to `main`; `.github/workflows/build-publish.yml`
packs every package and uploads versions the registry does not have yet.

    npm run list                                   # packages and versions
    npm run check                                  # name/engines sanity check
    REGISTRY_DIR=../apm/registry npm run publish-registry
    REGISTRY_RSYNC=user@host:/srv/registry/ npm run publish-registry   # what CI does

Secrets needed in GitHub: `REGISTRY_RSYNC`, `REGISTRY_SSH_KEY`.

A release of the tarballs themselves: `git tag v1.0.2 && git push --tags` attaches `dist/*.tgz` to a GitHub Release.

## GitHub Packages (npm)
Every push to `main` also publishes the packages to https://github.com/orgs/tldr-it-stepankutaj/packages as
`@tldr-it-stepankutaj/atomium-<name>` (GitHub Packages requires scoped names). The folder, the `name` in `package.json` and the config namespace are `atomium-<name>` too
(`packages/atomium-tree-view`, `atomium-tree-view.hideVcsIgnoredFiles`); commands (`tree-view:toggle`), CSS classes and service names are unchanged,
and `displayName` keeps the readable title. Use a package from another project like this:

    # .npmrc
    @tldr-it-stepankutaj:registry=https://npm.pkg.github.com
    //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}     # a token with read:packages
    # package.json
    "atomium-tree-view": "npm:@tldr-it-stepankutaj/atomium-tree-view@1.0.2"

## Registry API: https://api.atomium.app/api

apm gets packages from `https://api.atomium.app/api` (`packages?q=`, `packages/search?q=`, `packages/<name>`, `packages/featured`,
`themes/featured`). It is `script/registry-server.js` (repo `apm`, image `ghcr.io/<owner>/atomium-registry`) running in the
Kubernetes cluster (definition: repo `code-sentinel-aws`, `gitops/charts/atomium-registry`). The apex `atomium.app` is reserved
for a future website.

How a release flows (`build-publish.yml`, push to `main`):
1. `release-assets` uploads new `dist/*.tgz` to the Release `packages` (existing assets are never overwritten or deleted),
2. `registry-index` runs `node script/build-registry.js` and uploads `registry.json` to the same Release (`--clobber`),
3. the API reloads `registry.json` every 5 minutes (`REGISTRY_REFRESH_SECONDS`) and redirects tarball downloads to the Release.

Release a package by bumping `version` in its `package.json` and pushing to `main`.

### Version history
`registry.json` lists every version that was ever published, not just the current one. Each run of `build-registry.js` fetches
the previously published `registry.json` (`REGISTRY_PREVIOUS_URL`, default: the Release asset) and merges its versions with the
current `package.json` versions; `releases.latest` is the highest semver. `packages?q=`, `search`, `featured` and `themes/featured`
list only the latest version of each package, `packages/<name>` has all versions. Old tarballs stay in the Release, so
`apm install <name>@<old version>` keeps working. Never delete Release assets. If the previous index is unreachable, history starts
again from the current versions.

GitHub Pages are no longer used (no custom domain needed, Settings > Pages can be turned off).

## Contributing, changelog, license

See [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) and [SECURITY.md](SECURITY.md).
Released under the [MIT license](LICENSE.md); individual packages keep their original authors in `contributors`.
Related: [atomium](https://github.com/tldr-it-stepankutaj/atomium), [apm](https://github.com/tldr-it-stepankutaj/apm),
[atomium-libs](https://github.com/tldr-it-stepankutaj/atomium-libs).
