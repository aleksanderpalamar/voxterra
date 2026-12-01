#!/usr/bin/env bash
set -euo pipefail

if [[ "$EUID" -ne 0 ]]; then
  echo "Execute como root dentro do container." >&2
  exit 1
fi

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

install_packages() {
  apt-get update
  apt-get install -y --no-install-recommends nginx curl ca-certificates tar gzip
}

create_user() {
  id voxterra >/dev/null 2>&1 ||
    useradd --system --home-dir /opt/voxterra --shell /usr/sbin/nologin voxterra
  install -d -m 0755 -o voxterra -g voxterra /opt/voxterra /opt/voxterra/releases
}

install_updater() {
  install -m 0755 "$here/voxterra-update.sh" /usr/local/bin/voxterra-update
  install -m 0644 "$here/voxterra-update.service" "$here/voxterra-update.timer" /etc/systemd/system/
  systemctl daemon-reload
}

configure_nginx() {
  install -m 0644 "$here/nginx-voxterra.conf" /etc/nginx/sites-available/voxterra
  ln -sfn /etc/nginx/sites-available/voxterra /etc/nginx/sites-enabled/voxterra
  rm -f /etc/nginx/sites-enabled/default
  nginx -t
  systemctl reload nginx
}

install_packages
create_user
install_updater
systemctl start voxterra-update.service ||
  echo "Nenhuma Release instalada ainda; o timer tentará de novo em 5 minutos." >&2
configure_nginx
systemctl enable --now voxterra-update.timer
echo "VOXTERRA instalado. Versão ativa: $(cat /opt/voxterra/current/VERSION 2>/dev/null || echo nenhuma)."
