##### This is a package of [Atomium](https://github.com/tldr-it-stepankutaj/atomium), a community fork of Atom. The original Atom repositories were archived by GitHub on December 15, 2022.

# CSS Autocomplete package

[![CI](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml/badge.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/actions/workflows/build-publish.yml)
[![version](https://img.shields.io/github/package-json/v/tldr-it-stepankutaj/atomium-packages?filename=packages%2Fatomium-autocomplete-css%2Fpackage.json&label=version&color=5B4FE9)](https://github.com/tldr-it-stepankutaj/atomium-packages/tree/main/packages/atomium-autocomplete-css)
[![GitHub Packages](https://img.shields.io/badge/GitHub%20Packages-@tldr--it--stepankutaj%2Fatomium--autocomplete--css-24292f?logo=github)](https://github.com/tldr-it-stepankutaj/atomium-packages/pkgs/npm/atomium-autocomplete-css)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tldr-it-stepankutaj/atomium-packages/blob/main/packages/atomium-autocomplete-css/LICENSE.md)
[![Atomium](https://img.shields.io/badge/part%20of-Atomium-5B4FE9.svg)](https://github.com/tldr-it-stepankutaj/atomium)

CSS property name and value autocompletions in Atomium. Uses the
[autocomplete-plus](https://github.com/atom-community/autocomplete-plus) package.

This is powered by the list of CSS property and values [here](https://github.com/adobe/brackets/blob/master/src/extensions/default/CSSCodeHints/CSSProperties.json).

![css-completions](https://cloud.githubusercontent.com/assets/671378/6357910/b9ecbe7c-bc1c-11e4-89b1-033e626c891f.gif)

You can update the prebuilt list of property names and values by running the `update.coffee` file at the root of the repository and then checking in the changed `properties.json` file.

`sorted-property-names.json` is updated manually - take a look at https://developer.microsoft.com/en-us/microsoft-edge/platform/usage/ and https://www.chromestatus.com/metrics/css/popularity for guidance.
