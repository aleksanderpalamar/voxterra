#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

readonly RUNTIME_PATHS=(index.html game.js style.css styles src LICENSE)
readonly VERSION_PATTERN='^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$'

version="${1:?Informe a versão}"
out="${2:-dist}"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ ! "$version" =~ $VERSION_PATTERN ]]; then
  echo "Versão \"$version\" deve seguir MAJOR.MINOR.PATCH." >&2
  exit 1
fi

staging="$(mktemp -d)"
chmod 0755 "$staging"
trap 'rm -rf "$staging"' EXIT

git -C "$root" archive --format=tar HEAD -- "${RUNTIME_PATHS[@]}" | tar -xf - -C "$staging"
printf '%s\n' "$version" > "$staging/VERSION"

commit_time="$(git -C "$root" log -1 --format=%ct HEAD)"
mkdir -p "$out"
tar --sort=name --mtime="@$commit_time" --owner=0 --group=0 --numeric-owner \
  -C "$staging" -cf - . | gzip -n > "$out/voxterra.tar.gz"
printf '%s\n' "$version" > "$out/VERSION"
(cd "$out" && sha256sum voxterra.tar.gz VERSION > SHA256SUMS)
echo "Pacote VOXTERRA $version gerado em $out."
