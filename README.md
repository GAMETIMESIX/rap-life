# RAP LIFE — playable prototype

A personal, mobile-first rapper-life simulator built as a static Progressive Web App (PWA).

## Included in this first playable build
- Artist creation with stage name, hometown, genre, personality, starting career and appearance notes
- Home dashboard with time, money, popularity, energy, hunger and stress
- Selectable city destinations
- Studio sessions, song catalog, single releases, streams and weekly royalty payouts
- Local performances with earnings and popularity growth
- Contacts with availability windows and relationship progression
- Meals, sleep, workouts, shopping and possessions
- Transaction history and automatic local save
- Offline caching after the first successful load

## Run it
The app is static: no server, database, account, or paid service is required.

### Easiest local test
Open `index.html` in a modern browser. Saving works in that browser. Service-worker/offline installation requires hosting over HTTPS or running a local web server.

### Run a local web server (optional)
If Python is installed:
```bash
cd rap_life
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

### Add to iPhone Home Screen
1. Put the folder on a static HTTPS host (GitHub Pages is a free option) or use a local development server for testing.
2. Open the hosted app URL in Safari on your iPhone.
3. Tap Share → Add to Home Screen.
4. Launch RAP LIFE from the new Home Screen icon.

## Save data
Game data is saved in this browser's local storage. It stays on the device/browser profile and is not synced to other devices. Clearing Safari website data can erase the save. A future version should add export/import save files.

## Current prototype limitations
- One playable artist per save in this first stage; the interface reserves artist switching for the multi-artist update.
- NPC contacts have simple availability windows and relationship values, not full autonomous daily schedules yet.
- Music performance, streams and royalties use lightweight simulation formulas.
- No real music playback, external payments, online multiplayer, or paid services.
- Calendar, contracts, touring, housing, vehicles and business ownership are planned follow-on systems.

## Development roadmap
1. Core playable loop (this build)
2. Multiple artist saves + artist switching + richer NPC schedules
3. Full calendar, appointments, rent, housing, cars and inventory
4. EP/album releases, producers/features, contracts and royalty splits
5. NPC artist ecosystem, competition, collaborations, labels and touring
6. Save export/import, balancing, polish and iPhone install testing
