# Contributing to atomium-packages

This repository holds every package bundled with [Atomium](https://github.com/tldr-it-stepankutaj/atomium)
(themes, language grammars, `tree-view`, `settings-view`, `welcome`, ...), one folder per package in `packages/`.
General guidelines are in the [Atomium contributing guide](https://github.com/tldr-it-stepankutaj/atomium/blob/main/CONTRIBUTING.md);
questions go to [Discussions](https://github.com/tldr-it-stepankutaj/atomium/discussions).

## Development

```sh
npm install            # typescript, oxlint, oxfmt
npm run typecheck      # tsc in every package that has a tsconfig.json
npm run lint           # oxlint
npm run fmt            # oxfmt (singleQuote)
npm run check          # name / engines sanity check of every package
npm run list           # packages and versions
npm run pack           # build + pack every package into dist/*.tgz
```

To try a change in the editor, build Atomium with the package temporarily pointed at your tarball
(`"atomium-<name>": "file:../atomium-packages/dist/atomium-<name>-<version>.tgz"` in Atomium's `package.json`),
or copy the package folder into `~/.atomium/packages/`.

Rules for packages:

- The folder, the `name` in `package.json` and the config namespace are `atomium-<name>`; commands, CSS classes
  and service names keep their old names (compatibility with user keymaps and themes).
- Code that runs when Atomium builds its V8 snapshot must not touch Node/Electron APIs at load time and must not
  `require('atomium')` at top level; do that inside `activate()`. Every bundled package with a `main` must also be
  required in Atomium's `src/initialize-application-window.ts`.
- Packages are TypeScript. A package is *typed* when it has a `tsconfig.json` extending `tsconfig.base.json`
  and no `// @ts-nocheck`; extend `types/atomium.d.ts` when needed.
- New runtime files must be listed in `files` (or not ignored) so they end up in the tarball.

## Pull requests and releases

1. Make your change and add a line to `CHANGELOG.md` (*Unreleased*).
2. **Bump `version`** in the package's `package.json` (and `package-lock.json`) – GitHub Packages refuses to
   republish an existing version, and Atomium picks packages up by version.
3. Merge the pull request into `main`. `.github/workflows/build-publish.yml` packs everything and publishes the versions that do not
   exist yet to GitHub Packages (`@tldr-it-stepankutaj/atomium-<name>`) and the registry.
4. In the Atomium repository bump the alias and `packageDependencies` entry of the package, then run
   `npm install --package-lock-only --ignore-scripts` and commit `package.json` and `package-lock.json`.

A tagged release (`git tag vX.Y.Z && git push --tags`) additionally attaches `dist/*.tgz` to a GitHub Release.
Never delete Release assets: old versions stay installable (`apm install <name>@<version>`).

## Commit messages and branch rules

### Format

Commit messages and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <summary>

<optional body: what and why, wrapped at ~72 characters>

<optional footer: Fixes #123, BREAKING CHANGE: ...>
```

| Type | Use for |
| --- | --- |
| `feat` | a new user-visible feature |
| `fix` | a bug fix |
| `docs` | documentation only |
| `style` | formatting, whitespace (no code change) |
| `refactor` | code change that neither fixes a bug nor adds a feature |
| `perf` | performance improvement |
| `test` | adding or fixing tests |
| `build` | build system, dependencies, packaging |
| `ci` | CI / workflow configuration |
| `chore` | maintenance that fits nowhere else (version bumps, tooling) |
| `revert` | reverting an earlier commit |

Rules: lowercase type, optional scope in parentheses (a package, module or area, e.g. `tree-view`, `install`),
a colon and a space, then a short imperative summary without a trailing period, ideally up to 72 characters.
Mark a breaking change with `!` after the type (`feat(api)!: drop the legacy option`) or a `BREAKING CHANGE:` footer.

Examples:

```
feat(language-json): add json:format command
fix(tree-view): keep selection after rename
docs: describe the release process
build(deps): bump esbuild to 0.25
ci: run commit lint on pull requests
chore: release 1.0.2
```

### How it is checked

- The **Commit lint** workflow runs on every pull request. It checks every commit in the PR and the PR title
  (with squash merging the title becomes the commit on `main`, so it matters most). The rules are in
  `.commitlintrc.json` (the `@commitlint/config-conventional` preset).
- To check locally before you push, enable the bundled hook once: `git config core.hooksPath .githooks`.
- If the check fails, read the message in the workflow log. Fix the title by editing the PR; fix a commit message with
  `git commit --amend` (last commit) or `git rebase -i` (older ones) and `git push --force-with-lease` on your branch.
- Merge commits, reverts and `fixup!`/`squash!` commits created by git are tolerated locally; squash them before merging.

### Branch rules

`main` is protected: changes arrive through pull requests, and force pushes and branch deletion are blocked.
Only the repository owner can bypass this. Keep pull requests small and use the pull request template.

## License

By contributing you agree that your contributions are licensed under the [MIT license](LICENSE.md).
