// forge.js — the one rule of CHAINSMITH: a new word must be exactly one letter away
// from the current word (add one letter, remove one letter, or swap one letter), be in
// the wordbook, and not already forged in this round.
import { WORD_SET } from './words.js';

/** The letters that make a link golden: forge with one of them and the link pays double. */
export const GOLDEN_LETTERS = new Set(['j', 'q', 'x', 'z']);
export const LINKS_TO_COMPLETE = 10;
export const STRIKES_TO_BREAK = 3;

/**
 * Is `next` exactly one letter away from `current`? True for one swap (same length,
 * one position differs), one insertion (one longer, all else in order) or one deletion
 * (one shorter, all else in order). Nothing else counts as a forge.
 */
export function isOneLetterAway(current, next) {
  const a = current.toLowerCase();
  const b = next.toLowerCase();
  if (a === b) return false;
  if (a.length === b.length) {
    let diffs = 0;
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) diffs += 1;
    return diffs === 1;
  }
  if (Math.abs(a.length - b.length) !== 1) return false;
  const [shorter, longer] = a.length < b.length ? [a, b] : [b, a];
  let i = 0;
  let j = 0;
  let skipped = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) { i += 1; j += 1; }
    else if (!skipped) { skipped = true; j += 1; }
    else return false;
  }
  return true;
}

/** Does the word carry a golden letter (J, Q, X or Z)? */
export function hasGoldenLetter(word) {
  for (const ch of word.toLowerCase()) if (GOLDEN_LETTERS.has(ch)) return true;
  return false;
}

/**
 * Points for forging `word`: 10 base, +2 for each letter past three, doubled when the
 * word carries a golden letter.
 */
export function scoreLink(word) {
  const base = 10 + Math.max(0, word.length - 3) * 2;
  return hasGoldenLetter(word) ? base * 2 : base;
}

/**
 * Judge one guess. Returns { ok, points, golden, reason } — reason is the exact words
 * the player sees when a guess fails, so it must name the rule that broke.
 */
export function judgeGuess(guess, current, usedInRound) {
  const word = guess.trim().toLowerCase();
  if (word.length === 0) return { ok: false, points: 0, golden: false, reason: 'Type a word first.' };
  if (!/^[a-z]+$/.test(word)) return { ok: false, points: 0, golden: false, reason: 'Letters only — no numbers or symbols.' };
  if (word.length < 3 || word.length > 8) return { ok: false, points: 0, golden: false, reason: 'Words run 3 to 8 letters.' };
  if (!WORD_SET.has(word)) return { ok: false, points: 0, golden: false, reason: `"${word.toUpperCase()}" is not in the wordbook.` };
  if (usedInRound.has(word)) return { ok: false, points: 0, golden: false, reason: `"${word.toUpperCase()}" is already in this chain.` };
  if (!isOneLetterAway(current, word)) {
    return { ok: false, points: 0, golden: false, reason: `"${word.toUpperCase()}" is not one letter away from ${current.toUpperCase()}.` };
  }
  const golden = hasGoldenLetter(word);
  return { ok: true, points: scoreLink(word), golden, reason: '' };
}
