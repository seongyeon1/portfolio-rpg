import assert from 'node:assert/strict';
import { MAP, TILE } from '../game/data/map.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:8765');
 await page.waitForFunction(()=>!document.querySelector('#startBtn').disabled);
 await page.click('#startBtn');
 assert.equal(await page.evaluate(()=>get('landmark').length),6);
 assert.equal(await page.evaluate(()=>get('fountain').length),1);
 assert.ok(await page.evaluate(()=>get('deco').length)>100);
 // Route planning uses tiles, but all movement is real browser keyboard input.
 for(let id=1;id<=6;id++) {
   const actual=await page.evaluate(()=>({x:get('player')[0].pos.x,y:get('player')[0].pos.y}));
   const start=[Math.floor(actual.x/TILE),Math.floor(actual.y/TILE)];
   let target;MAP.forEach((row,y)=>[...row].forEach((c,x)=>{if(c===String(id))target=[x,y];}));
   const queue=[start], parents=new Map([[start.join(','),null]]);
   for(let i=0;i<queue.length;i++) {
     const [x,y]=queue[i];if(x===target[0]&&y===target[1])break;
     for(const point of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
       const [nx,ny]=point,key=point.join(',');
       if(!MAP[ny]?.[nx] || '#~HF'.includes(MAP[ny][nx]) || parents.has(key))continue;
       parents.set(key,[x,y]);queue.push(point);
     }
   }
   const route=[];let cursor=target;
   while(cursor){route.unshift(cursor);cursor=parents.get(cursor.join(','));}
   for(let i=1;i<route.length;i++) {
     const [x,y]=route[i], [px,py]=route[i-1];
     const axis=x!==px?'x':'y', positive=x!==px?x>px:y>py;
     const goal=(axis==='x'?x:y)*TILE+TILE/2;
     const key=axis==='x'?(positive?'ArrowRight':'ArrowLeft'):(positive?'ArrowDown':'ArrowUp');
     await page.keyboard.down(key);
     try {
       await page.waitForFunction(({axis,goal,positive})=>positive?get('player')[0].pos[axis]>=goal-1:get('player')[0].pos[axis]<=goal+1,{axis,goal,positive},{timeout:1500,polling:'raf'});
     } catch(error) { console.log({id,from:route[i-1],to:route[i],key,goal,actual:await page.evaluate(()=>({x:get('player')[0].pos.x,y:get('player')[0].pos.y}))});throw error; } finally {await page.keyboard.up(key);}
   }
   await page.waitForTimeout(120);await page.keyboard.press('Space');
   await page.waitForSelector('#dialog.show');
   const active=await page.evaluate(async()=>{const {state}=await import('/game/state.js?v=9');return state.activeQuest?.questId;});
   assert.equal(active,id);await page.keyboard.press('Escape');
   console.log(`PASS: walked from previous location to quest ${id} (${route.length-1} tiles), dialog reachable`);
 }
 // A blocked terrain tile must actually stop movement, not only look blocked.
 await page.evaluate(()=>{get('player')[0].pos=vec2(12*56+28,9*56+28);document.querySelector('#game').focus();});
 await page.keyboard.down('ArrowUp');await page.waitForTimeout(500);await page.keyboard.up('ArrowUp');
 assert.ok(await page.evaluate(()=>get('player')[0].pos.y)>=9*TILE+10);
 assert.deepEqual(errors,[]);
 await page.screenshot({path:'/tmp/portfolio-map-route-v2.png'});
 console.log('PASS: river collision, six landmark renders, decoration render counts and no page errors');
} finally {await browser.close();}
