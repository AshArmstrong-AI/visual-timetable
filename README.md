# Home visual timetable

A Now / Next visual timetable for a wall screen, with a phone editor for the activity library, routines and changes on the day. Python 3 standard library only; no other software needed.

- **Wall view:** `http://<address>/wall` — today strip, big Now card with countdown ring, Next card, Finished button, All done.
- **Editor:** `http://<address>/edit` — Today (reorder, remove, add, Change card), Library (photos or drawings, category colours, minutes), Routines (start time and days; they load on the wall by themselves).

## Install (inside a Debian container, as root)

```
curl -fsSL https://raw.githubusercontent.com/AshArmstrong-AI/visual-timetable/main/install.sh | bash -s AshArmstrong-AI
```

## Updates

The container checks this repository at about 3am every night. If there is a new commit it installs it, checks the app starts, and rolls back to the previous version if it doesn't. A version that failed is skipped until a newer commit arrives.

- Update now, from the Proxmox Shell: `pct exec 104 -- /usr/local/bin/timetable-update` (add `--force` to reinstall). Inside the container, `timetable-update` is enough.
- Update now, from Home Assistant: `POST /api/admin/update`.
- Installed version: `GET /api/version`.
- Update log: `journalctl -t timetable-update`.

Data lives in `/var/lib/timetable` and is never touched by updates.

## Files

| File | What it is |
| --- | --- |
| `server.py` | The app: web server, data, scheduler |
| `static/wall.html` | Wall view for the Cozyla |
| `static/edit.html` | Phone editor |
| `static/common.js`, `static/common.css` | Shared drawings, colours and card style |
| `static/catalog.json`, `static/sym/` | Picture list: 121 ARASAAC pictograms, bundled so the wall works offline |
| `install.sh` | Installer: services, nightly update timer, first install |
| `update.sh` | Updater with rollback (installed as `timetable-update`) |

## For Home Assistant

- `GET /api/current` returns the routine, step number, `now`, `next` and `all_done`.
- `POST /api/today/finish` with body `{}` moves on one step.
- `POST /api/today/load` with body `{"routine": "school_morning"}` loads a routine.

- `POST /api/settings` with body `{"mode": "firstthen"}` or `{"mode": "full"}` switches the wall layout.
- `POST /api/daycard` with body `{"date": "2026-12-24", "lib": "home", "label": "Grandma's"}` chooses the card shown for that day after Bedtime; `{"date": "...", "clear": true}` goes back to automatic (school or home day). `GET /api/current` includes `tomorrow`.

Built-in routine ids: `school_morning`, `after_school`, `bedtime`, `weekend_morning`, `holiday_morning`. Routines you create get ids starting `r_` (see `/api/data`).

## Notes

- Anyone on the home network (or your Tailscale network) can open the editor. Don't forward a router port to it.
- Photos are resized on the phone to 640 pixels before upload.
- Pictures: when editing an activity, **Choose a picture** has three tabs: *Picture list* (the bundled set), *Find more* (searches all ARASAAC pictograms online; the chosen one is copied onto the board) and *Drawings* (the original simple drawings). Photos still work too.
- Pictogram credit: Sergio Palao. Origin: ARASAAC (https://arasaac.org). Licence: CC BY-NC-SA 4.0. Owner: Government of Aragón (Spain). For home, non-commercial use; the credit is shown at the bottom of the editor.
- API: `GET /api/catalog`, `GET /api/symbols/search?q=`, `GET /sym/<id>.png`; `POST /api/library/save` accepts `sym: <id>`.
