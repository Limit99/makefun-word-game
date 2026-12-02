// rounds.js — the three forges of one game: start word, par links and the line the
// player sees when the round opens. Each start word was picked for its neighbours:
// LIGHT leans on RIGHT / NIGHT / FLIGHT, STONE on TONE / STORE / PHONE, PLANT on
// PLAN / PLANK / SLANT, so a first link is always in reach.
export const ROUNDS = [
  {
    start: 'light',
    title: 'Forge 1 — LIGHT',
    hint: 'LIGHT leans on RIGHT, NIGHT and FLIGHT. One letter, one link.',
  },
  {
    start: 'stone',
    title: 'Forge 2 — STONE',
    hint: 'STONE leans on TONE, STORE and PHONE. Grow it or shrink it.',
  },
  {
    start: 'plant',
    title: 'Forge 3 — PLANT',
    hint: 'PLANT leans on PLAN, PLANK and SLANT. Chain it to ten links.',
  },
];

export const ROUND_BONUS = 50;
