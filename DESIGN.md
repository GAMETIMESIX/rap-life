# Life Simulation — Master Architecture

## Product identity
Working title: Untitled Life Simulation. The former RAP LIFE name is retired; choose a permanent name later.

## Product promise
A detailed but accessible life simulator in which a person is born into a persistent, evolving world. The player can live an ordinary life, create art, build institutions, shape cities, participate in culture, or influence history. There is no prescribed winning condition.

## Foundational principles
1. The world persists beyond any character's death.
2. A new character can be born into an existing world and inherit its accumulated history.
3. Every person has personality, emotions, moods, memories, relationships, ambitions, and an independent life.
4. Time period changes actual gameplay: products, technology, culture, careers, laws, events, and opportunities fit the selected birth year.
5. A character has a real calendar date (year, month, day); birthdays and aging happen on the birthday.
6. Socioeconomic circumstances affect access, choices, hardship, and opportunity without defining a correct way to play.
7. Wealth and influence unlock activities, responsibilities, access, and social experiences—not merely larger balances.
8. The player can create lasting things: businesses, brands, products, music, inventions, buildings, landmarks, institutions, and movements.
9. The player can consume the world: concerts, premieres, games, fashion shows, restaurants, nightlife, travel, and cultural events.
10. Decisions should be meaningful and efficient. Avoid excessive sequential tapping; group related decisions and support quick actions and optional time speed.
11. Mobile-friendly, detailed but accessible, with no microtransactions, paid energy, premium currency, or real-money gameplay gates.

## Simulation layers
### World
World identity, timeline, starting year, historical/alternate-history rules, calendar, time speed, event history, cities, neighborhoods, population, institutions, political structures, economy, culture, transportation, infrastructure, geography, and technological/scientific progression. Products and services are introduced, age, become obsolete, vintage, collectible, or disappear. Independent world events continue when the player is not interacting.

### People
Player characters and NPCs share the same person model: identity, birth/death dates, family, appearance, education, occupation, finances, location, personality, traits, ambitions, beliefs, relationships, memories, emotional state, health, and life history. Emotions are event-triggered; moods are longer-lasting. Memories have subjects, context, emotional weight, importance, source, and decay/reinforcement rules. Significant events persist and influence later behavior. NPCs have independent routines, goals, relationships, careers, families, finances, and life events.

### Life
Life stages: infancy, early childhood, childhood, adolescence, young adulthood, adulthood, older adulthood. Agency and available decisions change with age. Education routes include school, vocational training, university, self-teaching, dropping out, and era-appropriate options. Careers are opportunities, not character classes; switching paths is allowed. Systems include health, mental well-being, needs, housing, family, relationships, hobbies, crime, legal consequences, retirement, aging, and death.

### Economy and social class
Dynamic finances: income, expenses, assets, liabilities, debt, benefits, taxes, rent/mortgage, utilities, food, transportation, healthcare, education, insurance, and discretionary spending. Socioeconomic conditions create differentiated everyday experiences and constraints. Wealth unlocks ownership, access, memberships, travel, events, influence, and responsibilities. Businesses and assets operate over time with employees, leadership, ownership, competition, regulation, success, decline, succession, and failure.

### Culture and consumption
Procedural and curated cultural ecosystems per city: music scenes, artists, labels, fashion designers, brands, sports teams, venues, restaurants, nightlife, media, film, theater, festivals, events, influencers, and local institutions. The player participates as creator, worker, owner, fan, customer, audience member, investor, or observer. Artists and products develop catalogs, releases, reputation, trends, audiences, tours, merchandise, legacy, and changing cultural value.

### Creation and physical world change
Architecture, engineering, construction, infrastructure, public art, monuments, venues, businesses, and districts can be developed. Created structures become persistent map locations and affect city identity, tourism, economy, nearby development, and world history. Projects require budgets, plans, approvals, materials, teams, timelines, and maintenance. Landmarks and institutions can outlive their founders.

