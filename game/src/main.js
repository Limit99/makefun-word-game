// main.js — CHAINSMITH's state machine: title, three forges, round ends and the final
// tally. The input is one text field and one button (plus Enter); every guess goes
// through forge.js's judgeGuess, so the screen always shows the rule that was met or
// the rule that broke. ?shot=start|play|gold|end stages a screenshot scene, and
// ?autotest=1 runs the scripted self-test instead of waiting for a player.
import { judgeGuess, LINKS_TO_COMPLETE, STRIKES_TO_BREAK } from './forge.js';
import { ROUND_BONUS, ROUNDS } from './rounds.js';
import { renderFeedback, renderFinal, renderPlay, renderRoundEnd, renderTitle } from './render.js';
import { runAutotest, stageShot } from './shots.js';
import { soundClick, soundForge, soundMiss, soundWin } from './sound.js';

const BEST_KEY = 'chainsmith-best';

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Private mode or file play: the best score simply does not persist.
  }
}

/** A fresh game: three forges, no score yet, first round ready. */
function freshState() {
  return {
    roundIndex: 0,
    round: ROUNDS[0],
    current: ROUNDS[0].start,
    chain: [],
    used: new Set([ROUNDS[0].start]),
    links: 0,
    strikes: 0,
    roundScore: 0,
    totalScore: 0,
    bestChain: [],
  };
}

const game = {
  state: freshState(),
  bestScore: loadBest(),

  startGame() {
    this.state = freshState();
    this.startRound(0);
  },

  startRound(index) {
    const state = this.state;
    state.roundIndex = index;
    state.round = ROUNDS[index];
    state.current = ROUNDS[index].start;
    state.chain = [];
    state.used = new Set([ROUNDS[index].start]);
    state.links = 0;
    state.strikes = 0;
    state.roundScore = 0;
    renderPlay(state);
    renderFeedback('hint', state.round.hint);
  },

  /**
   * Forge one word. Returns the judge's verdict. Silent runs (screenshots, self-test)
   * skip sound and the banner; the state still moves exactly as in play.
   */
  forgeWord(word, silent = false) {
    const state = this.state;
    const verdict = judgeGuess(word, state.current, state.used);
    if (!verdict.ok) {
      state.strikes += 1;
      if (!silent) {
        soundMiss();
        renderPlay(state);
        renderFeedback('bad', `${verdict.reason} Strike ${state.strikes} of ${STRIKES_TO_BREAK}.`);
      }
      if (state.strikes >= STRIKES_TO_BREAK) this.finishRound(false);
      return verdict;
    }
    state.chain.push(word.toLowerCase());
    state.used.add(word.toLowerCase());
    state.current = word.toLowerCase();
    state.links += 1;
    state.roundScore += verdict.points;
    if (!silent) {
      soundForge(verdict.golden);
      renderPlay(state);
      renderFeedback(
        verdict.golden ? 'gold' : 'good',
        verdict.golden
          ? `${word.toUpperCase()} forged! Golden letter — double points, +${verdict.points} pts.`
          : `${word.toUpperCase()} forged! +${verdict.points} pts.`,
      );
    }
    if (state.links >= LINKS_TO_COMPLETE) {
      state.roundScore += ROUND_BONUS;
      this.finishRound(true);
    }
    return verdict;
  },

  finishRound(completed) {
    const state = this.state;
    state.totalScore += state.roundScore;
    if (completed) soundWin();
    if (state.chain.length > state.bestChain.length) state.bestChain = [...state.chain];
    if (state.roundIndex + 1 >= ROUNDS.length) {
      if (state.totalScore > this.bestScore) {
        this.bestScore = state.totalScore;
        saveBest(state.totalScore);
      }
      renderFinal(state.totalScore, state.bestChain, this.bestScore);
      return;
    }
    renderRoundEnd(state, completed);
  },

  nextRound() {
    soundClick();
    this.startRound(this.state.roundIndex + 1);
  },

  backToTitle() {
    soundClick();
    this.state = freshState();
    renderTitle(this.bestScore);
  },
};

function wireInput() {
  const input = document.getElementById('guess-input');
  const button = document.getElementById('forge-btn');
  const submit = () => {
    const word = input.value.trim();
    if (word.length === 0) return;
    game.forgeWord(word);
  };
  button.addEventListener('click', submit);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') submit();
  });
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^a-zA-Z]/g, '').slice(0, 8);
  });
  document.getElementById('start-btn').addEventListener('click', () => {
    soundClick();
    game.startGame();
  });
  document.getElementById('next-btn').addEventListener('click', () => game.nextRound());
  document.getElementById('again-btn').addEventListener('click', () => {
    soundClick();
    game.startGame();
  });
  document.getElementById('title-btn').addEventListener('click', () => game.backToTitle());
}

function boot() {
  wireInput();
  const params = new URLSearchParams(window.location.search);
  if (params.get('autotest') === '1') {
    runAutotest(game);
    return;
  }
  const shot = params.get('shot');
  if (shot) {
    stageShot(shot, game);
    return;
  }
  renderTitle(game.bestScore);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
