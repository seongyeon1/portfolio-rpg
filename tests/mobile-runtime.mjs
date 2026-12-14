import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.TEST_URL||'http://127.0.0.1:8766';
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]) {
 const b=await engine.launch({headless:true,...(name==='chromium'&&process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
 try {
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
 const p=await ctx.newPage(), errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);await p.waitForFunction(()=>!document.querySelector('#startBtn').disabled);
 await p.locator('#startBtn').tap();await p.waitForSelector('#touchControls:not([hidden])');
 const x=()=>p.evaluate(()=>get('player')[0].pos.x);
 const before=await x();
 // Chromium uses native touch injection; WebKit dispatches pointer events (not physical iPhone coverage).
 const cdp=name==='chromium'?await ctx.newCDPSession(p):null;
 async function touch(type,x,y) {
   if(cdp) await cdp.send('Input.dispatchTouchEvent',{type:{down:'touchStart',move:'touchMove',up:'touchEnd',cancel:'touchCancel'}[type],touchPoints:['up','cancel'].includes(type)?[]:[{x,y}]});
   else await p.locator('#game').dispatchEvent({down:'pointerdown',move:'pointermove',up:'pointerup',cancel:'pointercancel'}[type],{pointerId:15,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true});
 }
 await touch('down',180,420);await touch('move',240,420);await p.waitForTimeout(350);await touch('up',240,420);
 assert.ok(await x()>before+20,`${name} drag movement`);
 const stopped=await x();await p.waitForTimeout(150);assert.equal(await x(),stopped);
 assert.equal(await p.locator('#dragJoystick').isVisible(),false);
 await touch('down',180,420);await touch('move',240,420);await touch('cancel',240,420);
 const cancelled=await x();await p.waitForTimeout(100);assert.equal(await x(),cancelled);
 for(const viewport of [{width:844,height:390},{width:390,height:700},{width:390,height:844}]) {
   await p.setViewportSize(viewport);
   await p.waitForFunction(()=>Math.abs(width()-document.querySelector('#game').clientWidth)<2&&Math.abs(height()-document.querySelector('#game').clientHeight)<2);
   const result=await p.evaluate(()=>({w:width(),h:height(),cw:document.querySelector('#game').clientWidth,ch:document.querySelector('#game').clientHeight,render:document.querySelector('#game').width,dpr:devicePixelRatio}));
   assert.equal(result.w,viewport.width);assert.equal(result.h,viewport.height);
   assert.equal(result.render,result.cw*result.dpr);
 }
 await p.screenshot({path:`/tmp/portfolio-${name}-mobilefix-v3.png`});
 await p.locator('#worldProjects').tap();await p.waitForSelector('#projectModal.show');
 const paused=await x();await touch('down',180,420);await touch('move',240,420);await p.waitForTimeout(100);await touch('up',240,420);assert.equal(await x(),paused);
 await p.locator('#modalClose').tap();await p.waitForSelector('#touchControls:not([hidden])');
 const box=await p.locator('[data-dir="right"]').boundingBox(), old=await x();
 if(cdp) {
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+24,y:box.y+24}]});await p.waitForTimeout(200);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 } else {await p.mouse.move(box.x+24,box.y+24);await p.mouse.down();await p.waitForTimeout(200);await p.mouse.up();}
 assert.ok(await x()>old+10);assert.deepEqual(errors,[]);
 console.log(`PASS ${name}: drag, release, cancel, 3 viewport transitions at DPR3, modal freeze/resume, direction button; no errors`);
 } finally {await b.close();}
}