### Legacy
Character death does not delete contributions. Businesses, brands, buildings, inventions, art, estates, family relationships, and historical records persist. Ownership and leadership can transfer by inheritance, sale, acquisition, public markets, or era-appropriate mechanisms. Future playable lives can work for, consume, compete with, invest in, inherit from, or reshape things created by earlier characters. Multiple playable lives can exist in a world; multiple independent worlds can be created.

## Time and era model
The player chooses a world start year and a character's full birth date. Historical setting affects starting technology, available occupations, communication, transport, education, laws, culture, products, social expectations, and historical events. The world progresses through its own simulation; there are no arbitrary fixed tech unlocks. Research, investment, institutions, resources, politics, and unpredictable events influence development. Future eras can introduce speculative technologies and new industries while maintaining internal consistency. Alternate history may be optional. Birthdays are tracked for player and NPCs; birthday events, gifts, celebrations, and memories are possible.

## Interaction and presentation
2.5D presentation with navigation from world map to city/district to location/activity. Three interaction depths: overview, location details, grouped decisions. Avoid constant character movement or repetitive tap chains. Pause, normal, accelerated time, event summaries, and automation of routine actions are design goals. Rich readable UI, quick actions, optional deeper detail.

## Suggested modular architecture
- world-engine: calendar, clock, eras, events, simulation tick, world state.
- person-engine: identity, age, life stages, health, needs, personality.
- emotion-engine: emotions, moods, triggers, regulation, emotional contagion where appropriate.
- memory-engine: autobiographical and social memories, recall, reinforcement, decay, influence on behavior.
- relationship-engine: trust, attachment, affection, conflict, obligations, reputation.
- family-engine: kinship, guardianship, births, inheritance, family tree.
- npc-engine: independent goals, schedules, autonomous action selection.
- economy-engine: prices, wages, class, assets, businesses, markets.
- career-engine: education, jobs, progression, business and creative paths.
- culture-engine: artists, releases, events, trends, sports, fashion, media.
- construction-engine: parcels, zoning, projects, landmarks, city change.
- legacy-engine: estate, succession, institutions, historical record.
- save-engine: world saves, character lives, migrations, export/import.
- ui-engine: accessible navigation and decision flows.
- render-engine: 2.5D scene and map presentation.

## Technical direction
Keep the existing static web app as a working prototype and preserve its current local save key (raplife-save-v1) until a tested migration/export path exists. Evolve in small vertical slices. Do not replace or clear existing user saves. Keep offline-capable PWA support and mobile-first controls. Start with deterministic, data-driven simulation rules and local persistence; optimize NPC/world updates by scheduled events rather than simulating every person every frame. Add a versioned save schema and migration tests before changing persisted data. A separate world database should contain world timeline, entities, institutions, and history; character save slots reference a world and preserve individual life state. No server or paid service required for the initial playable foundations.

## First vertical slices
1. World and birth-date setup: create a world with selected year; choose character birth date, city, and basic family background; create a save slot.
2. Calendar and aging: accurate date progression, birthdays, age milestones, and life stages.
3. People and family: parent/guardian/sibling generation, person profiles, personalities, initial relationships.
4. Emotion and memory: event-triggered emotion, mood persistence, meaningful memories, relationship consequences.
5. Persistent world history: world events and institutions survive character death; new lives enter the same world.
6. City and culture prototype: location graph, NPC schedules, businesses, cultural events, and player consumption.
7. Career and creation systems: education, work, business, music, fashion, architecture, ownership and legacy.
8. 2.5D presentation and polish: introduce richer isometric scenes after the simulation model is stable.

## Current baseline
The current public GitHub Pages prototype is still the old artist-centric RAP LIFE app. It is not yet the full simulator. It is preserved on main; new foundation work is on the life-sim-foundation branch. Existing local browser saves must be preserved during future upgrades.
