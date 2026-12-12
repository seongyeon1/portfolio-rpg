/* =========================================================
   SEONGYEON KIM — KIRBY'S QUEST PORTFOLIO (Kaboom RPG)
   Entry point: wires modules together.
   ========================================================= */
import { state }              from './state.js?v=9';
import { wireErrorToast }     from './error-toast.js?v=9';
import { createPalette }      from './palette.js?v=9';
import { QUEST_LABELS, QUESTS } from './data/quests.js?v=9';
import { PROJECTS }           from './data/projects.js?v=9';
import { MAP, TILE }          from './data/map.js?v=9';
import { buildTiles }         from './world/tiles.js?v=9';
import { buildSigns }         from './world/signs.js?v=9';
import { buildStones }        from './world/stones.js?v=9';
import { spawnClouds }        from './world/clouds.js?v=9';
import { createPlayer }       from './player.js?v=9';
import { createDialogSystem } from './ui/dialog.js?v=9';
import { modal } from './portfolio.js?v=9';
import { createExploration } from './ui/exploration.js?v=9';
import { writeProgress } from './progress.js?v=9';

import { wireOverlays }       from './ui/overlays.js?v=9';

wireErrorToast();

// 0. Kaboom init — must come before any rgb()/vec2() use.
kaboom({
  width:  window.innerWidth,
  height: window.innerHeight,
  canvas: document.getElementById('game'),
  background: [251, 225, 236],
  crisp: false,
  stretch: false,
  letterbox: false,
  global: true,
});

setGravity(0);
const C = createPalette();

window.addEventListener('resize', () => {
  document.getElementById('game').width  = window.innerWidth;
  document.getElementById('game').height = window.innerHeight;
});

// 1. World — tiles, decorations, signs, stones, clouds.
buildTiles(C, MAP, TILE);
buildSigns(C, MAP, TILE, QUEST_LABELS);
buildStones(C, MAP, TILE, QUESTS);

const mapWidth  = MAP[0].length * TILE;
const mapHeight = MAP.length    * TILE;
state.mapWidth  = mapWidth;
state.mapHeight = mapHeight;

spawnClouds(C, mapWidth, mapHeight);

// 2. Player — spawn at @ marker.
let spawn = vec2(mapWidth / 2, mapHeight / 2);
for (let y = 0; y < MAP.length; y++) {
  for (let x = 0; x < MAP[y].length; x++) {
    if (MAP[y][x] === '@') spawn = vec2(x * TILE + TILE / 2, y * TILE + TILE / 2);
  }
}
state.spawn = spawn;
const player = createPlayer(C, spawn);

// 3. Camera follow.
camPos(player.pos);
onUpdate(() => {
  const target = player.pos;
  const cam = camPos();
  camPos(cam.lerp(target, 0.12));
});

// 4. Movement loop — paused while dialog, modal, or status panel is open.
function isInteractionOpen() {
  return state.dialogOpen || state.modalOpen || state.statusOpen || state.endingOpen;
}

function movePlayer(dx, dy) {
  if (isInteractionOpen()) return;
  if (dx !== 0) player.facing.x = dx;
  if (dy !== 0) player.facing.y = dy;
  // Update viewDir — vertical input takes priority for back/front pose
  if (dy !== 0)      player.viewDir = dy < 0 ? 'back' : 'front';
  else if (dx !== 0) player.viewDir = dx < 0 ? 'left' : 'right';
  const speed = player.speed;
  const len = Math.hypot(dx, dy) || 1;
  player.move(dx / len * speed, dy / len * speed);
  player.moving = true;
}

onUpdate("player", () => {
  if (!state.started || isInteractionOpen()) {
    player.moving = false;
    return;
  }
  let [dx, dy] = exploration.direction();
  if (isKeyDown("left"))  dx -= 1;
  if (isKeyDown("right")) dx += 1;
  if (isKeyDown("up"))    dy -= 1;
  if (isKeyDown("down"))  dy += 1;
  if (dx === 0 && dy === 0) {
    player.moving = false;
  } else {
    movePlayer(dx, dy);
  }
  player.pos.x = Math.max(TILE * 0.5, Math.min(mapWidth  - TILE * 0.5, player.pos.x));
  player.pos.y = Math.max(TILE * 0.5, Math.min(mapHeight - TILE * 0.5, player.pos.y));
});

// 5. Quest detection — track nearest sign OR stone, prefer the closer one.
const promptEl     = document.getElementById('prompt');
const promptTextEl = document.getElementById('promptText');
const counterEl    = document.getElementById('questCounter');
const DETECT_R     = 56;

