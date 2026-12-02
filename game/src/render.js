// render.js — everything the player sees: the title screen with the rules, the forge
// in play with its tiles and chain, and the end of a round. One function per screen,
// each writing only its own panel so a screenshot always shows a complete state.
import { GOLDEN_LETTERS } from './forge.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_END = 'round-end';
export const SCREEN_FINAL = 'final';

function el(id) {
  return document.getElementById(id);
}

/** Show one screen panel, hide the other three. */
export function showScreen(name) {
  for (const panel of ['screen-title', 'screen-play', 'screen-round-end', 'screen-final']) {
    el(panel).classList.toggle('hidden', panel !== `screen-${name}`);
  }
}

/** A word as a row of letter tiles; golden letters get the gold tile. */
export function wordTiles(word, size) {
  return [...word.toUpperCase()].map((ch) => {
    const golden = GOLDEN_LETTERS.has(ch.toLowerCase());
    return `<span class="tile${size ? ` tile-${size}` : ''}${golden ? ' tile-gold' : ''}">${ch}</span>`;
  }).join('');
}

/** The title screen: the name, the twist, the three rules and the controls. */
export function renderTitle(bestScore) {
  showScreen(SCREEN_TITLE);
  el('best-score').textContent = bestScore > 0 ? `Best forge yet: ${bestScore} pts` : 'Your first forge awaits.';
  el('status').textContent = 'CHAINSMITH. Forge a chain of words, one letter at a time.';
}

/** The play screen: round, current word, chain so far, strikes, progress and score. */
export function renderPlay(state) {
  showScreen(SCREEN_PLAY);
  el('round-title').textContent = state.round.title;
  el('round-hint').textContent = state.round.hint;
  el('current-word').innerHTML = wordTiles(state.current, 'big');
  el('current-label').textContent = `Forge from ${state.current.toUpperCase()}`;
  el('score-value').textContent = String(state.totalScore + state.roundScore);
  el('round-score').textContent = `Round ${state.roundScore} pts`;
  el('links-progress').textContent = `Links ${state.links} / 10`;
  el('progress-fill').style.width = `${state.links * 10}%`;
  el('strikes').innerHTML = [0, 1, 2].map((i) => (
    `<span class="strike${i < state.strikes ? ' strike-spent' : ''}" title="${i < state.strikes ? 'strike spent' : 'strike left'}">✕</span>`
  )).join('');
  el('chain-strip').innerHTML = state.chain.length === 0
    ? '<span class="chain-empty">Your chain starts here — forge the first link.</span>'
    : state.chain.map((word, i) => (
        `${i === 0 ? '' : '<span class="chain-arrow">→</span>'}<span class="chain-word">${wordTiles(word, 'small')}</span>`
      )).join('');
  const input = el('guess-input');
  input.value = '';
  input.focus();
  el('status').textContent = `Round ${state.roundIndex + 1} of 3. Current word ${state.current.toUpperCase()}. ${state.links} links forged.`;
}

/**
 * The feedback banner under the input: green for a forged link (with its points),
 * red for a miss (with the exact rule that broke), grey for a hint.
 */
export function renderFeedback(kind, message) {
  const banner = el('feedback');
  banner.className = `feedback feedback-${kind}`;
  banner.textContent = message;
}

/** The end of a round: the whole chain, the round score and what comes next. */
export function renderRoundEnd(state, completed) {
  showScreen(SCREEN_ROUND_END);
  el('end-heading').textContent = completed ? 'FORGE COMPLETE!' : 'CHAIN BROKEN';
  el('end-sub').textContent = completed
    ? `Ten links from ${state.round.start.toUpperCase()} — the forge holds. +50 bonus.`
    : `Three strikes — the chain snapped at ${state.links} link${state.links === 1 ? '' : 's'}.`;
  el('end-chain').innerHTML = state.chain.map((word, i) => (
    `${i === 0 ? '' : '<span class="chain-arrow">→</span>'}<span class="chain-word">${wordTiles(word, 'small')}</span>`
  )).join('');
  el('end-score').textContent = `Round score: ${state.roundScore} pts  ·  Total: ${state.totalScore} pts`;
  el('next-btn').textContent = state.roundIndex + 1 < 3 ? 'Next forge →' : 'See the final tally →';
  el('status').textContent = completed ? 'Forge complete.' : 'Chain broken.';
}

/** The end of the game: total score, best chain and a fresh start. */
export function renderFinal(totalScore, bestChain, bestScore) {
  showScreen(SCREEN_FINAL);
  el('final-score').textContent = `${totalScore} pts`;
  el('final-best').textContent = bestScore > 0 && totalScore >= bestScore
    ? 'A new best forge!'
    : `Best forge yet: ${bestScore} pts`;
  el('final-chain').innerHTML = bestChain.length === 0
    ? '<span class="chain-empty">No chain was forged this time.</span>'
    : bestChain.map((word, i) => (
        `${i === 0 ? '' : '<span class="chain-arrow">→</span>'}<span class="chain-word">${wordTiles(word, 'small')}</span>`
      )).join('');
  el('status').textContent = `Game over. Total score ${totalScore} points.`;
}
