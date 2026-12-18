const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(22000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
 await p.context().setOffline(true);
 const shot=async name=>{await p.waitForTimeout(330);await p.screenshot({path:__dirname+'/screenshots/'+name+'.jpg',quality:92})};
 const tap=s=>p.locator(s).first().tap(),cmd=k=>tap('[data-cmd="'+k+'"]');
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);await ready();await tap('#skip');
 await p.evaluate(()=>{state.cash=1e6;state.co.xp=xpForLevel(20);Rig.change('fit');state.supply.seeds[0]=15;state.supply.water=20;slots().forEach((v,i)=>{place(v);if(i<4){water(v);v.progress=i===0?1:.4}});state.nextVisit=1e6;checkGoals();update()});
 await tap('#feedTool');await shot('feed-shop');await cmd('fert-10');await tap('#close');
 await tap('#findDry');await p.waitForTimeout(540);assert.equal(await p.evaluate(()=>selected),7);
 await tap('#findRipe');assert.equal(await p.evaluate(()=>selected),0);await p.evaluate(()=>Yard.reset());await shot('room-care');
 const btn=await p.locator('#feedTool').boundingBox();
 const points=await p.evaluate(()=>slots().map((_,i)=>Yard.center(i)));
 const dragTo=i=>p.mouse.move(points[i].x,points[i].y,{steps:3});
 const balance=await p.evaluate(()=>state.cash);
 await p.mouse.move(btn.x+btn.width/2,btn.y+btn.height/2);await p.mouse.down();await dragTo(6);await dragTo(4);await shot('feed-drag');await dragTo(7);await p.mouse.up();
 assert.deepEqual(await p.evaluate(()=>[slots().map(q=>!!q.fed),state.supply.fertiliser,state.cash,state.league.applied]),[[false,false,false,false,true,true,true,true],6,balance,4]);
 await tap('#feedTool');await p.touchscreen.tap(points[2].x,points[2].y);await tap('#action');
 assert.deepEqual(await p.evaluate(()=>[slots()[2].fed,state.supply.fertiliser,Care.active]),[true,5,false]);
 await p.reload();await ready();
 assert.equal(await p.evaluate(()=>state.supply.fertiliser),5);
 await tap('#menuButton');await tap('#hq');assert.doesNotMatch(await p.locator('#content').innerText(),/per pull|Collection/);
 await tap('#close');await tap('#menuButton');await tap('#collection');await shot('collection-hub');await cmd('go-genes');
 const fees=await p.evaluate(()=>{parentA=shopSeeds[0];parentB=shopSeeds[1];const a=discoveryFee();parentA=shopSeeds[28];parentB=shopSeeds[29];return [a,discoveryFee()]});
 assert.ok(fees[1]>fees[0]);await tap('#close');
 await p.evaluate(()=>{state.stock[0]=10;state.stock[1]=4;state.queue=[0];state.co.quality[0]=1;state.co.quality[1]=1;update()});
 await tap('#menuButton');await tap('#hq');await cmd('go-workshop');await shot('batch-quote');
 const info=()=>p.evaluate(()=>Workshop.quote(state.floorData[0],1));
 const low=await info(),gummies=p.locator('.recipe').nth(1);
 assert.deepEqual(await gummies.locator('.saleLine b').allTextContents(),['Worth $24','Sell for $36']);
 assert.equal(await gummies.locator('.batchGain').textContent(),'Earn $12 more after $6 rent');
 assert.equal(await gummies.locator('.buyTool span').textContent(),'Buy candy machine for $160');
 assert.equal(await gummies.locator('.buyTool small').textContent(),'Save $6 per batch');
 assert.equal(await gummies.locator('.startBatch').textContent(),'Rent & make 3 gummies');
 await p.setViewportSize({width:320,height:670});
 assert.ok(await p.locator('#content,.recipe,.recipe button').evaluateAll(els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)));
 await p.setViewportSize({width:390,height:844});
 await p.selectOption('#makeSeed','1');const high=await info();
 assert.equal(await gummies.locator('.buyTool small').textContent(),'Save $'+high.fee+' per batch');
 assert.ok(low.raw<high.raw&&low.total<high.total&&low.gain>0&&high.gain>0);
 await p.selectOption('#makeSeed','0');
 const beforeRent=await p.evaluate(()=>state.cash);await cmd('mk-start1');
 assert.equal(await p.evaluate(()=>state.cash),beforeRent);
 assert.deepEqual(await p.evaluate(()=>[state.floorData[0].work.job.money,state.stock[0]]),[low.each,8]);
 await tap('#close');
 await tap('[data-guest="0"]');await cmd('deal-0');await shot('customer-happy');
 assert.equal(await p.evaluate(()=>CustomerRep.score('d0')),60);
 await tap('#close');await p.evaluate(()=>{state.queue=[1];state.stock[1]=0;update()});await tap('[data-guest="0"]');await shot('customer-sad');
 await p.evaluate(()=>{const draw=Math.random;try{Math.random=()=>.999;document.querySelector('[data-cmd="deal-0"]').click()}finally{Math.random=draw}});
 assert.equal(await p.evaluate(()=>CustomerRep.score('d1')),45);
 await tap('#close');
 assert.deepEqual(await p.evaluate(()=>{
 const f=state.floorData[0];state.queue=[0,2];Workshop.put(f,2000,1,50);
 const goods=Workshop.sale(0,2000);
 command('craft-0');const tin=tinSale(0);
 return [goods.mood.value,goods.amount,tin.mood.value,CustomerRep.match(0,[2000],'s0'),CustomerRep.match(0,[8000],'s0')]
 }),[70,51,60,true,false]);
 await p.evaluate(()=>{command('dual');putRetail(state.legal.branches[0].stock,finch,6,1);Floor.show(1)});
 await tap('#restock');await cmd('go-accessories');await cmd('mk-case3');await cmd('go-flstock');await cmd('flfill-546');
 await tap('[data-open="fldesign"]');await cmd('fltill-1');await shot('fast-tills');await tap('#close');
 await tap('#door');await p.evaluate(()=>advance(9));await tap('#serve0');await shot('scan-sale');await tap('#scanItem');await tap('#scanItem');
 assert.deepEqual(await p.evaluate(()=>[state.floorData[1].sales,CustomerRep.score('s0'),Floor.service(state.floorData[1])]),[1,60,6]);
 await p.evaluate(()=>{advance(3);save()});await p.reload();await ready();await tap('#visitShop');await tap('#serve0');
 await p.evaluate(()=>advance(6.5));
 assert.deepEqual(await p.evaluate(()=>[state.floorData[1].sales,CustomerRep.score('s1'),CustomerRep.score('s0'),Floor.service(state.floorData[1])]),[2,45,60,6]);
 await tap('#shopSales');await shot('buyer-moods');
 await tap('#close');await tap('[data-open="fldesign"]');
 for(const rank of [2,3,4])await cmd('fltill-'+rank);
 assert.equal(await p.evaluate(()=>Floor.service(state.floorData[1])),1);
 await tap('#close');await tap('#floorBack');
 // Disposable inventories only. Exercise both routes, all machines and all base seeds.
 const count=await p.evaluate(()=>{
 let count=0;
 for(const store of [0,1]){
 const f={id:store},w=Workshop.ensure(f);
 for(const id of shopSeeds){
 w.seed=id;
 state.co.quality[id]=.85;putRetail(state.legal.branches[0].stock,id,5,1.15);
 for(let type=0;type<4;type++){
 w.tools[type]=false;const hired=Workshop.quote(f,type);
 w.tools[type]=true;const owned=Workshop.quote(f,type);
 if(!(hired.total>hired.raw&&owned.total>=hired.total&&owned.total===hired.total+hired.fee&&owned.fee===0))throw Error('Recipe '+type+' seed '+id);
 count++
 }
 const tin=tinQuote(id);if(!(tin.price>tin.raw))throw Error('Tin '+id)
 }
 }
 return count
 });
 assert.equal(count,240);
 await p.setViewportSize({width:320,height:670});await shot('care-small');
 await p.setViewportSize({width:844,height:390});await shot('care-wide');
 assert.deepEqual(errors,[]);console.log('Fertiliser drag and tap, focus shortcuts, collection, quotes, customer reputation, scanning, upgraded tills and reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
