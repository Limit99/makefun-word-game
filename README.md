[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Limit99/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Limit99/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# CHAINSMITH — Forge a Chain of Words

A small, complete, original word game that runs in desktop Chrome from static files,
no install and no network. Open `game/index.html` (or `node serve.ts`, then
http://localhost:8080) and play with keyboard and mouse.

## The twist

Every new word must be **exactly one letter away** from the last: add one letter,
remove one letter, or swap one letter. LIGHT → RIGHT → BRIGHT → FRIGHT. Grow the
word, shrink it, bend it — the chain is your score.

## How to play

- Type a word and press **Enter** or click **FORGE**.
- Forge **10 links** to complete a forge (+50 bonus).
- Three wrong guesses **break the chain** — a strike each.
- Letters **J Q X Z** are golden: a link carrying one pays **double**.
- Three forges per game: LIGHT, STONE, then PLANT.

Every guess gets immediate, readable feedback naming the rule that was met or the
rule that broke ("not one letter away from LIGHT", "not in the wordbook", "already
in this chain").

## Files

- `game/index.html` — the page shell and all four screens.
- `game/style.css` — the forge look: dark iron, amber fire, gold for rare letters.
- `game/src/main.js` — the state machine: title, three forges, round ends, final tally.
- `game/src/forge.js` — the one rule: one-letter-away checks, golden letters, scoring.
- `game/src/words.js` — the wordbook (~2,300 common English words, 3–8 letters).
- `game/src/rounds.js` — the three forges and their start words.
- `game/src/render.js` — every screen the player sees.
- `game/src/shots.js` — screenshot scenes (?shot=start|play|gold|end) and ?autotest=1.
- `game/src/sound.js` — tiny synthesized sounds, no audio files.
- `main.ts` — hands the game in: copies game/ and screenshots/ and writes dossier.json.
- `screenshots/` — 4 real renders of the game in a browser (title, mid-chain,
  golden link, forge complete).

## Local results

- `?autotest=1` plays the real rules forward and prints PASS/FAIL lines: ten-link
  chain from LIGHT completes the round at 208 pts (158 links + 50 bonus), the
  nine-link STONE chain holds, repeats and unrelated words are refused.
- Playtest: real browser run, 0 console errors, 4 screenshots at 1280×720.

## License

MIT — see LICENSE.
