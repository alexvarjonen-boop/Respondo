#!/usr/bin/env bash
# Execute on a separate, trusted backup machine, never inside production.
set -euo pipefail
umask 077
if [[ $# != 1 || ! -f "$1" ]]; then
  echo "Usage: bash scripts/sales-backup.sh /absolute/path/to/local-backup.conf" >&2
  exit 2
fi
# The config must be local and trusted, not version controlled.
source "$1"
if [[ -z "$SALES_BACKUP_DIR" || -z "$SALES_BACKUP_PGSERVICE" || -z "$SALES_BACKUP_RECIPIENT" || ! -f "$SALES_BACKUP_IDENTITY" ]]; then
  echo "Missing backup configuration" >&2; exit 2
fi
for bin in age pg_dump pg_restore initdb pg_ctl psql; do
  command -v "$bin" >/dev/null || { echo "Missing dependency: $bin" >&2; exit 2; }
done
mkdir -p "$SALES_BACKUP_DIR"
chmod 700 "$SALES_BACKUP_DIR"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
tmp="$(mktemp -d /tmp/respondo-sales-restore.XXXXXXXX)"
chmod 700 "$tmp"
file="$SALES_BACKUP_DIR/.sales-$stamp-$$.age.partial"
final="$SALES_BACKUP_DIR/sales-$stamp-$$.age"
running=0
cleanup() {
  if [[ "$running" = 1 ]]; then pg_ctl -D "$tmp/db" -m immediate -w stop >/dev/null 2>&1 || true; fi
  rm -f "$file"
  rm -rf "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
# Snapshot exactly the sales schema; don't retain live sessions.
pg_dump --dbname="service=$SALES_BACKUP_PGSERVICE" \
  --schema=respondo_crm --format=custom --no-owner --no-acl \
  --exclude-table-data=respondo_crm.sessions \
  | age -r "$SALES_BACKUP_RECIPIENT" -o "$file"
# Verify a real, isolated PostgreSQL restoration, never production.
# PostgreSQL is bound only to a private 0700 Unix-socket directory.
mkdir "$tmp/socket"
chmod 700 "$tmp/socket"
initdb -D "$tmp/db" --username=respondo_restore_test --auth=trust --no-locale >/dev/null
pg_ctl -D "$tmp/db" -l "$tmp/restore.log" \
  -o "-c listen_addresses='' -c unix_socket_directories='$tmp/socket' -p 55439" -w start >/dev/null
running=1
# Specify a local socket explicitly; do not use the source service.
localdb="host=$tmp/socket port=55439 user=respondo_restore_test dbname=postgres"
age --decrypt -i "$SALES_BACKUP_IDENTITY" "$file" \
  | env -u PGSERVICE -u PGSERVICEFILE -u PGOPTIONS pg_restore --exit-on-error --no-owner --no-acl --dbname="$localdb"
env -u PGSERVICE -u PGSERVICEFILE -u PGOPTIONS psql "$localdb" -X -v ON_ERROR_STOP=1 -Atc \
  "SELECT count(*) FROM respondo_crm.sellers; SELECT count(*) FROM respondo_crm.companies; SELECT count(*) FROM respondo_crm.commissions; SELECT count(*) FROM respondo_crm.support; SELECT count(*) FROM respondo_crm.contracts;" >/dev/null
# Retain a successfully restored encrypted snapshot only. Prune our own
# backup files, never unrelated files or the latest verified copy.
mv "$file" "$final"
find "$SALES_BACKUP_DIR" -maxdepth 1 -type f -name 'sales-*.age' -mtime +30 -delete
printf '%s | backup verified in isolated local PostgreSQL | %s\n' "$stamp" "$(basename "$final")" >> "$SALES_BACKUP_DIR/verified.log"
echo "Encrypted backup and isolated restore test succeeded."
