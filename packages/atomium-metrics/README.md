##### This is a package of [Atomium](https://github.com/tldr-it-stepankutaj/atomium), a community fork of Atom. The original Atom repositories were archived by GitHub on December 15, 2022.

# Metrics

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![version](https://img.shields.io/github/package-json/v/tldr-it-stepankutaj/atomium-packages?filename=packages%2Fatomium-metrics%2Fpackage.json&label=version&color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/tree/main/packages/atomium-metrics)
[![GitHub Packages](https://img.shields.io/badge/GitHub%20Packages-@tldr--it--stepankutaj%2Fatomium--metrics-24292f?logo=github)](https://github.com/tldr-it-stepankutaj/atomium-packages/pkgs/npm/atomium-metrics)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/blob/main/packages/atomium-metrics/LICENSE.md)
[![Atomium](https://img.shields.io/badge/part%20of-Atomium-5B4FE9.svg)](https://github.com/tldr-it-stepankutaj/atomium)

## Metrics package

Help improve Atomium by sending usage statistics, exceptions and deprecations to the team.

You will be asked at first-run whether you consent to telemetry being sent to the Atomium team which includes usage statistics, sanitized exceptions and deprecation warnings. You can change your mind at a later date from the Atomium Settings window.

### Collected data

* A unique UUID v4 random identifier is generated according to [RFC4122][RFC4122]
* Screen and window width and height
* Version of Atomium being used including which release channel (stable, beta, dev)
* Name of each Atomium view class or Atomium configuration file opened in a pane, e.g. `EditorView`, `SettingsView`, `MarkdownPreviewView`, and `UserKeymap`. **No other pane item information is collected.**
* Exception messages (without paths)
* Heap memory used as MB and %
* Commands run (except core commands)
* File open events and their language grammar scope names
* Amount of time the current window was open for
* Amount of time the current window took to load
* Amount of time the app took to launch
* Deprecated package names and versions
* Chrome user-agent (version of Chrome, OS, CPU)
* The number of optional (non-bundled) Atomium packages activated at startup
* The number of [user-defined key bindings](https://flight-manual.atomium.app/using-atomium/sections/basic-customization/#customizing-keybindings) loaded at startup
* File save events when editing the [user init script](https://flight-manual.atomium.app/hacking-atomium/sections/the-init-file/)
* File save events when editing the [user stylesheet](https://flight-manual.atomium.app/using-atomium/sections/basic-customization/#style-tweaks)
* Repository open events and the hostname from the repository's URL (i.e., `github.com`, `bitbucket.org`, `gitlab.com`, `visualstudio.com`, `amazonaws.com` if the repository is hosted at one of these domains; otherwise, the hostname is anonymized as `other`)

This information is sent to GitHub's internal analytics pipeline via the [`telemetry`][Telemetry] package which allows the Atomium team to analyze usage patterns and errors in order to help improve Atomium.

[Telemetry]: https://github.com/atom/telemetry
[RFC4122]: http://www.ietf.org/rfc/rfc4122.txt
