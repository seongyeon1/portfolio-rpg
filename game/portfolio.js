import { PROJECTS } from './data/projects.js?v=10';
import { createProjectModal } from './ui/projectModal.js?v=10';
import { createStatusPanel } from './ui/statusPanel.js?v=10';
import { state } from './state.js?v=10';
import { readProgress } from './progress.js?v=10';

// This entry does not depend on WebGL or Kaboom: work remains readable if the game fails.
export const modal = createProjectModal();
createStatusPanel();
try { state.cleared = readProgress(window.localStorage); } catch { /* Storage may be disabled. */ }
const hint = document.getElementById('saveHint');
hint.textContent = state.cleared.size ? `이 브라우저에 별 ${state.cleared.size}/6개가 저장되어 있어요` : '별 6개를 모으며 커리어를 탐험해보세요';
const selected = ['P-001', 'P-002', 'P-007'];
for (const id of selected) {
  const p = PROJECTS[id];
  const button = document.createElement('button');
  button.className = 'featured-card';
  const label = document.createElement('small'); label.textContent = p.stack.slice(0, 2).join(' · ');
  const title = document.createElement('strong'); title.textContent = p.title;
  const kpi = document.createElement('span'); kpi.textContent = p.kpis[0] ? `${p.kpis[0].label} ${p.kpis[0].value} →` : '프로젝트 살펴보기 →';
  button.append(label, title, kpi);
  button.addEventListener('click', () => modal.open({key: 'SELECTED WORK', projectIds: [id]}));
  document.getElementById('featuredProjects').append(button);
}
function browse() {
  if (state.dialogOpen || state.statusOpen) return;
  modal.open({key: 'ALL WORK', projectIds: Object.keys(PROJECTS)});
}
document.getElementById('browseBtn').addEventListener('click', browse);
document.getElementById('worldProjects').addEventListener('click', browse);
