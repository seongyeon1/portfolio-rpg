import { state } from '../state.js?v=10';
import { MAP, TILE } from '../data/map.js?v=10';
import { QUEST_LABELS } from '../data/quests.js?v=10';

export function createExploration(player, interact) {
  const held = new Map();
  const game = document.getElementById('game');
  const joystick = document.getElementById('dragJoystick');
  let drag = null;
  const canMove = () => state.started && !state.dialogOpen && !state.modalOpen && !state.statusOpen && !state.endingOpen;
  const capture = (element, id) => { try { element.setPointerCapture(id); } catch { /* Window release handlers still clear input. */ } };
  const controls = document.getElementById('touchControls');
  const guide = document.getElementById('guide');
  const nav = document.getElementById('worldNav');
  const canvas = document.getElementById('minimap');
  const ctx = canvas.getContext('2d');
  const next = document.getElementById('nextQuest');
  const talk = document.getElementById('touchTalk');
  const clear = () => { held.clear(); drag = null; joystick.hidden = true; };
  game.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !canMove() || drag) return;
    e.preventDefault(); game.focus({preventScroll:true});
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};
    joystick.style.left = `${e.clientX}px`; joystick.style.top = `${e.clientY}px`;
    joystick.hidden = false; capture(game,e.pointerId);
  });
  window.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    if (!canMove()) { clear(); return; }
    e.preventDefault();
    drag.dx = e.clientX-drag.x; drag.dy = e.clientY-drag.y;
    const length = Math.hypot(drag.dx,drag.dy);
    const scale = length > 32 ? 32/length : 1;
    joystick.firstElementChild.style.transform = `translate(${drag.dx*scale}px, ${drag.dy*scale}px)`;
  }, {passive:false});
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    window.addEventListener(event, e => {
      held.delete(e.pointerId);
      if (drag?.id === e.pointerId) { drag=null; joystick.hidden=true; }
    });
  }
  for (const button of controls.querySelectorAll('[data-dir]')) {
    button.addEventListener('pointerdown', e => {
      if (!canMove()) return;
      e.preventDefault(); game.focus({preventScroll:true});
      held.set(e.pointerId, button.dataset.dir); capture(button,e.pointerId);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(event, e => held.delete(e.pointerId));
    }
  }
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', clear);
  window.addEventListener('resize', clear);
  talk.addEventListener('click', interact);
  let lastDraw = 0;
  return {
    direction() {
      if (drag && Math.hypot(drag.dx,drag.dy) >= 12) {
        const length = Math.hypot(drag.dx,drag.dy);
        return [drag.dx/length, drag.dy/length];
      }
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
