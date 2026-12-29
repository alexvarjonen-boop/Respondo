#!/usr/bin/env bash
# Install a local daily backup job only after a real backup/restore test succeeds.
set -euo pipefail
umask 077
if [[ "$(uname)" != Darwin || $# != 1 || ! -f "$1" ]]; then
 echo "Usage (macOS): bash scripts/install-sales-backup-macos.sh /absolute/path/to/local-backup.conf" >&2
 exit 2
fi
root="$(cd "$(dirname "$0")" && pwd)"
config="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
bash "$root/sales-backup.sh" "$config"
label="fi.respondo.sales-backup"
agents="$HOME/Library/LaunchAgents"
logs="$HOME/Library/Logs/RespondoSalesBackup"
mkdir -p "$agents" "$logs"
chmod 700 "$logs"
plist="$agents/$label.plist"
python3 - "$plist" "$label" "$root/sales-backup.sh" "$config" "$logs" "$PATH" <<'PY'
import os, plistlib, sys
target,label,script,config,logs,path=sys.argv[1:]
data={"Label":label,"ProgramArguments":["/bin/bash",script,config],
 "EnvironmentVariables":{"PATH":path},
 "StartCalendarInterval":{"Hour":3,"Minute":15},
 "StandardOutPath":os.path.join(logs,"backup.log"),
 "StandardErrorPath":os.path.join(logs,"backup-error.log")}
with open(target,"wb") as f: plistlib.dump(data,f)
os.chmod(target,0o600)
PY
launchctl bootout "gui/$(id -u)" "$plist" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$plist"
echo "Local daily backup scheduled at 03:15. Keep this Mac available and the configuration and key protected."
