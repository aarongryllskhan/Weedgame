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
 const shot=name=>p.screenshot({path:__dirname+'/screenshots/loyalty-'+name+'.jpg',quality:96});
 const cmd=k=>tap('[data-cmd="'+k+'"]');
 const reload=async()=>{await p.reload();await ready()};
 const gifts=()=>p.evaluate(()=>[CustomerRep.count(),state.cards.packs,state.league.tickets]);
 const fits=()=>p.evaluate(()=>[...document.querySelectorAll('#content,.loyalRow,.loyalPrize,.repMeter,.offerButtons button')].every(el=>el.scrollWidth<=el.clientWidth+1));
 const settled=()=>p.waitForSelector('#cashFX',{state:'hidden'});
 await p.goto(pathToFileURL(__dirname+'/Kush County.html').href);await ready();await tap('#skip');
 await p.evaluate(()=>{
 state.cash=150000;state.co.xp=xpForLevel(6);state.goal=goals.length;state.still=false;state.roxy.muted=true;state.nextVisit=1e6;
 state.customerRep={d1:90,s0:90};state.queue=[1];state.stock[1]=20;state.stock[0]=9;
 state.cards.packs=0;state.league.tickets=2;
 window.fx=[];const sound=Feedback.sound;Feedback.sound=(s,n)=>{fx.push(s);sound(s,n)};update()
 });
 await tap('[data-guest="0"]');await cmd('multi-1');
 assert.deepEqual(await gifts(),[1,1,3]);
 await p.waitForFunction(()=>fx.includes('loyal'));await settled();await shot('unlocked');
 assert.ok(await fits());assert.match(await p.locator('.loyalPrize').innerText(),/Double orders/);
 assert.equal(await p.evaluate(()=>fx.filter(x=>x==='loyal').length),1);
 await reload();assert.deepEqual(await gifts(),[1,1,3]);
 await p.evaluate(()=>{state.queue=[1];update()});await tap('[data-guest="0"]');await p.waitForTimeout(260);await shot('repeat');
 assert.match(await p.locator('[data-cmd="multi-1"]').innerText(),/Sell 4 for/);
 assert.deepEqual(await p.evaluate(()=>[CustomerRep.order(1),CustomerRep.bonus('d1'),CustomerRep.order(0),offer(1,1,5),offer(1,0,10)]),[4,15,1,null,null]);
 const [old,amount]=await p.evaluate(()=>[state.cash,offer(1,1).amount]);
 await cmd('multi-1');await tap('#close');
 assert.deepEqual(await p.evaluate(()=>[state.stock[1],state.sold,state.cash]),[14,6,old+amount]);
 assert.deepEqual(await gifts(),[1,1,3]);
 // Lose respect, return to 100 and keep loyalty without a second reward.
 await p.evaluate(()=>{state.queue=[1];update()});await tap('[data-guest="0"]');await cmd('alternatives');await p.waitForSelector('.offerRow');
 await p.evaluate(()=>{const random=Math.random;try{Math.random=()=>.999;command('deal-0')}finally{Math.random=random}});
 assert.ok(await p.evaluate(()=>CustomerRep.score('d1')<100&&CustomerRep.order(1)===4&&CustomerRep.bonus('d1')===13));
 await tap('#close');await p.evaluate(()=>{state.queue=[1];update()});await tap('[data-guest="0"]');await cmd('deal-1');
 assert.equal(await p.evaluate(()=>CustomerRep.score('d1')),100);
 assert.equal(await p.locator('.loyalPrize').count(),0);
 assert.deepEqual(await gifts(),[1,1,3]);await tap('#close');
 await p.evaluate(()=>{
 command('dual');putRetail(state.legal.branches[0].stock,finch,12,1);Floor.show(1);command('flstock-'+finch)
 });
 await tap('#door');await p.evaluate(()=>advance(8));await tap('#serve0');await tap('#scanItem');
 assert.deepEqual(await gifts(),[2,2,4]);
 await settled();await shot('shop');
 assert.match(await p.locator('#shopReaction .loyalPrize').innerText(),/extra shelf item/);
 await p.evaluate(()=>{
 const f=state.floorData[1];advance(5);command('flbuy-0');command('flbuy-0');
 command('flfill-'+finch);f.next=state.seconds;f.seq=10;advance(8)
 });
 // Rae on her next visit is entitled to 3 shelf items instead of the ordinary 2.
 const repeat=await p.evaluate(()=>{
 const f=state.floorData[1],g=f.guests.find(g=>g.phase==='ready');
 return [g.who,Floor.basket(g).length,g.loyalTip,Math.round(3*Math.round(unitRetail(0,finch,1))*.15),f.stock.length]
 });
 assert.deepEqual(repeat,[0,3,repeat[3],repeat[3],1]);await p.waitForSelector('#shopReaction',{state:'hidden'});await shot('basket');
 await tap('#serve0');await tap('#scanItem');await tap('#scanItem');await tap('#scanItem');
 assert.deepEqual(await gifts(),[2,2,4]);
 await tap('#floorBack');await tap('#menuButton');await tap('#reports');await cmd('go-loyalty');await p.waitForTimeout(250);await shot('list');
 assert.equal(await p.locator('.loyalRow .loyalBadge').count(),1);
 await p.setViewportSize({width:320,height:620});assert.ok(await fits());
 await cmd('tab-1');await p.waitForFunction(()=>document.querySelector('.loyalRow strong')?.textContent==='Rae');assert.ok(await fits());
 await shot('list-small');await tap('#close');
 // Partial loyal orders still require packed stock, a single-pouch sale stays available.
 assert.deepEqual(await p.evaluate(()=>[CustomerRep.batch(1,3),CustomerRep.batch(1,1),CustomerRep.batch(1,9),CustomerRep.batch(9,2)]),[3,1,4,1]);
 // Mimic a save from before loyalty. Both customer groups should convert exactly once.
 await p.evaluate(()=>{delete state.loyalCustomers;state.customerRep={d2:100,s1:100,d3:99};state.cards.packs=0;state.league.tickets=0;save()});
 await reload();assert.deepEqual(await gifts(),[2,2,2]);await reload();assert.deepEqual(await gifts(),[2,2,2]);
 // A crew sale while away unlocks Juno, and the next shift handles four pouches.
 await p.evaluate(()=>{
 state.floorData[1].open=false;state.items.shop=true;state.shop=true;state.queue=[3];
 state.stock.fill(0);state.stock[2]=2;state.stamp=Date.now()-70000;away()
 });
 await p.waitForFunction(()=>modal==='recap');
 assert.match(await p.locator('#content').innerText(),/New loyal customers • Juno/);
 assert.deepEqual(await gifts(),[3,3,3]);await tap('#close');
 assert.deepEqual(await p.evaluate(()=>{
 state.queue=[3];state.stock[2]=4;advance(26);return [state.stock[2],CustomerRep.order(3)]
 }),[0,4]);
 assert.deepEqual(await gifts(),[3,3,3]);
 assert.deepEqual(errors,[]);console.log('Loyal customer rewards, order size, repeat tips, caps, branch checkout, tracker, migration and reload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
