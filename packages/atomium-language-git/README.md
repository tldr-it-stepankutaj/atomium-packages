##### This is a package of [Atomium](https://github.com/tldr-it-stepankutaj/atomium), a community fork of Atom. The original Atom repositories were archived by GitHub on December 15, 2022.

# Git editing support in Atomium

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![version](https://img.shields.io/github/package-json/v/tldr-it-stepankutaj/atomium-packages?filename=packages%2Fatomium-language-git%2Fpackage.json&label=version&color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/tree/main/packages/atomium-language-git)
[![GitHub Packages](https://img.shields.io/badge/GitHub%20Packages-@tldr--it--stepankutaj%2Fatomium--language--git-24292f?logo=github)](https://github.com/tldr-it-stepankutaj/atomium-packages/pkgs/npm/atomium-language-git)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/blob/main/packages/atomium-language-git/LICENSE.md)
[![Atomium](https://img.shields.io/badge/part%20of-Atomium-5B4FE9.svg)](https://github.com/tldr-it-stepankutaj/atomium)

Adds syntax highlighting to Git commit, merge, and rebase messages edited in Atomium.

You can configure Atomium to be your Git editor with the following command:

```sh
git config --global core.editor "atomium --wait"
```

## Commit message highlighting

This package uses warning and error highlighting to help bring attention to some violations of [standard conventions around commit message best practices](http://chris.beams.io/posts/git-commit/#seven-rules):

1. If the subject line goes beyond 50 characters and again if it goes beyond 72 characters
1. If the subject line begins with a lower-case letter (emoji at the beginning of the subject line won't be highlighted)
1. If the subject line ends with a period
1. If any non-comment body line goes beyond 72 characters

## Diff highlighting

If [language-diff](https://atomium.app/packages/language-diff) is installed, the
diff part of `git commit --verbose` messages is highlighted as well.

## Background

Originally [converted](http://flight-manual.atomium.app/hacking-atomium/sections/converting-from-textmate) from the [Git TextMate bundle](https://github.com/textmate/git.tmbundle).

Contributions are greatly appreciated. Please fork this repository and open a pull request to add snippets, make grammar tweaks, etc.
