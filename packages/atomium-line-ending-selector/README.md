##### This is a package of [Atomium](https://github.com/tldr-it-stepankutaj/atomium), a community fork of Atom. The original Atom repositories were archived by GitHub on December 15, 2022.

# Line Ending Selector package

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![version](https://img.shields.io/github/package-json/v/tldr-it-stepankutaj/atomium-packages?filename=packages%2Fatomium-line-ending-selector%2Fpackage.json&label=version&color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/tree/main/packages/atomium-line-ending-selector)
[![GitHub Packages](https://img.shields.io/badge/GitHub%20Packages-@tldr--it--stepankutaj%2Fatomium--line--ending--selector-24292f?logo=github)](https://github.com/tldr-it-stepankutaj/atomium-packages/pkgs/npm/atomium-line-ending-selector)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/blob/main/packages/atomium-line-ending-selector/LICENSE.md)
[![Atomium](https://img.shields.io/badge/part%20of-Atomium-5B4FE9.svg)](https://github.com/tldr-it-stepankutaj/atomium)

![status bar tile](https://cloud.githubusercontent.com/assets/1305617/9274149/6b317568-4293-11e5-83ba-614a6c0d9890.png)

This is an [Atomium](https://atomium.app) package that displays the current line ending type of a file: `CRLF` (Windows), `LF` (Unix), or `Mixed` (both). It also lets you change the line ending of a file.

## To Use

When the package is activated it will show the current line ending of the file in the right side of the status-bar. If a new file is created the line ending will start with the system default: `CRLF` for Windows, `LF` for Mac and Linux, and `CR` for old-style Mac files. If a file contains multiple line-ending types it will display `Mixed`.

### Changing a File's Line Ending

You can click the line ending in the status-bar to open a modal with the line ending options. Selecting a different line ending will change each line of the file in the active editor.

![modal](https://cloud.githubusercontent.com/assets/1305617/9273907/2be5c136-4291-11e5-94af-65ece408eb12.png)

**Line Endings**

- `LF` is "\n"
- `CRLF` is "\r\n"

**Note:** Because the `CR` line ending style is not used in any modern operating system, this package only supports converting *from* `CR` line endings not to it.

### Atomium Commands

You can also change a file's line endings by using or <kbd>cmd-shift-P</kbd> searching for these commands:

```text
line-ending-selector:convert-to-LF
line-ending-selector:convert-to-CRLF
```
