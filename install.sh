#!/usr/bin/env bash
# Installs the home visual timetable inside a Debian container, with nightly
# self-updates from GitHub and automatic rollback.
# Usage (inside the container, as root):
#   curl -fsSL https://raw.githubusercontent.com/AshArmstrong-AI/visual-timetable/main/install.sh | bash -s AshArmstrong-AI
# Safe to run again at any time. Data in /var/lib/timetable is never touched.
set -euo pipefail
GH_USER="${1:-}"
REPO="${2:-visual-timetable}"
BRANCH="${3:-main}"
if [ -z "$GH_USER" ]; then
  echo "Please add your GitHub name at the end:  ... | bash -s YOUR_GITHUB_NAME"; exit 1
fi

echo "Installing packages..."
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq python3 curl ca-certificates tzdata >/dev/null

echo "Saving settings..."
printf 'GH_USER=%s\nREPO=%s\nBRANCH=%s\n' "$GH_USER" "$REPO" "$BRANCH" > /etc/timetable.conf
mkdir -p /opt/timetable /var/lib/timetable

echo "Fetching the updater..."
curl -fsSL "https://raw.githubusercontent.com/$GH_USER/$REPO/$BRANCH/update.sh" -o /usr/local/bin/timetable-update
chmod 755 /usr/local/bin/timetable-update

echo "Setting up services..."
cat >/etc/systemd/system/timetable.service <<'EOF'
[Unit]
Description=Home visual timetable
After=network-online.target

[Service]
Environment=TIMETABLE_DATA=/var/lib/timetable
Environment=TIMETABLE_PORT=80
Environment=TIMETABLE_TZ=Europe/London
ExecStart=/usr/bin/python3 /opt/timetable/server.py
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

cat >/etc/systemd/system/timetable-update.service <<'EOF'
[Unit]
Description=Update the visual timetable from GitHub
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/bin/timetable-update
EOF

cat >/etc/systemd/system/timetable-update.timer <<'EOF'
[Unit]
Description=Check GitHub for timetable updates every night

[Timer]
OnCalendar=*-*-* 03:00:00
RandomizedDelaySec=10min
Persistent=true

[Install]
WantedBy=timers.target
EOF

systemctl daemon-reload
systemctl enable timetable >/dev/null 2>&1
systemctl enable --now timetable-update.timer >/dev/null 2>&1

echo "Installing the app..."
if /usr/local/bin/timetable-update --force && curl -fsS http://localhost/health >/dev/null; then
  IP=$(hostname -I | awk '{print $1}')
  echo ""
  echo "Done. Wall view:   http://$IP/wall"
  echo "      Editor:      http://$IP/edit"
  echo "Updates install themselves at about 3am. To update now: timetable-update"
  echo "Your activities, photos and routines are kept in /var/lib/timetable (updates never touch them)."
else
  echo "The app did not start. Show the output of: journalctl -u timetable -n 30"; exit 1
fi
