# atomium-packages

All Atom packages used by Atomium, one folder per package in `packages/`.

- 28 first-party packages (themes, `about`, `git-diff`, `welcome`, ...) copied from `atomium/packages`.
- `github`, `tree-view`: our modernized forks (from `atomium-github`, `atomium-tree-view`).
- 63 former `atom/*` packages, source taken at the commit pinned in Atomium's `package.json`
  (listed in `UPSTREAM.txt`: name, upstream repo, commit). History was not kept.
- Every package has version `1.0.0` (like Atomium, apm and the libs); `engines.atom` was lowered to `>=1.0.0` where needed.

## Release
Bump `version` in the package's `package.json` and push to `main`; `.github/workflows/build-publish.yml`
packs every package and uploads versions the registry does not have yet.

    npm run list                                   # packages and versions
    npm run check                                  # name/engines sanity check
    REGISTRY_DIR=../apm/registry npm run publish-registry
    REGISTRY_RSYNC=user@host:/srv/registry/ npm run publish-registry   # what CI does

Secrets needed in GitHub: `REGISTRY_RSYNC`, `REGISTRY_SSH_KEY`.

A release of the tarballs themselves: `git tag v1.0.0 && git push --tags` attaches `dist/*.tgz` to a GitHub Release.
