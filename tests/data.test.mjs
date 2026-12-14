import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readProgress, writeProgress, SAVE_KEY } from '../game/progress.js';
import { PROJECTS } from '../game/data/projects.js';
import { QUESTS } from '../game/data/quests.js';

test('save restores only unique valid quest IDs and tolerates corrupt or denied storage', () => {
  assert.deepEqual([...readProgress({getItem:()=> '[1,1,6,0,7,"2",null]'})], [1,6]);
  for (const getItem of [()=>'{bad',()=>null,()=>'{"ids":[1]}',()=>{throw Error();}]) {
    assert.equal(readProgress({getItem}).size, 0);
  }
  assert.equal(writeProgress({setItem:()=>{throw Error();}}, new Set([1])),false);
  let saved;
  assert.equal(writeProgress({setItem:(key,value)=>{assert.equal(key,SAVE_KEY);saved=value;}},new Set([1,6])),true);
  assert.deepEqual([...readProgress({getItem:()=>saved})],[1,6]);
});
test('every quest links to existing public projects', () => {
  assert.equal(QUESTS.length,6);
  for (const q of QUESTS) for (const id of q.projectIds) assert.ok(PROJECTS[id],id);
});
test('protected projects ship neither diagrams nor screenshots or a runtime unmasking switch', () => {
  for (const id of ['P-001','P-002','P-003','P-004','P-005','P-006','P-008','P-009','P-014']) {
    assert.ok(!PROJECTS[id].mermaid);
    assert.equal(PROJECTS[id].images.length,0);
  }
  assert.equal(fs.existsSync(new URL('../game/data/redaction.js',import.meta.url)),false);
  for (const file of ['projects','quests','profile']) {
    const source=fs.readFileSync(new URL(`../game/data/${file}.js`,import.meta.url),'utf8');
    assert.ok(!/_RAW|redactObject|PUBLIC_MODE/.test(source));
  }
});

test('village is rectangular, enclosed and every sign/book is reachable from spawn', async () => {
  const { MAP } = await import('../game/data/map.js');
  const width=MAP[0].length;
  assert.ok(MAP.every(row=>row.length===width));
  assert.ok(MAP[0].split('').every(c=>c==='#') && MAP.at(-1).split('').every(c=>c==='#'));
  assert.ok(MAP.every(row=>row[0]==='#' && row.at(-1)==='#'));
  const points=[];
  MAP.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='@') points.push([x,y]);}));
  assert.equal(points.length,1);
  const seen=new Set(points.map(p=>p.join(',')));
  for(let i=0;i<points.length;i++) {
    const [x,y]=points[i];
    for(const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
      const key=`${nx},${ny}`;
      if(!MAP[ny]?.[nx] || '#~HF'.includes(MAP[ny][nx]) || seen.has(key)) continue;
      seen.add(key);points.push([nx,ny]);
    }
  }
  for(const quest of QUESTS) {
    const matches=[];
    MAP.forEach((row,y)=>[...row].forEach((c,x)=>{if(c===String(quest.id))matches.push([x,y]);}));
    assert.equal(matches.length,1);
    const [x,y]=matches[0];assert.ok(seen.has(`${x},${y}`));
    if(quest.projectIds.length) assert.ok(seen.has(`${x+1},${y}`));
  }
});
