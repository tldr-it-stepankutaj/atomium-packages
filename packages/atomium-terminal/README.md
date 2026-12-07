# Terminal

This package adds an interactive shell to a bottom panel. The terminal starts in the first open project directory (or the user's home directory when no project is open) and uses the user's configured shell.

Use **Packages → Terminal → Toggle Terminal**, run `Terminal: Toggle` from the command palette, or press `Ctrl+`` to show or hide the panel. `Packages → Terminal → New Terminal` or `Terminal: New` starts a fresh shell session. The session stays alive while the panel is hidden and is terminated when the package is deactivated.

The terminal uses xterm.js for terminal emulation and node-pty for a real pseudo-terminal, so interactive programs, terminal resize, and shell input work normally. Building the package requires compiling node-pty for Atomium's Electron runtime on each supported platform.
