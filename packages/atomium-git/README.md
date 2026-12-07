# Git

This package adds a bottom panel for repositories opened in Atomium. It calls the `git` executable available on the system, so it works with the Git installation on the user's `PATH` and does not bundle a platform-specific Git binary. Tree View status decorations also refresh from system Git.

Use `Git: Toggle` from the command palette or press `Ctrl-Shift-9` to show the panel. The panel lists changed and untracked files, opens a file when its name is selected, stages or unstages files, stages individual unstaged text hunks, and commits the staged index with the entered message. `Git: Refresh` refreshes the current status.

Use `Git: Toggle Blame` from the command palette to show or hide per-line author and age annotations in the editor gutter. The panel and blame lookup follow the active file's project root, falling back to the first open project. Untracked files can be staged as a whole; binary diffs do not have individual hunks.
