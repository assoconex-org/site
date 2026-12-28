#!/usr/bin/env bash
# npm run ship: send the current branch to GitHub and merge it into main as soon as the CI is green.
# Usage: on a branch with committed work, run `npm run ship`. Run it again after new commits:
# it pushes them, and the pull request already open picks them up.
# Needs the GitHub CLI (gh), logged in with your own account: `gh auth login`.
set -euo pipefail

branch="$(git branch --show-current)"

# main only changes through pull requests: refuse to ship it.
if [ -z "$branch" ] || [ "$branch" = "main" ]; then
    echo "ship: create a branch first, e.g. git switch -c fix/home-text" >&2
    exit 1
fi

# Uncommitted changes would not be shipped: say so rather than leave them behind silently.
if [ -n "$(git status --porcelain)" ]; then
    echo "ship: uncommitted changes, commit them first (git status to see them)" >&2
    exit 1
fi

git push --set-upstream origin "$branch"

# Open the pull request only if this branch has none yet; its title and text come from the commits.
if ! gh pr view "$branch" --json state --jq '.state' 2>/dev/null | grep -q OPEN; then
    gh pr create --fill --base main --head "$branch"
fi

# Wait for the CI on this pull request; stop here if it fails (nothing enters main).
echo "ship: waiting for the CI (a few minutes)..."
sleep 10
if ! gh pr checks "$branch" --watch --fail-fast --interval 10; then
    echo "ship: the CI failed, nothing was merged. Fix it, commit, then run npm run ship again." >&2
    exit 1
fi

# CI green. A member of the "Responsables du site" team may merge without an approval
# (--admin uses that exception; the CI rule has none). Anyone else: GitHub merges
# automatically once a maintainer has approved. GitHub then deletes the branch.
if gh pr merge "$branch" --merge --admin 2>/dev/null; then
    echo "ship: $branch is merged into main."
    echo "      Come back to main: git switch main && git pull"
else
    gh pr merge "$branch" --auto --merge
    echo "ship: CI green; $branch will be merged once a site maintainer approves it."
fi
