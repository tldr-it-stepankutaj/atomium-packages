# Changelog

Release history of the `atomium-packages` repository. Every tag `vX.Y.Z` publishes the packages whose version
changed; unchanged packages stay at their last version. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Per-package versions are in each `packages/<name>/package.json`.

## [Unreleased]

### Added
- Add a Terminal submenu with toggle and new terminal commands, plus a workspace shortcut.

### Fixed
- `atomium-git` 1.0.2: implements `dispose()` so Atomium's `CompositeDisposable` can clean up the Git panel.
- `atomium-github` 1.0.3: uses the maintained `atomium-superstring` fork with the macOS `iconv` fix instead of compiling upstream `superstring@2.4.4`.
- `atomium-terminal` 1.0.1: implements `dispose()` so Atomium's `CompositeDisposable` can clean up the terminal panel
  when the package is deactivated.
- Links point to pages that exist. `atomium-about` 1.0.6, `atomium-welcome` 1.0.5 and the documentation links in the
  README, CONTRIBUTING and issue templates use `https://atomium.app/docs` instead of the unreachable
  `flight-manual.atomium.app` and `atomium.app/docs/latest/...`.
- `atomium-settings-view` 1.0.4: the author link of a package card opens the GitHub owner (`atomium.app/users/<owner>`
  does not exist), and core packages without a repository link to their folder in `atomium-packages` instead of
  `github.com/atom/<name>`.
- `atomium-autocomplete-atomium-api` 1.0.3: the 1011 `descriptionMoreURL` links to a non-existent API reference were
  removed (and `update.coffee` no longer generates them).
- `atomium-notifications` 1.0.3, `atomium-autocomplete-plus` 1.0.3 and `atomium-styleguide` 1.0.3: documentation links.
- `atomium-welcome` 1.0.4: the logo wordmark now reads "Atomium", identical to the About page.
- `atomium-about` 1.0.5: the "Support Atomium" block with the Buy-me-a-coffee QR code is shown again (it had
  disappeared from the About page).
- `atomium-editorconfig` 1.0.1: the published package contained only TypeScript sources, which the installed
  editor cannot transpile at runtime ("Failed to construct 'Worker'" on activation). It now ships compiled output in
  `dist/`, built by `npm run build` (run by `npm run pack`).

### Added
- `atomium-git` 1.0.1: system-Git status in Tree View, file and hunk staging, commits, and optional per-line blame.
- `atomium-format` 1.0.0 and `atomium-lint` 1.0.0: configurable per-grammar formatter and linter commands, with clickable diagnostics in the editor gutter and panel.
- `atomium-terminal` 1.0.0: an interactive xterm.js terminal backed by node-pty, launched in the project directory.
- Five new language packages (version 1.0.0), TextMate grammars that need no native module: `atomium-language-docker`
  (Dockerfile, Containerfile), `atomium-language-kotlin`, `atomium-language-zig`, `atomium-language-terraform` and
  `atomium-language-vue` (with embedded TypeScript/JavaScript and CSS). Grammars come from the Moby, VS Code Kotlin,
  Zig, HashiCorp and Vue projects; the licenses are in each package's `LICENSE.md`.
- `atomium-editorconfig` 1.0.0: applies `.editorconfig` rules (indent style and size, line endings, trailing
  whitespace, final newline) to open editors.
- Five new syntax themes (version 1.0.0): `atomium-catppuccin-mocha-syntax`, `atomium-tokyo-night-syntax`,
  `atomium-dracula-syntax`, `atomium-github-dark-syntax` and `atomium-nord-syntax`. They are derived from the One Dark
  Syntax stylesheets with the palette moved to `styles/colors.less`; the One UI themes adapt to their background.

### Changed
- `atomium-tree-view` 1.0.3: file and directory status is refreshed from the system Git executable, including untracked files.
- `README.md` and `CONTRIBUTING.md` describe the current package set (105 packages), the release flow without the old
  rsync secrets, and the registry API served for `atomium.app`.
- `atomium-whitespace` 1.0.3: `trim_trailing_whitespace` and `insert_final_newline` from `.editorconfig` take
  precedence over its own settings.

## [1.0.6] - 2026-12-05

### Fixed
- `atomium-language-json` 1.0.3: the package no longer requires `atomium` at load time, which broke the V8
  startup snapshot of the editor.

## [1.0.5] - 2026-12-01

### Changed
- `atomium-about` 1.0.4: release-notes link points to the project's releases (there was no release yet at the time
  of the previous version); the support section explains how support helps the project.
- `atomium-welcome` 1.0.3: removed the Git/GitHub and Teletype sections of the guide.

## [1.0.4] - 2026-11-29

### Fixed
- `atomium-settings-view` 1.0.3: package data fetched from the registry is cached for 10 minutes instead of 12
  hours, so *Install* and *Updates* show current versions.

## [1.0.3] - 2026-11-20

### Changed
- `atomium-about` 1.0.3: Atomium logo and name, link to the community discussions, support QR code in place of
  the automatic-update notice.

## [1.0.2] - 2026-11-18

### Added
- `atomium-language-json`: `json:format` command with menu and keymap entries.

### Changed
- All packages unified at version 1.0.2 (the bundled `markdown-preview` is kept at 1.0.0 in the editor).
- Telemetry removed: `metrics`, `exception-reporting`, the consent pane in `welcome`; reporter proxies in other
  packages are no-ops.

### Fixed
- Tree-sitter grammars (Go, JSON) failed to load from the packaged editor.

## [1.0.1] - 2026-11-15

### Changed
- Packages published to GitHub Packages as `@tldr-it-stepankutaj/atomium-<name>`.

## [1.0.0] - 2026-11-01

Initial release: all bundled packages of Atomium in one repository, each named `atomium-<name>`
(28 first-party packages, modernized `tree-view`, and the former community packages; sources and upstream
commits are listed in `UPSTREAM.txt`).

[Unreleased]: https://github.com/tldr-it-stepankutaj/atomium-packages/compare/v1.0.6...HEAD
[1.0.6]: https://github.com/tldr-it-stepankutaj/atomium-packages/releases/tag/v1.0.6
[1.0.5]: https://github.com/tldr-it-stepankutaj/atomium-packages/releases/tag/v1.0.5
[1.0.4]: https://github.com/tldr-it-stepankutaj/atomium-packages/releases/tag/v1.0.4
[1.0.3]: https://github.com/tldr-it-stepankutaj/atomium-packages/releases/tag/v1.0.3
[1.0.2]: https://github.com/tldr-it-stepankutaj/atomium-packages/releases/tag/v1.0.2
[1.0.1]: https://github.com/tldr-it-stepankutaj/atomium-packages/releases/tag/v1.0.1
[1.0.0]: https://github.com/tldr-it-stepankutaj/atomium-packages/releases/tag/v1.0.0