onUpdate(() => {
  if (!state.started || isInteractionOpen()) { promptEl.classList.remove('show'); return; }

  let nearestSign = null,  nearestSignDist = DETECT_R;
  let nearestStone = null, nearestStoneDist = DETECT_R;

  for (const q of get('quest')) {
    q.hovered = false;
    const d = player.pos.dist(q.pos);
    if (d < nearestSignDist) { nearestSign = q; nearestSignDist = d; }
  }
  for (const s of get('projectStone')) {
    s.hovered = false;
    const d = player.pos.dist(s.pos);
    if (d < nearestStoneDist) { nearestStone = s; nearestStoneDist = d; }
  }

  // Pick the nearer one when both are in range.
  let activeType = null, activeEntity = null;
  if (nearestSign && nearestStone) {
    if (nearestSignDist <= nearestStoneDist) { activeType = 'sign';  activeEntity = nearestSign; }
    else                                     { activeType = 'stone'; activeEntity = nearestStone; }
  } else if (nearestSign)  { activeType = 'sign';  activeEntity = nearestSign;  }
  else if (nearestStone)   { activeType = 'stone'; activeEntity = nearestStone; }

  state.activeQuest = activeType === 'sign'  ? activeEntity : null;
  state.activeStone = activeType === 'stone' ? activeEntity : null;

  if (activeEntity) {
    activeEntity.hovered = true;
    player.excited = activeType === 'sign' && !activeEntity.cleared;
    promptEl.classList.add('show');
    if (activeType === 'sign') {
      promptTextEl.textContent = activeEntity.cleared
        ? '다시 보기'
        : '★ ' + QUEST_LABELS[activeEntity.questId - 1] + ' 받기';
    } else {
      promptTextEl.textContent = '▶ ' + QUEST_LABELS[activeEntity.questId - 1] + ' 프로젝트 보기';
    }
  } else {
    player.excited = false;
    promptEl.classList.remove('show');
  }
});

// 6. Title / replay overlays — wire start button + replay.
const overlays = wireOverlays(player);

// 6b. Status panel — I key opens RPG character sheet (skills/edu/certs/awards).


// 7. Modal + Dialog setup.


let pendingEnding = false;
const dialog = createDialogSystem(QUESTS, {
  onCleared: (questId) => {
    state.cleared.add(questId);
    let saved = false;
    try { saved = writeProgress(localStorage, state.cleared); } catch { /* Storage unavailable. */ }
    const toast = document.getElementById('questToast');
    toast.textContent = `★ ${QUEST_LABELS[questId - 1]} 별 획득! ${state.cleared.size}/6` + (saved ? ' · 저장됨' : ' · 이번 방문만 유지');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2600);
    counterEl.textContent = state.cleared.size;
    player.startCelebration();
    if (state.cleared.size === 6) {
      pendingEnding = true;
    }
  },
});

// Helper: get QUESTS data by sign/stone entity (uses .questId).
function questDataFor(entity) {
  if (!entity) return null;
  return QUESTS.find(q => q.id === entity.questId) || null;
}

// Keyboard and touch share the same interaction path.
function interact() {
  if (!state.started || state.modalOpen || state.statusOpen || state.endingOpen) return;
  if (state.dialogOpen) dialog.nextPage();
  else if (state.activeStone) { const q = questDataFor(state.activeStone); if (q) modal.open(q); }
  else if (state.activeQuest) dialog.open(state.activeQuest);
}
function showDialogProjects() {
  if (!state.started || state.modalOpen || state.statusOpen || state.endingOpen) return;
  if (state.dialogOpen && state.activeQuest && dialog.hasVisibleProjects()) {
    const sign = state.activeQuest;
    dialog.forceClose(true);
    const q = questDataFor(sign); if (q) modal.open(q);
  }
}
const exploration = createExploration(player, interact);
onUpdate(() => {
  exploration.update();
  if (pendingEnding && !isInteractionOpen()) { pendingEnding = false; overlays.showEnding(); }
});
document.getElementById('dialogNext').addEventListener('click', interact);
document.getElementById('dlgDetailHint').addEventListener('click', showDialogProjects);
window.addEventListener('keydown', e => {
  if (e.target.closest('button, a, input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!state.started || state.modalOpen || state.statusOpen || state.endingOpen) return;
  if (['Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) interact(); }
  if (e.code === 'KeyE' && !e.repeat) showDialogProjects();
  if (e.code === 'Escape' && state.dialogOpen) dialog.forceClose(false);
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
});
