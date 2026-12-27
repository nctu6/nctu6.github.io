#!/usr/bin/env bash
set -euo pipefail

case "${1:-}" in
  popularity) message="Update popularity data" ;;
  stickers)   message="Update LINE sticker data" ;;
  *) echo "Expected popularity or stickers" >&2; exit 2 ;;
esac

# Only run in a clean Actions checkout. A queued dispatch may reference a
# commit from before the other workflow released the concurrency lock.
[[ ${GITHUB_ACTIONS:-} == true && ${GITHUB_REF:-} == refs/heads/master ]]
git diff --quiet
git diff --cached --quiet
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

for attempt in 1 2 3; do
  git fetch --no-tags origin refs/heads/master
  base=$(git rev-parse FETCH_HEAD)
  git checkout --detach "$base"
  npm ci
  node "scripts/update-$1.mjs"
  npm run render
  git add -- "$1.json" index.html en/index.html ja/index.html en/about/index.html
  # Reject unaccounted-for generated files instead of partially publishing.
  git diff --exit-code --stat
  if git diff --cached --quiet; then
    echo "No $1 data changes."
    exit 0
  fi
  git commit -m "$message"
  if git push origin HEAD:refs/heads/master; then exit 0; fi

  # A push may have succeeded even if its response was lost. Regenerate
  # only on a real upstream change, never replay stale HTML or force-push.
  remote=$(git ls-remote --exit-code origin refs/heads/master | cut -f1)
  if [[ $remote == "$(git rev-parse HEAD)" ]]; then exit 0; fi
  if [[ $remote == "$base" || $attempt == 3 ]]; then exit 1; fi
  echo "master advanced during $1 refresh. Rebuilding on the new revision."
done
