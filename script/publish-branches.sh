#!/bin/sh
# Publishes every packages/<dir> as its own branch `pkg-<dir>` (the folder becomes the branch root),
# so that npm can install it straight from git:
#   "about": "git+https://github.com/tldr-it-stepankutaj/atomium-packages.git#pkg-about"
# npm cannot install a sub-folder of a repository, hence one branch per library.
# Usage: script/publish-branches.sh [dir ...]   (run from a clean, committed checkout; needs push access)
set -e
cd "$(dirname "$0")/.."
dirs="$*"; [ -n "$dirs" ] || dirs=$(ls packages)
for d in $dirs; do
  git subtree split --prefix="packages/$d" -b "pkg-$d" >/dev/null
  git push -f origin "pkg-$d"
  git branch -D "pkg-$d" >/dev/null
  echo "published pkg-$d"
done
