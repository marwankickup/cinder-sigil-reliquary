# Cinder Sigil: The Ashen Reliquary

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/marwankickup/cinder-sigil-reliquary/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/marwankickup/cinder-sigil-reliquary/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder built for the make.fun bounty [best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600). You are the Sigilbearer, climbing a burning reliquary tower of 15 floors. Forge a deck of ember sigils, read enemy intents, and shatter the Reliquary Heart at the top — or burn trying.

## How to play

- **Map:** Click a glowing room to enter it. Battles, Elites, Shops, Rest sites, Treasure vaults and Events branch up the tower; the Boss waits on floor 15. The run ends in victory at the Boss, or in defeat when your HP hits zero.
- **Combat:** Turn-based. You have 3 Energy per turn and draw 5 cards. Click a card, then click an enemy to target it (area and self cards play immediately). End your turn to let enemies execute the **intent** shown above their heads: ⚔ attack (with damage), ⬢ block, ▲ buff, ▼ debuff.
- **Statuses:** Strength adds damage, Weak cuts attacks by 25%, Vulnerable makes a foe take +50% damage, Burn ticks damage every turn, Block absorbs damage and fades each round.
- **Deckbuilding:** After each victory pick 1 of 3 cards (or skip) and take the gold. Shops sell cards, relics and potions, and can remove a card from your deck. Rest sites heal 30% or upgrade a card (+). Treasure grants a relic; Events offer risky choices. Relics are permanent passives; potions sit in 2 slots — click one in combat to use it.
- **Seed:** Every run is seeded (shown on the title screen). Add `?seed=123` to the address for a reproducible run.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Play cards, target enemies, choose rooms and rewards |
| `1`–`9` | Select / play the card in that hand slot |
| `E` or `Enter` | End turn |
| `Esc` | Cancel card targeting |
| `M` | Mute / unmute sound |

## Run it

Open `game/index.html` in a desktop browser — it plays fully offline with no build step and no network requests. For a local server: `node serve.ts`, then open http://localhost:8080. To build the make.fun hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Layout

- `game/index.html` — page shell and styles
- `game/src/config.js` — shared constants
- `game/src/random.js` — seeded RNG
- `game/src/cards.js` — 36-card pool, relics, potions
- `game/src/enemies.js` — 8 foes, 3 elites, 1 boss, procedural SVG sprites
- `game/src/run.js` — 15-floor branching tower map and run state
- `game/src/combat.js` — turn-based combat rules, intents, statuses
- `game/src/render.js` — all screens (title, map, combat, reward, shop, rest, event, end)
- `game/src/input.js` — mouse and keyboard wiring
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/shots.js` — deterministic `?shot=` screenshot scenes
- `game/src/main.js` — game flow and screen transitions
- `main.ts` — copies `game/` + `screenshots/` to the output and writes `dossier.json`
- `serve.ts` — tiny static server for local playtests
- `screenshots/` — 1-combat (cover), 2-map, 3-reward, 4-boss
- `shots.json` — maps each screenshot to its `?shot=` scene

## License

MIT — see [LICENSE](LICENSE).
