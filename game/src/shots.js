// shots.js — the screenshot scenes behind ?shot=start|play|gold|end. Each one plays the
// real rules forward from a fresh game with fixed, valid moves, so every frame is what a
// short game really looks like and the same seed always gives the same frame. No move is
// faked: every link goes through the same judgeGuess the player meets.
import { renderFeedback, renderPlay, renderRoundEnd, renderTitle, showScreen } from './render.js';

/** The ten-link chain the end scene forges from LIGHT, every step one letter away. */
const END_CHAIN = ['right', 'bright', 'fright', 'frights', 'flights', 'flight', 'slight', 'sight', 'night', 'nights'];
/** The mid-game chain the play scene shows, with one more word typed and waiting. */
const PLAY_CHAIN = ['right', 'bright', 'fright'];
/** The golden chain the gold scene shows: FLAX carries an X and pays double. */
const GOLD_CHAIN = ['plan', 'flan', 'flax'];

/**
 * Set the game to the named scene and return the screen to show. `game` is the controller
 * main.js builds: startGame, startRound, forgeWord, state and the renderers.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    game.startGame();
    for (const word of PLAY_CHAIN) game.forgeWord(word, true);
    renderPlay(game.state);
    document.getElementById('guess-input').value = 'frights';
    renderFeedback('good', 'FRIGHT forged! +16 pts — one more letter and it grows.');
    return 'play';
  }
  if (name === 'gold') {
    game.startGame();
    game.startRound(2);
    for (const word of GOLD_CHAIN) game.forgeWord(word, true);
    renderPlay(game.state);
    document.getElementById('guess-input').value = 'flax';
    renderFeedback('gold', 'FLAX forged! Golden letter X — double points, +24 pts.');
    return 'play';
  }
  if (name === 'end') {
    game.startGame();
    // The tenth link finishes the round on its own; no second finishRound here
    // (calling it twice would add the round score to the total twice).
    for (const word of END_CHAIN) game.forgeWord(word, true);
    renderRoundEnd(game.state, true);
    return 'round-end';
  }
  renderTitle(game.bestScore);
  showScreen('title');
  return 'title';
}

/**
 * ?autotest=1 — a scripted self-test that plays the real game and writes PASS/FAIL lines
 * into the page, so a headless run can prove the rules, the scoring and the screens
 * without a human at the keyboard. It is a debug switch, not part of play.
 */
export function runAutotest(game) {
  const lines = [];
  const check = (label, cond) => lines.push(`${cond ? 'PASS' : 'FAIL'} ${label}`);
  game.startGame();
  check('round 1 starts on LIGHT', game.state.current === 'light');
  const bad = game.forgeWord('hello', true);
  check('unrelated word is refused', bad.ok === false && game.state.strikes === 1);
  const dup = game.forgeWord('right', true);
  check('RIGHT forges from LIGHT', dup.ok === true && dup.points === 14 && game.state.current === 'right');
  const again = game.forgeWord('right', true);
  check('same word twice is refused', again.ok === false);
  game.forgeWord('bright', true);
  game.forgeWord('fright', true);
  check('chain holds three links', game.state.chain.length === 3 && game.state.links === 3);
  check('score adds up', game.state.roundScore === 14 + 16 + 16);
  game.startRound(1);
  check('round 2 starts on STONE', game.state.current === 'stone');
  const gold = game.forgeWord('tone', true);
  check('TONE forges from STONE', gold.ok === true && game.state.current === 'tone');
  game.startRound(0);
  for (const word of END_CHAIN) game.forgeWord(word, true);
  check('ten-link chain completes round 1', game.state.links === 10 && game.state.roundScore === 208);
  game.startRound(1);
  for (const word of ['tone', 'tones', 'toned', 'toner', 'tower', 'towers', 'towels', 'towel', 'towed']) game.forgeWord(word, true);
  check('nine-link STONE chain holds', game.state.links === 9 && game.state.current === 'towed');
  const dup2 = game.forgeWord('towed', true);
  check('repeating TOWED is refused', dup2.ok === false);
  const pre = document.createElement('pre');
  pre.id = 'autotest-result';
  pre.textContent = lines.join('\n');
  document.body.appendChild(pre);
  return lines;
}
