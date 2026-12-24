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
| `static/icons.js` | All the drawings (about 150) and the picture list shown in the editor |
| `install.sh` | Installer: services, nightly update timer, first install |
| `update.sh` | Updater with rollback (installed as `timetable-update`) |

## For Home Assistant

- `GET /api/current` returns the routine, step number, `now`, `next` and `all_done`.
- `POST /api/today/finish` with body `{}` moves on one step.
- `POST /api/today/load` with body `{"routine": "school_morning"}` loads a routine.

- `POST /api/settings` with body `{"mode": "firstthen"}` or `{"mode": "full"}` switches the wall layout.
- `POST /api/daycard` with body `{"date": "2026-12-24", "lib": "home", "label": "Grandma's"}` chooses the card shown for that day after Bedtime; `{"date": "...", "clear": true}` goes back to automatic (school or home day). `GET /api/current` includes `tomorrow`.

Built-in routine ids: `school_morning`, `after_school`, `bedtime`, `weekend_morning`, `holiday_morning`. Routines you create get ids starting `r_` (see `/api/data`).

## Planning a week

**Plan** in the editor shows seven days, each with a morning (before 12:00), afternoon (to 17:00) and evening. Tap a box, choose a template and the days that get it. A template is any routine; ones with no days of their own never start by themselves. A week can be copied to the next one: days that have gone, Christmas Day, Halloween and Easter Sunday, and days where only one of the two is a school day are left alone. Changing a template changes the days already planned with it, from tomorrow on.

- `POST /api/plan/part` with `{"dates": ["2026-12-28"], "part": "afternoon", "choice": "<routine id>|usual|none", "start": "13:30"}`
- `POST /api/plan/copyweek` with `{"from": "<Monday>", "to": "<Monday>"}`

## Christmas, Halloween and Easter

The wall is decorated for the whole of December, 24 to 31 October, and from Palm Sunday to Easter Monday. Nothing moves, and the cards keep their usual pictures and colours. Turn it off in the editor (Today), or see one early at `/wall?theme=christmas`, `halloween` or `easter`.

Two weeks before Christmas Day, Halloween and Easter Sunday the app makes a plan for that day: extra cards slotted into the usual morning, and an afternoon of its own at Christmas and Halloween. Change or remove it in the editor under Plan. It is made once, and never over a plan you already made.

## Notes

- Anyone on the home network (or your Tailscale network) can open the editor. Don't forward a router port to it.
- Photos are resized on the phone to 640 pixels before upload.
- Pictures: every picture is an original drawing in one consistent style (white figures with blank round heads, simple coloured objects). When editing an activity, **Choose a picture** shows the whole list with a search box; photos still work too.

When a routine with "show tomorrow's card" on finishes, the wall shows the star first. The button then says *tomorrow*; pressing it, or two quiet minutes, brings up the next day's card.

Sleep is not finished at night. When it is the last step, the star and the next day's card come after the step before it, and sleep stays unticked. From 5am sleep is on the board to be ticked off; if a morning routine starts first, sleep goes in front of it.

Press the sun or moon card at the top of the wall to start another part of the day now, such as a very early morning. It is not started again at its usual time.
