# Hospedagem no Proxmox

O VOXTERRA é estático: um container LXC com nginx serve os arquivos, e um timer
systemd busca a última Release do GitHub a cada 5 minutos. O servidor não precisa
de porta aberta para o GitHub nem de chaves guardadas no repositório.

```
push na main ─► GitHub Actions ─► Release vX.Y.Z (voxterra.tar.gz + SHA256SUMS)
                                            ▲
LXC: voxterra-update.timer ─────────────────┘  confere SHA-256 → releases/X.Y.Z → current
LXC: nginx ─► /opt/voxterra/current
```

## 1. Criar o container (no host Proxmox)

```bash
pveam update
pveam available --section system | grep debian-13
pveam download local <template-debian-13-listado-acima>

pct create 120 local:vztmpl/<template-debian-13> \
  --hostname voxterra --unprivileged 1 --features nesting=1 \
  --cores 1 --memory 256 --swap 0 --rootfs local-lvm:2 \
  --net0 name=eth0,bridge=vmbr0,ip=dhcp --onboot 1 --start 1
```

Ajuste o ID `120`, o storage e a rede ao seu ambiente. `nesting=1` é necessário
para o isolamento do serviço systemd (`PrivateTmp`, `ProtectSystem`).

## 2. Instalar dentro do container

```bash
pct enter 120
apt-get update && apt-get install -y curl ca-certificates
curl -fsSL https://github.com/aleksanderpalamar/voxterra/archive/refs/heads/main.tar.gz | tar -xz -C /root
bash /root/voxterra-main/deploy/install.sh
```

O instalador:

- instala nginx e curl;
- cria o usuário de sistema `voxterra`, dono apenas de `/opt/voxterra`;
- instala `/usr/local/bin/voxterra-update` e o par `voxterra-update.service`/`.timer`;
- ativa o site do nginx na porta 80, servindo `/opt/voxterra/current`;
- baixa a Release atual, se já existir.

Depois disso, o jogo responde em `http://<ip-do-container>/`.

## Como a atualização funciona

1. Lê `releases/latest/download/VERSION`; se for a versão ativa, termina.
2. Baixa `voxterra.tar.gz` e `SHA256SUMS` da tag `vX.Y.Z` e confere o hash.
3. Extrai em `/opt/voxterra/releases/X.Y.Z` e troca o link `current` de forma
   atômica (`mv -T`). O nginx passa a servir a nova versão na próxima requisição.
4. Mantém as 3 versões mais recentes e apaga as demais.

Qualquer falha (rede, hash divergente, pacote inconsistente) mantém a versão
ativa intacta. Os arquivos são servidos com `Cache-Control: no-cache`, então os
jogadores recebem a versão nova ao recarregar a página. Os mundos salvos ficam no
IndexedDB do navegador de cada jogador e não são afetados pelo deploy.

## Operação

```bash
systemctl start voxterra-update.service   # atualizar agora
journalctl -u voxterra-update.service -n 50
systemctl list-timers voxterra-update.timer
cat /opt/voxterra/current/VERSION         # ou http://<ip>/VERSION
```

Voltar para uma versão anterior ainda presente em `releases/`:

```bash
systemctl stop voxterra-update.timer
ln -sfn releases/1.0.0 /opt/voxterra/current.next
mv -T /opt/voxterra/current.next /opt/voxterra/current
```

Com o timer parado, o servidor fica fixo nessa versão. Para corrigir de vez,
publique uma nova versão PATCH e religue o timer (`systemctl start voxterra-update.timer`).

## HTTPS e acesso externo

O container serve HTTP na rede local. Para expor na internet, coloque-o atrás do
proxy reverso que você já usa (Caddy, Nginx Proxy Manager, Traefik) ou de um
Cloudflare Tunnel, terminando o TLS lá.
