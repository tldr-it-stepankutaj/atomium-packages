# EditorConfig

Applies the rules of [`.editorconfig`](https://editorconfig.org) files to your editors in Atomium.

The file is looked up from the opened file's directory upwards until a file with `root = true`; nearer files and
later sections win. It is re-read whenever you open or rename a file, and when you save a `.editorconfig`.

| Property | Effect |
| --- | --- |
| `indent_style` | soft tabs (`space`) or hard tabs (`tab`) |
| `indent_size`, `tab_width` | tab length (`indent_size = tab` uses `tab_width`) |
| `end_of_line` | `lf`, `crlf` or `cr`; applied on save |
| `trim_trailing_whitespace` | trims on save (also overrides `atomium-whitespace`) |
| `insert_final_newline` | `true` adds a final newline on save; `false` is not enforced |

`charset` and `max_line_length` are ignored. A value of `unset` removes an inherited property.

## Settings

- `atomium-editorconfig.enabled` (default `true`): turn the package off without disabling it.

## Commands

- `editorconfig:reload`: re-apply the rules to all open editors.

## Glob support

`*`, `**`, `?`, `[seq]`, `[!seq]`, `{a,b}` and `{num1..num2}`. A glob without `/` matches at any depth.
