# Language Dockerfile

Syntax highlighting for Dockerfiles and Containerfiles.

The package provides a TextMate grammar (scope `source.dockerfile`) and comment settings, so it works without any
native module and is installed like any other package:

```
apm install atomium-language-docker
```

## Grammar

The grammar comes from https://github.com/moby/moby (contrib/syntax/textmate), converted by the VS Code project: https://github.com/microsoft/vscode/tree/main/extensions/docker and is distributed under the Apache-2.0 license, see `LICENSE.md`.
