# Git

This package adds a bottom panel for repositories opened in Atomium. It calls the `git` executable available on the system, so it works with the Git installation configured in the user's shell and does not bundle a platform-specific Git binary.

Use `Git: Toggle` from the command palette or press `Ctrl-Shift-9` to show the panel. The panel lists changed and untracked files, opens a file when its name is selected, stages or unstages files, and commits the staged index with the entered message. `Git: Refresh` refreshes the current status.

The panel currently uses the first project root and supports whole-file staging. Per-hunk staging, blame annotations, and richer multi-repository selection are planned follow-up work.
