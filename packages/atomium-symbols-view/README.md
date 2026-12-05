##### This is a package of [Atomium](https://github.com/tldr-it-stepankutaj/atomium), a community fork of Atom. The original Atom repositories were archived by GitHub on December 15, 2022.

# Symbols View package

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![version](https://img.shields.io/github/package-json/v/tldr-it-stepankutaj/atomium-packages?filename=packages%2Fatomium-symbols-view%2Fpackage.json&label=version&color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/tree/main/packages/atomium-symbols-view)
[![GitHub Packages](https://img.shields.io/badge/GitHub%20Packages-@tldr--it--stepankutaj%2Fatomium--symbols--view-24292f?logo=github)](https://github.com/tldr-it-stepankutaj/atomium-packages/pkgs/npm/atomium-symbols-view)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/blob/main/packages/atomium-symbols-view/LICENSE.md)
[![Atomium](https://img.shields.io/badge/part%20of-Atomium-5B4FE9.svg)](https://github.com/tldr-it-stepankutaj/atomium)

Display the list of functions/methods in the editor.

If your project has a `tags`/`.tags`/`TAGS`/`.TAGS` file at the root then following are supported:

|Command|Description|Keybinding (Linux)|Keybinding (macOS)|Keybinding (Windows)|
|`symbols-view:toggle-file-symbols`|Show all symbols in current file|<kbd>ctrl-r</kbd>|<kbd>cmd-r</kbd>|<kbd>ctrl-r</kbd>|
|`symbols-view:toggle-project-symbols`|Show all symbols in the project|<kbd>ctrl-shift-r</kbd>|<kbd>cmd-shift-r</kbd>|<kbd>ctrl-shift-r</kbd>|
|`symbols-view:go-to-declaration`|Jump to the symbol under the cursor|<kbd>ctrl-alt-down</kbd>|<kbd>cmd-alt-down</kbd>||
|`symbols-view:return-from-declaration`|Return from the jump|<kbd>ctrl-alt-up</kbd>|<kbd>cmd-alt-up</kbd>||

This package uses [ctags](http://ctags.sourceforge.net).

![](https://f.cloud.github.com/assets/671378/2241860/30ef0b2e-9ce8-11e3-86e2-2c17c0885fa4.png)
