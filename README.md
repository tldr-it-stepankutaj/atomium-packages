# atomium-packages

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE.md)
[![last commit](https://img.shields.io/github/last-commit/tldr-it-stepankutaj/atomium-packages?color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/commits/main)

All packages bundled with [Atomium](https://github.com/tldr-it-stepankutaj/atomium), one folder per package in `packages/`.

- 105 packages: 39 language grammars, 17 themes (UI and syntax) and 49 tools (`tree-view`, `settings-view`, `welcome`,
  `about`, `autocomplete-*`, ...). Browse them on [atomium.app/packages](https://atomium.app/packages).
- Every folder is named `atomium-<name>` (same for the `name` in its `package.json`); author: Stepan Kutaj, original authors in `contributors`.
- Most packages come from Atom's bundled set, with the source taken at the commit pinned in Atomium's `package.json`
  (listed in `UPSTREAM.txt`: name, upstream repo, commit; history was not kept). `github` and `tree-view` are our
  modernized forks.
- Written for Atomium: `atomium-editorconfig`, the syntax themes Catppuccin Mocha, Tokyo Night, Dracula, GitHub Dark and
  Nord, and the language packages for Dockerfile, Kotlin, Zig, Terraform and Vue (TextMate grammars from the projects named in
  each package's `LICENSE.md`).
- Packages are versioned independently (see `npm run list`); `engines.atomium` was lowered to `>=1.0.0` where needed.

## Development
    npm install            # typescript, oxlint, oxfmt
    npm run typecheck      # tsc in every package that has a tsconfig.json
    npm run lint           # oxlint;  npm run fmt  # oxfmt (singleQuote)

Packages are TypeScript. A package is *typed* when it has a `tsconfig.json` (extends `tsconfig.base.json`,
types for the `atomium` global/module live in `types/atomium.d.ts`) and its files have no `// @ts-nocheck`.
Typed so far: `atomium-autoflow`, `atomium-editorconfig`, `atomium-go-to-line`, `atomium-language-rust-bundled`,
`atomium-link`, `atomium-one-dark-ui`, `atomium-one-light-ui`, `atomium-tree-view` and `atomium-update-package-dependencies`. To type another package: remove `// @ts-nocheck`, add the
`tsconfig.json`, fix what `npm run typecheck` reports (extend `types/atomium.d.ts` as needed).
`npm run pack` builds packages that define a `build` script (`tree-view`, `editorconfig`) before packing. A package installed with
`apm` runs without the editor's build step, so it has to ship compiled JavaScript (as `editorconfig` does in `dist/`).

## Release
Bump `version` in the package's `package.json` (and `package-lock.json`), add a line to `CHANGELOG.md`, and merge the pull request
into `main`; `.github/workflows/build-publish.yml` packs every package and uploads versions the registry does not have yet.

    npm run list                                   # packages and versions
    npm run check                                  # name/engines sanity check (CI runs it too)

No secrets are needed beyond the workflow's own `GITHUB_TOKEN`. (`script/publish-registry.js` can still copy tarballs to a local
registry directory with `REGISTRY_DIR`, or to a host with `REGISTRY_RSYNC`; CI only uses its `--check` mode.)

A release of the tarballs themselves: `git tag vX.Y.Z && git push --tags` attaches `dist/*.tgz` to a GitHub Release.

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
Kubernetes cluster (definition: repo `code-sentinel-aws`, `gitops/charts/atomium-registry`). The apex `atomium.app` is the project website; it
generates its package pages (`/packages/<name>`) from the same `registry.json`.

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

GitHub Pages are not used. An old copy of the registry that may still be served from `tldr-it-stepankutaj.github.io/atomium-packages`
is stale (turn Pages off in Settings > Pages); apm and the site use `api.atomium.app` and the Release.

## Contributing, changelog, license

See [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) and [SECURITY.md](SECURITY.md).
Released under the [MIT license](LICENSE.md); individual packages keep their original authors in `contributors`.
Related: [atomium](https://github.com/tldr-it-stepankutaj/atomium), [apm](https://github.com/tldr-it-stepankutaj/apm),
[atomium-libs](https://github.com/tldr-it-stepankutaj/atomium-libs).
