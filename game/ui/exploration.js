import { state } from '../state.js?v=9';
import { MAP, TILE } from '../data/map.js?v=9';
import { QUEST_LABELS } from '../data/quests.js?v=9';

export function createExploration(player, interact) {
  const held = new Map();
  const controls = document.getElementById('touchControls');
  const guide = document.getElementById('guide');
  const nav = document.getElementById('worldNav');
  const canvas = document.getElementById('minimap');
  const ctx = canvas.getContext('2d');
  const next = document.getElementById('nextQuest');
  const talk = document.getElementById('touchTalk');
  const clear = () => held.clear();
  for (const button of controls.querySelectorAll('[data-dir]')) {
    button.addEventListener('pointerdown', e => {
      e.preventDefault(); held.set(e.pointerId, button.dataset.dir); button.setPointerCapture(e.pointerId);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(event, e => held.delete(e.pointerId));
    }
  }
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', clear);
  talk.addEventListener('click', interact);
  let lastDraw = 0;
  return {
    direction() {
      const directions = [...held.values()];
      return [Number(directions.includes('right')) - Number(directions.includes('left')),
        Number(directions.includes('down')) - Number(directions.includes('up'))];
    },
    update() {
      const blocked = state.modalOpen || state.statusOpen || state.endingOpen;
      const active = state.started && !blocked;
      controls.hidden = !active;
      guide.hidden = !active || state.dialogOpen;
      nav.hidden = !active || state.dialogOpen;
      if (!active || state.dialogOpen) clear();
      controls.classList.toggle('talking', state.dialogOpen);
      talk.disabled = !state.dialogOpen && !state.activeQuest && !state.activeStone;
      talk.textContent = state.dialogOpen ? '다음 ▼' : state.activeStone ? '프로젝트' : '대화 / 확인';
      if (!active || performance.now() - lastDraw < 100) return;
      lastDraw = performance.now();
      const sx = canvas.width / (MAP[0].length * TILE), sy = canvas.height / (MAP.length * TILE);
      ctx.fillStyle = '#b8d8ad'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      MAP.forEach((row,y) => [...row].forEach((ch,x) => {
        ctx.fillStyle = ch === '#' ? '#527453' : ch === '~' ? '#84b9d1' : ch === '=' ? '#b88b62' : ch === 'H' ? '#c85577' : ch === 'F' ? '#84b9d1' : ch === 'p' ? '#e8ded1' : ch === '+' ? '#f6ddb6' : '#b8d8ad';
        ctx.fillRect(x*TILE*sx, y*TILE*sy, TILE*sx, TILE*sy);
      }));
      const signs = get('quest');
      for (const q of signs) {
        ctx.fillStyle = q.cleared ? '#fffdf8' : '#ffe45e';
        ctx.beginPath(); ctx.arc(q.pos.x*sx,q.pos.y*sy,6,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = '#2a1f3d'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign='center';
        ctx.fillText(q.questId, q.pos.x*sx, q.pos.y*sy+3);
      }
      ctx.fillStyle='#c8264f'; ctx.beginPath(); ctx.arc(player.pos.x*sx,player.pos.y*sy,3.5,0,Math.PI*2); ctx.fill();
      const target = signs.filter(q => !q.cleared).sort((a,b) => player.pos.dist(a.pos)-player.pos.dist(b.pos))[0];
      if (!target) { next.textContent='별 6개 완성! 자유롭게 둘러보세요'; return; }
      const dx=target.pos.x-player.pos.x, dy=target.pos.y-player.pos.y;
      const arrow=Math.abs(dx)>Math.abs(dy) ? (dx>0?'→':'←') : (dy>0?'↓':'↑');
      next.textContent = `${arrow} 다음 별: ${QUEST_LABELS[target.questId-1]}`;
    },
  };
}
