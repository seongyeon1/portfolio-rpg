import { state } from '../state.js?v=10';
import { writeProgress } from '../progress.js?v=10';

export function wireOverlays(player) {
  const title = document.getElementById('titleOverlay');
  const start = document.getElementById('startBtn');
  const hud = document.getElementById('hud');
  const ending = document.getElementById('ending');
  const counter = document.getElementById('questCounter');
  start.disabled = false;
  start.textContent = state.cleared.size ? '이어서 탐험하기 →' : '탐험 시작하기 →';
  counter.textContent = state.cleared.size;
  get('quest').forEach(q => { q.cleared = state.cleared.has(q.questId); });
  function startGame() {
    if (state.modalOpen || state.statusOpen) return;
    title.classList.add('hide'); hud.classList.add('show'); state.started = true;
    document.getElementById('game').focus();
  }
  start.addEventListener('click', startGame);
  document.getElementById('homeBtn').addEventListener('click', () => {
    if (state.dialogOpen || state.modalOpen || state.statusOpen) return;
    state.started = false; hud.classList.remove('show'); title.classList.remove('hide');
    document.getElementById('saveHint').textContent = `모은 별 ${state.cleared.size}/6개 · 진행은 이 브라우저에 저장됩니다`;
    start.textContent = '이어서 탐험하기 →'; start.focus();
  });
  function continueGame() { ending.classList.remove('show'); state.endingOpen = false; document.getElementById('game').focus(); }
  document.getElementById('continueBtn').addEventListener('click', continueGame);
  document.getElementById('replayBtn').addEventListener('click', () => {
    continueGame(); state.cleared.clear();
    document.getElementById('questToast').classList.remove('show');
    try { writeProgress(localStorage, state.cleared); } catch { /* Storage unavailable. */ }
    counter.textContent = '0'; get('quest').forEach(q => { q.cleared = false; });
    player.pos = state.spawn.clone(); camPos(player.pos);
  });
  return {
    showEnding() {
      state.endingOpen = true; ending.classList.add('show');
      document.getElementById('continueBtn').focus();
    },
  };
}
