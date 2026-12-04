# atomium-packages

All Atomium packages used by Atomium, one folder per package in `packages/`.

- 28 first-party packages (themes, `about`, `git-diff`, `welcome`, ...) copied from `atomium/packages`.
- `github`, `tree-view`: our modernized forks (from `atomium-github`, `atomium-tree-view`).
- 63 former `atomium/*` packages, source taken at the commit pinned in Atomium's `package.json`
  (listed in `UPSTREAM.txt`: name, upstream repo, commit). History was not kept.
- Every package has version `1.0.0` (like Atomium, apm and the libs); `engines.atomium` was lowered to `>=1.0.0` where needed.

## Development
    npm install            # typescript, oxlint, oxfmt
    npm run typecheck      # tsc in every package that has a tsconfig.json
    npm run lint           # oxlint;  npm run fmt  # oxfmt (singleQuote)

Packages are TypeScript. A package is *typed* when it has a `tsconfig.json` (extends `tsconfig.base.json`,
types for the `atomium` global/module live in `types/atomium.d.ts`) and its files have no `// @ts-nocheck`.
Typed so far: `go-to-line`, `dalek`, `autoflow`, `update-package-dependencies`, `link`, `one-dark-ui`,
`one-light-ui`, `language-rust-bundled`. To type another package: remove `// @ts-nocheck`, add the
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

A release of the tarballs themselves: `git tag v1.0.0 && git push --tags` attaches `dist/*.tgz` to a GitHub Release.

## GitHub Packages (npm)
Every push to `main` also publishes the packages to https://github.com/orgs/tldr-it-stepankutaj/packages as
`@tldr-it-stepankutaj/<name>` (GitHub Packages requires scoped names; the Atomium package itself stays `<name>`).
Use one from another project with an npm alias, so it keeps its plain name in `node_modules`:

    # .npmrc
    @tldr-it-stepankutaj:registry=https://npm.pkg.github.com
    //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}     # a token with read:packages
    # package.json
    "tree-view": "npm:@tldr-it-stepankutaj/tree-view@1.0.0"

## Static apm registry (GitHub Pages + Releases, no server)

CI (`build-publish.yml`, push to main) uploads new `dist/*.tgz` to the rolling Release `packages`
and deploys `script/build-registry.js` output to GitHub Pages:
`https://atomium.app/api` (served from Kubernetes, see below; the GitHub Pages copy `https://<owner>.github.io/atomium-packages/api` remains as the data source / fallback) (`packages/<name>`, `packages/search`, `packages/featured`, `themes/featured`).
apm uses it by default (`ATOMIUM_API_URL` overrides). One-time setup: Settings > Pages > Source: **GitHub Actions**; repo must be public
(or Pages available on the plan). Release a package by bumping `version` in its `package.json`; only the current
version of each package is listed. Try locally: `node script/build-registry.js` (writes `site/`).

### Version history
The registry lists every version that was ever deployed, not just the current one. On each deploy
`build-registry.js` fetches the previous index (`REGISTRY_PREVIOUS_URLS`, default `https://atomium.app/api`, then `api.atomium.app`, then the
github.io URL) and merges its versions with the current `package.json` versions; `releases.latest` is the highest semver.
`packages/search`, `featured` and `themes/featured` list only the latest version of each package. Old tarballs stay in the
Release `packages` (never delete assets), so `apm install <name>@<old version>` keeps working. If no previous deployment is
reachable the index is built from current versions only, so do not break the registry URL between deploys.

### `atomium.app/api` (Kubernetes)
The public registry is `https://atomium.app/api`, served by `registry-server.js` (repo `apm`, image `ghcr.io/<owner>/atomium-registry`)
in the Kubernetes cluster. It loads `registry.json` (release asset of `packages`, uploaded by the `registry-index` job) and answers
`?q=` filters on the server; tarballs are redirected to the GitHub Release. The root of `atomium.app` is reserved for a future website.
GitHub Pages therefore must NOT use `atomium.app` / `api.atomium.app` as a custom domain (remove it in Settings > Pages) -
the `github.io` URL keeps working. Set `PAGES_CNAME` only if you ever want a custom Pages domain again (writes `site/CNAME`).
