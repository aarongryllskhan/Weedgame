const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(12000);
 const errors=[];
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 await p.context().setOffline(true);
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 const tap=sel=>p.locator(sel).first().tap();
 const shot=name=>p.screenshot({path:__dirname+'/screenshots/reward-'+name+'.jpg',quality:96});
 const totals=()=>p.evaluate(()=>[state.co.xp,playerLevel(),state.league.tickets,state.picked]);
 await p.goto(pathToFileURL(__dirname+'/Kush County.html').href);await ready();await tap('#skip');
 await p.evaluate(()=>{
 state.co.xp=0;state.league.tickets=2;state.still=false;state.nextVisit=1e6;
 slots()[selected]=slot(0,1);state.roxy.muted=true;checkGoals(true);update()
 });
 const open=async()=>{await tap('#action');await p.waitForTimeout(630)};
 const snip=async(one=false)=>{
 for(let i=0;i<14;i++){
 const pts=await p.evaluate(()=>Yard.targets());
 for(const [x,y,cut] of pts)if(!cut){
 await p.touchscreen.tap(x,y);
 const next=await p.evaluate(()=>Yard.targets());
 if(!next.length||next.every(q=>q[2])||one&&next.some(q=>q[2]))return
 }
 await tap('#spinRight');await p.waitForTimeout(420)
 }
 throw Error('No visible buds')
 };
 await open();await snip(true);await shot('cut');
 await tap('#leave');
 assert.deepEqual(await totals(),[0,1,2,0]);
 assert.equal(await p.locator('.cutStar').count(),0);
 await open();await snip();
 await p.waitForSelector('#xpPacket',{state:'visible'});
 assert.deepEqual(await totals(),[8,1,2,1]);
 assert.equal(await p.evaluate(()=>$('xp').style.width),'0%');
 await p.waitForTimeout(220);await shot('flight');
 await p.waitForSelector('#xpLanded',{state:'visible'});await p.waitForTimeout(320);await shot('bar');
 await p.waitForFunction(()=>!Rewards.busy);
 assert.equal(await p.evaluate(()=>Math.round(parseFloat($('xp').style.width))),44);
 await p.evaluate(()=>{Yard.skipFlight();state.co.xp=16;slots()[selected]=slot(0,1);update()});
 await open();await snip();
 await p.waitForSelector('#xpPacket',{state:'visible'});
 assert.deepEqual(await totals(),[24,2,3,2]);
 await p.waitForSelector('#xpLanded',{state:'visible'});
 assert.equal(await p.evaluate(()=>$('level').textContent),'LV. 1');
 await p.waitForSelector('#levelUp',{state:'visible'});await p.waitForTimeout(420);
 await shot('level');
 assert.equal(await p.locator('#levelTickets').innerText(),'+1 boost ticket');
 assert.equal(await p.evaluate(()=>Math.round(parseFloat($('xp').style.width))),11);
 assert.equal(await p.evaluate(()=>$('level').textContent),'LV. 2');
 await p.reload();await ready();assert.deepEqual(await totals(),[24,2,3,2]);
 assert.equal(await p.locator('#levelUp').isVisible(),false);
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.setViewportSize({width:320,height:568});
 await p.evaluate(()=>{
 state.still=true;state.sound=false;openPanel('shop');
 gainXP(xpForLevel(5)-state.co.xp);save();update()
 });
 await p.waitForTimeout(260);assert.equal(await p.locator('#levelUp').isVisible(),false);
 await tap('#close');await p.waitForSelector('#levelUp',{state:'visible'});await shot('still');
 assert.deepEqual(await totals(),[288,5,6,2]);
 assert.equal(await p.locator('#levelTickets').innerText(),'+3 boost tickets');
 assert.equal(await p.locator('.xpSpark').count(),0);
 await p.setViewportSize({width:568,height:320});await shot('landscape');
 await p.reload();await ready();assert.deepEqual(await totals(),[288,5,6,2]);
 await p.evaluate(()=>{slots()[selected]=slot(0,1);Yard.skipFlight();update()});
 await open();await snip();await p.waitForSelector('#xpLanded',{state:'visible'});
 assert.equal(await p.locator('#xpPacket').isVisible(),false);
 assert.deepEqual(await totals(),[296,5,6,3]);
 // Verify an actual offline crew harvest is paid once, including after dismissing the report.
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>{
 state.co.xp=xpForLevel(6)-4;state.items.crew=true;state.crew=true;
 slots()[selected]=slot(0,1);
 state.stamp=Date.now()-70000;away()
 });
 await p.waitForSelector('#overlay:not([hidden])');
 assert.match(await p.locator('#content').innerText(),/Reached level 6/);
 assert.deepEqual(await totals(),[454,6,7,4]);
 await tap('#close');await p.waitForSelector('#levelUp',{state:'visible'});
 assert.equal(await p.locator('#levelTickets').innerText(),'+1 boost ticket');
 await p.reload();await ready();
 assert.deepEqual(await totals(),[454,6,7,4]);
 assert.equal(await p.locator('#levelUp').isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('Cancelled trim, star flight, bar fill, level rollover, tickets, reload, deferred multi-level celebration reduced motion and offline payout passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
