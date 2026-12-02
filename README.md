# Neon Tide: Riptide

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/oxizbinance-aox/aox-arcade-neon-tide-v2/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/oxizbinance-aox/aox-arcade-neon-tide-v2/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An original arcade game built for the [make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000). No libraries, no build step, no network — plain canvas, plain JavaScript, and sounds synthesized live in the browser.

## The idea

You pilot a little tide-skiff across a bright neon lagoon. Embers drift in from the edges — the orange ones wander, the magenta hunters chase you. Tide-cores glow gold between them. Blast the embers, grab the cores, and never touch an ember.

One rule, learned in ten seconds: **ride the tide, grab the cores, never touch an ember.** Everything else is how greedy you dare to be — cores grabbed close to an ember pay a risk bonus, the combo climbs with every grab, and every cleared wave forces a real choice: wider shots, a shield, or a magnet.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server). No install, no network, no account.

- **Move:** Arrow keys / WASD, or hold the mouse — the skiff steers toward your pointer.
- **Fire:** Space, or hold the mouse button.
- **Riptide Surge:** Shift, when the meter under the score is full — 4 seconds of double fire, piercing bolts, double score.
- **Upgrade:** after a cleared wave, press 1, 2 or 3, or click a card.
- **Restart:** R, instantly, from anywhere — mid-run or on the game-over screen.
- **Pause:** P. **Mute:** M.

## Scoring and risk

- A tide-core is worth **50 points**; a popped ember is worth **100**, a hunter **150**.
- Every third scoring action raises the **combo multiplier** (up to **x12**). It applies to everything you score. The combo decays after 4 seconds without a score, and **one hit wipes it to x1**.
- A core grabbed **close to an ember** (inside the risk radius) pays a **RISK BONUS** of 30 points per combo step on top — the HUD says so out loud.
- Clearing a wave banks a **wave bonus** (500 + 100 per wave) and opens the **upgrade choice**: Spread Shot (+1 barrel, max 3), Aegis Shield (absorbs one hit), Core Magnet (cores drift to you).
- Scoring fills the **Riptide Surge meter**. At full, Shift fires a 4-second surge: double fire rate, piercing bolts, double score.
- Every 5th wave is an **Ember Storm**: a ring of embers closes in on the lagoon.
- You have **3 lives**. A hit with the Aegis shield up breaks the shield instead ("SHIELD SAVED YOU"). Every death names its cause on screen (`HIT BY AN EMBER`, `HIT BY A HUNTER EMBER`, `CAUGHT IN THE EMBER STORM`), and the game-over screen shows the final score big, the wave reached, your best combo, and your best score.

## What is in the code

| File | Job |
| --- | --- |
| `game/index.html` | The cabinet: canvas + module entry |
| `game/style.css` | Page chrome around the cabinet |
| `game/src/config.js` | Every tuning number and colour |
| `game/src/random.js` | Seeded RNG for reproducible waves and shots |
| `game/src/state.js` | The whole game state in one factory |
| `game/src/input.js` | Keyboard + mouse, same-frame steering |
| `game/src/audio.js` | WebAudio synth — all sounds generated |
| `game/src/player.js` | The tide-skiff: steering, firing, shield |
| `game/src/bullets.js` | Shots: spread, piercing, trails |
| `game/src/hazards.js` | Embers: drift, hunt, storm ring |
| `game/src/cores.js` | Tide-cores: spawn near embers, bob, magnet |
| `game/src/comboRisk.js` | Combo multiplier + risk bonus + surge meter |
| `game/src/upgrades.js` | Wave-clear upgrade choice cards |
| `game/src/waves.js` | Wave spawn, clear bonus, storm events |
| `game/src/particles.js` | Explosions and floating score text |
| `game/src/render.js` | Lagoon, HUD, title, upgrade and game-over screens |
| `game/src/shots.js` | Deterministic staged states for screenshots |
| `game/src/main.js` | Loop, state machine, collisions, death reasons |
| `main.ts` | Entry program: copies the game, writes the dossier |

## Screenshots

The four shots in `screenshots/` are real renders of this game's own code, staged with `?shot=` states: the cover (dense wave-4 play with bullets, explosions and the full HUD), a wave-9 Ember Storm with one life left and the surge firing, the upgrade-choice screen, and the game-over screen with the final score.

## Claims — what the game really does

1. The game runs from static files with no network request: every script is a file under `game/`.
2. The game opens in desktop Chrome and plays from `game/index.html`.
3. The skiff steers with Arrow keys or WASD (thrust with drag, capped top speed).
4. Holding the mouse steers the skiff toward the pointer instead of the keys.
5. Space fires; holding the mouse button fires too.
6. Bullets leave the skiff's nose and fly in the direction it faces.
7. Drifters wander and drift inward, bouncing off the walls.
8. Hunters steer toward the skiff inside a 330px sense range and wrap around the edges.
9. Hunters take two hits; drifters pop in one.
10. A popped hunter pays 150 points; a popped drifter pays 100.
11. Tide-cores bob on the water and glow gold.
12. Half the cores spawn near a live ember, inside the risk radius.
13. Grabbing a core pays 50 points before the multiplier.
14. A core grabbed inside the risk radius pays a risk bonus of 30 per combo step.
15. Every third scoring action raises the combo multiplier, up to x12.
16. The combo decays after 4 seconds without a score.
17. One hit resets the combo chain and multiplier to x1.
18. The HUD shows the score huge at top centre, with a surge meter beneath it.
19. The HUD shows lives as ship icons in the top-left corner.
20. The HUD shows the wave number big in the top-right corner, with embers left beneath it.
21. The HUD shows the combo multiplier and the risk-bonus hint in gold.
22. The HUD shows the spread level, magnet state and best score under the lives.
23. Scoring fills the surge meter: cores add 6, embers add 8.
24. At a full meter, Shift fires a 4-second Riptide Surge.
25. During a surge the fire rate doubles and bolts pierce through embers.
26. During a surge every point is doubled and a green edge glow marks the 4 seconds.
27. Clearing a wave banks 500 + 100 per wave as a bonus.
28. Clearing a wave opens the upgrade choice: three cards, keys 1/2/3 or click.
29. Spread Shot adds one barrel per pick, up to 3 barrels.
30. Aegis Shield absorbs one hit and shows a green ring around the skiff.
31. Picking Aegis while it is held grants +1 life, up to 5.
32. Core Magnet pulls cores toward the skiff inside 280px.
33. Every 5th wave is an Ember Storm: a ring of 16 embers closes in.
34. The wave banner names the wave under the HUD and fades without covering the action.
35. A hit with no shield costs one life and grants 2 seconds of invulnerability.
36. A hit shows a screen shake and an explosion at the skiff.
37. The game has 3 lives; at 0 lives the game-over screen appears.
38. Every death names its cause: ember, hunter ember, or ember storm.
39. The game-over screen shows the final score big, the wave reached, the best combo and the best score.
40. R restarts instantly from anywhere, including mid-run and game over.
41. P pauses; the pause screen says how to resume.
42. M mutes all synthesized sound.
43. All sounds are synthesized with WebAudio; no audio files are loaded.
44. The best score persists in localStorage across runs.
45. The title screen states the one rule, the controls and the best score.
46. The background is a bright teal lagoon with moving tide bands, stars and reef silhouettes.
47. Popping an ember makes an explosion burst, a shockwave ring and floating score text.
48. The staged screenshots are real renders of the game's own code via `?shot=` states.
49. `main.ts` resolves every input path from its own file URL, never from the working directory.
50. `main.ts` writes a dossier.json that is byte-identical across two runs from different directories.

## License

MIT — see `LICENSE`.
