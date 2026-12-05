##### This is a package of [Atomium](https://github.com/tldr-it-stepankutaj/atomium), a community fork of Atom. The original Atom repositories were archived by GitHub on December 15, 2022.

# Open on GitHub package

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![version](https://img.shields.io/github/package-json/v/tldr-it-stepankutaj/atomium-packages?filename=packages%2Fatomium-open-on-github%2Fpackage.json&label=version&color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/tree/main/packages/atomium-open-on-github)
[![GitHub Packages](https://img.shields.io/badge/GitHub%20Packages-@tldr--it--stepankutaj%2Fatomium--open--on--github-24292f?logo=github)](https://github.com/tldr-it-stepankutaj/atomium-packages/pkgs/npm/atomium-open-on-github)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/blob/main/packages/atomium-open-on-github/LICENSE.md)
[![Atomium](https://img.shields.io/badge/part%20of-Atomium-5B4FE9.svg)](https://github.com/tldr-it-stepankutaj/atomium)

Provides commands to quickly view the current file on GitHub.com (The Website).

## Usage

When editing a file in Atomium, use the command palette or keyboard shortcuts to:

- Open the file on github.com <kbd>alt-g, o</kbd>
- Open the blame view for the file on github.com <kbd>alt-g, b</kbd>
- Open the history view for the file on github.com <kbd>alt-g, h</kbd>
- Open the issues view for the repository the file belongs to on github.com <kbd>alt-g, i</kbd>
- Open the pull requests view for the repository the file belongs to on github.com <kbd>alt-g, p</kbd>
- Open the compare page for the current branch on github.com <kbd>alt-g, r</kbd>
- Copy the github.com URL for the currently selected lines <kbd>alt-g, c</kbd>

![Command Palette](https://f.cloud.github.com/assets/671378/2241755/23cb72f8-9ce2-11e3-9109-36c76a030f6a.png)

## Remote URL detection

The GitHub repository URL is guessed from the current branch and Git remote information. To override the defaults, you can use `git config` to set the remote and branch name:

```
git config atomium.open-on-github.remote upstream
git config atomium.open-on-github.branch some-branch
```

---

Inspired by the [GitHub Tools package][github-tools] for Sublime Text 2.

[github-tools]: https://github.com/temochka/sublime-text-2-github-tools
