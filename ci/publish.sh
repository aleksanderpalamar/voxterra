#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

: "${RELEASE_VERSION:?Defina RELEASE_VERSION}"
: "${RELEASE_COMMIT:?Defina RELEASE_COMMIT}"
readonly TAG="v$RELEASE_VERSION"

remote_tag_commit() {
  git ls-remote origin "refs/tags/$TAG" "refs/tags/$TAG^{}" | tail -n 1 | cut -f 1
}

release_state() {
  gh release view "$TAG" --json isDraft --jq 'if .isDraft then "draft" else "published" end' 2>/dev/null ||
    echo absent
}

(cd dist && sha256sum --check --strict SHA256SUMS)

tag_commit="$(remote_tag_commit)"
if [[ -n "$tag_commit" && "$tag_commit" != "$RELEASE_COMMIT" ]]; then
  echo "A tag $TAG já existe em outro commit ($tag_commit)." >&2
  exit 1
fi

case "$(release_state)" in
  published)
    echo "$TAG já está publicada; seus arquivos não serão substituídos."
    exit 0
    ;;
  draft)
    gh release delete "$TAG" --yes
    ;;
esac

gh release create "$TAG" dist/* --target "$RELEASE_COMMIT" \
  --title "VOXTERRA $RELEASE_VERSION" --generate-notes --latest
