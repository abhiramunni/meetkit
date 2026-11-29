# MeetKit — Find a Time That Works Everywhere

A world-clock and meeting-time planner in a single self-contained HTML file. No backend, no signup, no account — everything is saved in your browser's localStorage.

**Live:** https://abhiramunni.github.io/meetkit/
Verified live 29 Nov 2026 ~22:39 IST — intro, clocks, overlap finder, converter and guides all render.

## What it does

- **World clock wall** — live ticking clocks (analog dial + digital time + date) for the cities that matter to you. Bengaluru, Rome, London, Dubai, New York and Sydney are on the wall by default; 12 cities to choose from. Each card shows how far ahead or behind IST the city is, and whether it is day or night there. Tap a city to make it your home base. Times use real time-zone rules, so daylight saving is handled for you.
- **Overlap finder** — pick a day and MeetKit lays every person's working hours over one 24-hour line in IST. A green band marks the best shared window, and the verdict says plainly whether a time works for everyone — or who it leaves out. Three best start times are listed with each person's local time.
- **Time converter** — type a time once ("3 PM in Bengaluru") and see it in every city on your wall, with a plain-words verdict for each (good hours / okay / late night). Copy the conversion in one tap.
- **Is now a good time to call?** — pick a city and get a straight answer for right now.
- **Your people** — each person has a city and working hours. Edit hours, switch people in or out of the overlap, add anyone you meet across zones. Seeded with You (Bengaluru), Devika (Casoria, Italy), Priya (London) and Arjun (New York) — all removable.
- **Plain-words guides** — daylight saving in one minute, why India never changes its clocks, half-hour zones, the date line, writing the zone on every invite, and sharing awkward hours fairly.
- **Settings** — copy a summary, remove the sample people, erase everything (two-tap), replay the quick tour.

## The maths, honestly

- Offsets come from `Intl.DateTimeFormat` with IANA time zones, so DST transitions are correct — e.g. on 30 Nov 2026 Rome is UTC+1 (CET), London is UTC+0 (GMT), New York is UTC−5 (EST) and Sydney is UTC+11 (AEDT).
- Overlap example, seeded people, Mon 30 Nov 2026: You 09:00–18:00 IST, Devika 09:00–18:00 Rome (13:30–22:30 IST), Priya 09:00–17:30 London (14:30–23:00 IST), Arjun 09:00–17:00 New York (19:30–03:30 IST). No time works for all four — the best windows are 3 of you, 2:30–6:00 PM IST (You, Devika, Priya) and 7:30–10:30 PM IST (Devika, Priya, Arjun).
- Converter example: 3:00 PM IST on 30 Nov 2026 is 10:30 AM in Rome, 9:30 AM in London, 4:30 AM in New York, 8:30 PM in Sydney and 1:30 PM in Dubai.

## Design

Warm editorial palette (ivory paper, espresso ink, bronze/amber/gold/terracotta), Fraunces + Inter, cinematic intro animation with tap-to-skip (quick on return visits), slow Ken Burns drift on the two AI-generated warm-editorial photos, 3-step onboarding tour, inline SVG icons only.

## Files

- `index.html` — the whole app (single file; photos embedded as base64 for offline use)
- `index-publish.html` — identical app with photos as repo-root files (what GitHub Pages serves)
- `meetkit-hero.webp`, `meetkit-flatlay.webp` — AI-generated warm-editorial photos
- `qa-test.js` — headless jsdom QA (run with `node qa-test.js`)
- `build.py`, `make-publish.py`, `split-publish.py` — local build helpers

## QA

Run `node qa-test.js` — it checks the time-zone maths above, the overlap finder, the converter, people CRUD, rendering of every section, and zero uncaught JS errors.

## Privacy

No data leaves your device. Cities, people and hours live in localStorage under `meetkit-v1` only.
