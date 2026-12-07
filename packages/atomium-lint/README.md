# Lint

Run the configured linter for the active saved file with `Lint: Active File` or `Ctrl-Alt-L`. Diagnostics are underlined in the editor, marked in the gutter, and listed in a clickable bottom panel. The linter can run automatically after saves (`atomium-lint.lintOnSave`).

Configure `atomium-lint.linters` as a map keyed by grammar scope. Each entry has `command`, `args`, and `parser`. Supported parsers are `eslint-json`, `ruff-json`, and `gcc`; `gcc` also works with common `file:line:column: error: message` output from Go and C-family tools. `{file}` in arguments expands to the active file path. Commands run directly without a shell from the project directory.

Example configuration:

```json
{
  "source.js": { "command": "eslint", "args": ["--format", "json", "{file}"], "parser": "eslint-json" },
  "source.python": { "command": "ruff", "args": ["check", "--output-format", "json", "{file}"], "parser": "ruff-json" },
  "source.go": { "command": "golangci-lint", "args": ["run", "--out-format", "line-number"], "parser": "gcc" }
}
```

Install the selected linter separately and ensure its executable is on Atomium's `PATH`.
