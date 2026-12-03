#!/usr/bin/env bash
# Decides whether a commit on main gets a release, and its version.
# Used by .github/workflows/release.yml. Run it locally to preview the next release:
#   .github/scripts/next-version.sh
#
# The latest vX.Y.Z tag is the current version (package.json#version is not used).
# Bump, from the commit messages since that tag (Conventional Commits):
#   'type!:' or 'BREAKING CHANGE:'  -> major
#   'feat:'                          -> minor
#   anything else                    -> patch
# No release when every file changed since that tag is outside the app (docs, tests, CI).
#
# Inputs (environment): TARGET_SHA (default HEAD), BUMP (auto|patch|minor|major; anything
# but auto forces a release even when only non-app files changed).
# Outputs (to $GITHUB_OUTPUT, or stdout): release=true|false, version=X.Y.Z, tag=vX.Y.Z
set -euo pipefail

sha="$(git rev-parse "${TARGET_SHA:-HEAD}")"
bump="${BUMP:-auto}"
out="${GITHUB_OUTPUT:-/dev/stdout}"

# Paths whose changes don't change the installers
not_app='^(docs/|e2e/|\.github/|\.vscode/)|\.md$|\.test\.ts$|^(playwright|vitest)\.config\.ts$|^\.gitignore$|^LICENSE'

emit() { # release version reason
    echo "$3" >&2
    { echo "release=$1"; echo "version=$2"; echo "tag=v$2"; } >> "$out"
}

last_tag="$(git tag --list 'v*' --sort=-v:refname | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | head -n 1 || true)"

if [ -n "$last_tag" ]; then
    current="${last_tag#v}"
    if git merge-base --is-ancestor "$sha" "$last_tag"; then
        emit false "$current" "No release: $sha is already in $last_tag."
        exit 0
    fi
    changed="$(git diff --name-only "$last_tag" "$sha")"
    messages="$(git log --format='%s%n%b' "$last_tag..$sha")"
else
    current="0.0.0"
    changed="$(git ls-tree -r --name-only "$sha")"
    messages="$(git log --format='%s%n%b' "$sha")"
fi

app_changes="$(grep -Ev "$not_app" <<< "$changed" || true)"
if [ "$bump" = auto ] && [ -z "$app_changes" ]; then
    emit false "$current" "No release: only docs, tests or CI changed since ${last_tag:-the first commit}."
    exit 0
fi

if [ "$bump" = auto ]; then
    # Optional '* ' prefix: GitHub lists the squashed commits as bullets in the body
    if grep -Eq '^(\* )?[a-z]+(\([^)]*\))?!:|^(\* )?BREAKING[ -]CHANGE:' <<< "$messages"; then
        bump=major
    elif grep -Eq '^(\* )?feat(\([^)]*\))?:' <<< "$messages"; then
        bump=minor
    else
        bump=patch
    fi
fi

IFS=. read -r major minor patch <<< "$current"
case "$bump" in
    major) next="$((major + 1)).0.0" ;;
    minor) next="$major.$((minor + 1)).0" ;;
    patch) next="$major.$minor.$((patch + 1))" ;;
    *) echo "::error::Unknown bump '$bump' (use auto, patch, minor or major)" >&2; exit 1 ;;
esac

emit true "$next" "Release v$next ($bump bump from ${last_tag:-v0.0.0})."
