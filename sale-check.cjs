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
 const shot=name=>p.screenshot({path:__dirname+'/screenshots/sale-'+name+'.jpg',quality:96});
 const meter=async(from,to,animate=true)=>{
 if(animate)await p.waitForFunction(([from,to])=>{
 const bar=document.querySelector('.reaction .respectTrack i'),n=parseFloat(bar.style.width);
 return n>Math.min(from,to)&&n<Math.max(from,to)
 },[from,to]);
 await p.waitForFunction(to=>document.querySelector('.respectValue')?.textContent===String(to)&&
 parseFloat(document.querySelector('.respectTrack i').style.width)===to,to);
 assert.equal(await p.locator('.respectTrack b').evaluate(el=>parseFloat(el.style.left)),from)
 };
 await p.goto(pathToFileURL(__dirname+'/Kush County.html').href);await ready();await tap('#skip');
 const cmd=k=>tap('[data-cmd="'+k+'"]');
 const roll=(k,draw)=>p.evaluate(([k,draw])=>{
 const old=Math.random;
 try{Math.random=()=>draw;document.querySelector('[data-cmd="'+k+'"]').click()}finally{Math.random=old}
 },[k,draw]);
 const settled=()=>p.waitForSelector('#cashFX',{state:'hidden'});
 const view=(width,height)=>p.setViewportSize({width,height});
 const fits=()=>p.evaluate(()=>[...document.querySelectorAll('#content,.offerRow,.price,.offerHead,.offerRep')].every(el=>el.scrollWidth<=el.clientWidth+1));
 await p.evaluate(()=>{
 state.cash=121450;state.co.xp=xpForLevel(6);state.goal=goals.length;state.still=false;state.roxy.muted=true;state.nextVisit=1e6;
 state.queue=[1,0,3];for(let i=0;i<4;i++)state.stock[i]=5;
 window.fx=[];const play=Feedback.sound;Feedback.sound=(s,n)=>{fx.push(s);play(s,n)};update()
 });
 await tap('[data-guest="0"]');await cmd('alternatives');await p.waitForSelector('.offerRow');
 await view(320,640);assert.ok(await fits());await shot('small');
 await view(390,844);
 const choices=await p.evaluate(()=>[0,2,3].map(id=>CustomerRep.suggestion('d1',1,id)));
 assert.ok(new Set(choices.map(x=>x.chance)).size>1);
 assert.equal(await p.locator('.offerRow').count(),3);
 await p.waitForTimeout(170);await shot('options');
 const before=()=>p.evaluate(()=>[state.cash,state.sold,state.co.xp,stock(),state.visits[1]]);
 const start=await before();
 await roll('multi-0',.999);
 assert.deepEqual(await before(),start);
 assert.deepEqual(await p.evaluate(()=>[state.queue,CustomerRep.score('d1'),$('cashFX').hidden]),[[0,3],50-choices[0].loss,true]);
 await meter(50,50-choices[0].loss);
 await shot('declined');
 assert.match(await p.locator('.reaction.disliked').innerText(),/Declined/);
 assert.ok(await p.evaluate(()=>fx.includes('rejectOffer')&&fx.includes('respectDown')&&!fx.includes('deposit')));
 await cmd('another');await cmd('alternatives');await p.waitForSelector('.offerRow');
 const [q,amount]=await p.evaluate(()=>[CustomerRep.suggestion('d0',0,1),offer(0,1,1).amount]);
 await roll('deal-1',0);
 assert.deepEqual(await p.evaluate(()=>[CustomerRep.score('d0'),state.stock[1],state.cash]),[50+q.win,4,start[0]+amount]);
 await p.waitForSelector('#cashBalance');
 await Promise.all([meter(50,50+q.win),p.waitForTimeout(340).then(()=>shot('flight')),
 p.waitForFunction(n=>Rewards.balance>n&&Rewards.balance<state.cash,start[0])]);
 assert.match(await p.locator('.reaction.liked').innerText(),/Accepted!/);
 assert.ok(await p.evaluate(()=>fx.includes('acceptOffer')));
 await p.waitForFunction(()=>document.querySelector('#cashBalance.banked'));await shot('banked');await settled();
 assert.ok(await p.evaluate(()=>Rewards.balance===state.cash&&fx.includes('notes')&&fx.includes('coin')&&fx.filter(x=>x==='deposit').length===1));
 await cmd('another');await p.emulateMedia({reducedMotion:'reduce'});
 await cmd('multi-2');await p.waitForSelector('#cashBalance');
 await meter(50,60,false);assert.equal(await p.locator('.reaction.reacting').count(),0);
 assert.deepEqual(await p.evaluate(()=>[CustomerRep.score('d3'),state.stock[2],document.querySelectorAll('.bill').length,$('cashCount').innerText===fmt(state.cash)]),[60,3,0,true]);
 await tap('#close');await settled();
 // Both ends of the scale use the clamped delta. No oscillators should be created when muted.
 await view(320,568);
 await p.evaluate(()=>{
 state.queue=[1,0];state.customerRep.d1=1;state.customerRep.d0=99;state.sound=false;
 window.oscillators=0;
 const create=AudioContext.prototype.createOscillator;
 AudioContext.prototype.createOscillator=function(){oscillators++;return create.call(this)};
 update()
 });
 await tap('[data-guest="0"]');await cmd('alternatives');await p.waitForSelector('.offerRow');
 await roll('deal-0',.999);await meter(1,0,false);
 assert.equal(await p.locator('.respectChange').textContent(),'−1');
 assert.ok(await fits());
 await cmd('another');await cmd('alternatives');await p.waitForSelector('.offerRow');
 await roll('deal-1',0);await meter(99,100,false);await settled();
 assert.equal(await p.locator('.respectChange').textContent(),'+1');
 assert.equal(await p.evaluate(()=>window.oscillators),0);assert.ok(await fits());
 await tap('#close');await view(390,844);await p.emulateMedia({reducedMotion:'no-preference'});
 await p.evaluate(()=>state.sound=true);
 await p.evaluate(()=>{
 command('dual');const inv=state.legal.branches[0].stock;
 for(let i=0;i<4;i++)putRetail(inv,i,3,1);
 putRetail(inv,finch,2,1);Floor.show(1);command('flstock-'+finch)
 });
 const store=()=>p.evaluate(()=>{const f=state.floorData[1];return [state.cash,f.sales,Floor.inStore(1)+sumStock(state.legal.branches[0].stock),CustomerRep.score('s0')]});
 await p.waitForTimeout(1100);await tap('#door');await p.evaluate(()=>advance(8));await p.waitForSelector('#suggest');
 await shot('till');await tap('#suggest');await p.waitForTimeout(300);await shot('store');
 assert.ok(await fits());
 const [id,win,expected]=await p.evaluate(()=>{
 const g=state.floorData[1].guests.find(g=>g.phase==='ready');
 const b=document.querySelector('.offerRow button'),id=+b.dataset.cmd.split('-')[1];
 return [id,CustomerRep.suggestion('s0',g.want,id).win,Number(b.innerText.replace(/\D/g,''))]
 });
 const first=await store();await roll('floffer-'+id,0);
 assert.deepEqual(await store(),first);
 assert.deepEqual(await p.evaluate(()=>{const g=state.floorData[1].guests.find(g=>g.phase==='pay');return [g.pack.id,g.price,g.offerRep]}),[id,expected,win]);
 assert.match(await p.locator('#shopReaction').innerText(),/Accepted![\s\S]*Scan for/);
 assert.equal(await p.locator('#shopReaction .respectTrack').count(),0);
 await p.waitForTimeout(290);await shot('shop-accepted');
 await p.reload();await ready();await tap('#visitShop');await tap('#scanItem');await p.waitForSelector('#cashBalance');
 await Promise.all([meter(50,50+win),p.waitForTimeout(340).then(()=>shot('till-flight'))]);
 await settled();
 assert.deepEqual(await store(),[first[0]+expected,1,first[2]-1,50+win]);
 await p.evaluate(()=>{
 const f=state.floorData[1];Workshop.put(f,8000,1,25);
 command('flstock-0');advance(10)
 });
 assert.deepEqual(await p.evaluate(()=>Floor.basket(state.floorData[1].guests.find(g=>g.phase==='ready')).map(p=>p.id)),[0,8000]);
 await tap('#suggest');
 const [next,key,loss]=await p.evaluate(()=>{
 const g=state.floorData[1].guests.find(g=>g.phase==='ready'),key='s'+g.who;
 const id=+document.querySelector('.offerRow button').dataset.cmd.split('-')[1];
 return [id,key,CustomerRep.suggestion(key,g.want,id).loss]
 });
 const last=await store();await roll('floffer-'+next,.999);
 assert.deepEqual(await store(),last);
 assert.deepEqual(await p.evaluate(key=>[CustomerRep.score(key),$('cashFX').hidden],key),[50-loss,true]);
 await meter(50,50-loss);
 await shot('shop-declined');assert.match(await p.locator('#shopReaction').innerText(),/Declined/);
 assert.equal(await p.evaluate(()=>Workshop.count(state.floorData[1],8000)),1);
 // Third shopper has two items. Replace one from the display without using back stock.
 await p.evaluate(()=>{const f=state.floorData[1];command('flstock-1');f.next=state.seconds;advance(9);command('flstock-2')});
 await tap('#suggest');
 const shelf=await p.evaluate(()=>{
 const f=state.floorData[1],g=f.guests.find(g=>g.phase==='ready');
 return [Floor.basket(g).length,f.stock.find(p=>p.id===2).no,state.legal.branches[0].stock[2].n]
 });
 assert.equal(shelf[0],2);
 await roll('floffer-2',0);
 assert.deepEqual(await p.evaluate(()=>{
 const f=state.floorData[1],g=f.guests.find(g=>g.phase==='pay');
 return [Floor.basket(g).find(p=>p.id===2).no,state.legal.branches[0].stock[2].n,f.stock.length,f.stock[0].id!==2]
 }),[shelf[1],shelf[2],1,true]);
 await tap('#scanItem');assert.equal((await store())[1],1);
 await tap('#scanItem');assert.equal((await store())[1],2);
 assert.deepEqual(errors,[]);console.log('Door and store quotes, approvals, refusals, inventory, payout, reactions, respect gains and losses, chimes, reload and reduced motion passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
