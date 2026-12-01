#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly RELEASES_URL="${VOXTERRA_RELEASES_URL:-https://github.com/aleksanderpalamar/voxterra/releases}"
readonly ROOT="${VOXTERRA_ROOT:-/opt/voxterra}"
readonly KEEP="${VOXTERRA_KEEP:-3}"
readonly VERSION_PATTERN='^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$'

fetch() {
  curl --fail --silent --show-error --location --retry 3 --max-time 120 \
    --proto '=https,file' --proto-redir '=https' --output "$2" "$1"
}

latest_version() {
  local version
  fetch "$RELEASES_URL/latest/download/VERSION" "$work/VERSION"
  version="$(head -n 1 "$work/VERSION")"
  if [[ ! "$version" =~ $VERSION_PATTERN ]]; then
    echo "VERSION inválida na última release: \"$version\"." >&2
    return 1
  fi
  printf '%s' "$version"
}

active_version() {
  head -n 1 "$ROOT/current/VERSION" 2>/dev/null || true
}

download_release() {
  local version="$1" base="$RELEASES_URL/download/v$1"
  fetch "$base/voxterra.tar.gz" "$work/voxterra.tar.gz"
  fetch "$base/SHA256SUMS" "$work/SHA256SUMS"
  (cd "$work" && grep ' voxterra.tar.gz$' SHA256SUMS | sha256sum --check --strict --quiet)
  mkdir "$work/site"
  tar -xzf "$work/voxterra.tar.gz" -C "$work/site" --no-same-owner
  chmod 0755 "$work/site"
  if [[ "$(head -n 1 "$work/site/VERSION")" != "$version" ]]; then
    echo "O pacote não corresponde à versão $version." >&2
    return 1
  fi
}

install_release() {
  local target="$ROOT/releases/$1"
  mkdir -p "$ROOT/releases"
  rm -rf "$target"
  mv "$work/site" "$target"
}

activate() {
  ln -sfn "releases/$1" "$ROOT/current.next"
  mv -T "$ROOT/current.next" "$ROOT/current"
}

prune() {
  local active="$1" old
  find "$ROOT/releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -V | head -n "-$KEEP" |
    while read -r old; do
      [[ "$old" == "$active" ]] || rm -rf "${ROOT:?}/releases/$old"
    done
}

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

version="$(latest_version)"
if [[ "$(active_version)" == "$version" ]]; then
  echo "VOXTERRA $version já está ativo."
  exit 0
fi
download_release "$version"
install_release "$version"
activate "$version"
prune "$version"
echo "VOXTERRA $version ativado."
