#!/usr/bin/env bash
# Push Origin Runloom to the public GitHub mirror.
# Origin is the source of truth. Do not commit on the mirror.
set -euo pipefail
export GIT_TERMINAL_PROMPT=0

origin_remote="${RUNLOOM_ORIGIN_REMOTE:-origin}"
mirror_url="${RUNLOOM_GITHUB_MIRROR:-https://github.com/useverdikt/Runloom.git}"
ref="${1:-HEAD}"

git fetch "$origin_remote"
sha="$(git rev-parse "$ref")"
origin_main="$(git rev-parse "$origin_remote/main")"

if git ls-remote --exit-code "$mirror_url" refs/heads/main >/dev/null 2>&1; then
  git fetch "$mirror_url" main
  mirror_main="$(git rev-parse FETCH_HEAD)"
  if ! git merge-base --is-ancestor "$mirror_main" "$origin_main"; then
    echo "GitHub mirror main is not contained in Origin main."
    echo "Refusing to overwrite commits that were made on the mirror."
    exit 1
  fi
fi

git push "$mirror_url" "$origin_main:refs/heads/main"
git push "$mirror_url" "$sha:refs/heads/ci-sync"
echo "Synced Origin main $origin_main and $sha to $mirror_url"
