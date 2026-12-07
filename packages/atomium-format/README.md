# Format

Run a formatter on the active saved file with `Format: Active File` or `Ctrl-Alt-F`. Commands are launched directly, without a shell, from the project directory. Configure formatter entries under `atomium-format.formatters`, keyed by Atomium grammar scope. Each entry has a `command`, an `args` array, and optional `stdin` (true by default). `{file}` in arguments expands to the active file's absolute path.

Example configuration:

```json
{
  "source.js": { "command": "prettier", "args": ["--stdin-filepath", "{file}"], "stdin": true },
  "source.go": { "command": "gofmt", "args": [], "stdin": true },
  "source.python": { "command": "ruff", "args": ["format", "--stdin-filename", "{file}", "-"], "stdin": true }
}
```

The configured executables must be installed and available on Atomium's `PATH`.
