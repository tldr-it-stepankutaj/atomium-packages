##### This is a package of [Atomium](https://github.com/tldr-it-stepankutaj/atomium), a community fork of Atom. The original Atom repositories were archived by GitHub on December 15, 2022.

# dalek

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![version](https://img.shields.io/github/package-json/v/tldr-it-stepankutaj/atomium-packages?filename=packages%2Fatomium-dalek%2Fpackage.json&label=version&color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/tree/main/packages/atomium-dalek)
[![GitHub Packages](https://img.shields.io/badge/GitHub%20Packages-@tldr--it--stepankutaj%2Fatomium--dalek-24292f?logo=github)](https://github.com/tldr-it-stepankutaj/atomium-packages/pkgs/npm/atomium-dalek)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/blob/main/packages/atomium-dalek/LICENSE.md)
[![Atomium](https://img.shields.io/badge/part%20of-Atomium-5B4FE9.svg)](https://github.com/tldr-it-stepankutaj/atomium)

**EXTERMINATEs** core packages installed in `~/.atomium/packages`.

## Why worry?

When people install core Atomium packages as if they are community packages, it can cause many problems that are very hard to diagnose. This package is intended to notify people when they are in this precarious position so they can take corrective action.

## I got a warning, what do I do?

1. Note down the packages named in the notification
1. Exit Atomium
1. Open a command prompt
1. For each package named in the notification, execute `apm uninstall [package-name]`
1. Start Atomium again normally to verify that the warning notification no longer appears

## I have more questions. Where can I ask them?

Please feel free to ask on [the official Atomium message board](https://github.com/tldr-it-stepankutaj/atomium/discussions).
