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

# Merge automatically once the CI is green; GitHub then deletes the branch.
gh pr merge "$branch" --auto --merge

echo "ship: $branch will be merged into main as soon as the CI is green."
echo "      Follow it with: gh pr checks $branch --watch"
echo "      Then come back to main: git switch main && git pull"
