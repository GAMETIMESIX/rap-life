# Life Simulation foundation prototype

This folder contains the first playable foundation for the new persistent life simulator. The permanent game name is intentionally undecided.

## Included in this slice
- Create independent worlds with a chosen character birth date (1850–2199).
- The birth year determines the starting historical/future era description.
- Choose a starting city, family structure, and a basic personality tendency; household resources are generated at birth.
- Begin at birth and track age against the actual calendar.
- Advance the world by one month, six months, one year, or five years.
- Birthdays are tracked for every playable life in the world.
- Family members have their own ages, education, occupations, moods, memories, and life outcomes.
- Player characters have an emotional state, a personal memory record, and visible knowledge, creativity, social, and practical development stats.
- Learning, family time, and community experiences change relevant stats.
- School stages and first jobs appear as characters age.
- People have individual life expectancies; death is recorded in the world history and the world continues beyond a character's life.
- Household circumstances are generated rather than selected by the player.
- Family member names use more appropriate parent name pools.
- World history records births, birthdays, decade transitions, and time progression.
- Create additional playable lives in the same world, born between the world's start date and its current date.
- Export all saved worlds as a JSON backup.
- Local browser persistence and offline-capable PWA shell.

## Try it
After this branch is merged into the GitHub Pages main branch, open:

https://GAMETIMESIX.github.io/rap-life/life-sim/

The folder can also be opened locally in a browser. Service-worker/offline installation requires HTTPS or localhost.

## Save compatibility
This prototype uses a new local-storage key: life-sim-worlds-v1. It does not read, overwrite, migrate, or delete the existing RAP LIFE key raplife-save-v1. The original app remains in the repository root.

Use Export save before testing or changing browsers. Browser-local data is not automatically synchronized across devices.

## Current limitations
This is a foundational vertical slice, not the finished simulator. Aging and life expectancy are simplified prototype rules, not a medical or actuarial model. It does not yet include full career paths, detailed school systems, complete NPC daily schedules, a dynamic market, building construction, procedural technology inventions, or a full 2.5D world map. The world page explicitly distinguishes the current calendar/era foundation from those planned systems.

## Next slices
1. Deepen family and NPC memories, personality, moods, and independent events.
2. Add education, life-stage agency, school, work, and everyday needs.
3. Build a persistent city and cultural ecosystem with businesses, products, artists, events, and consumer activities.
4. Add ownership, architecture/construction, institutions, and legacy across generations.
5. Expand technology and society progression with data-driven historical and speculative era content.
6. Add richer 2.5D presentation after core simulation systems are stable.
