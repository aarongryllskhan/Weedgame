const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-speech-api']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:800}});p.setDefaultTimeout(9000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length){console.error(e.stack);errors.push(e)}});
 await p.context().setOffline(true);
 const go=async()=>{await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);await p.waitForSelector('#loading',{state:'hidden'})};
 await go();
 const click=s=>p.locator(s).first().click(),cmd=id=>click('[data-cmd="'+id+'"]'),get=()=>p.evaluate(()=>state);
 const shot=async(name)=>{await p.waitForTimeout(350);await p.screenshot({path:require('node:path').join(__dirname,'screenshots',name+'.jpg'),quality:90})};
 await click('#skip');
 await p.keyboard.press('1');await shot('strains');
 const library=await p.evaluate(()=>[Empire.count,shopSeeds.length,hybridIds.length,new Set(shopSeeds.map(i=>Yard.seedColor(i))).size]);
 assert.deepEqual(library,[299,30,256,30]);
 await p.evaluate(()=>state.cash=2000);await cmd('tenseed-266');await cmd('waterbuy-100');await click('#close');
 await p.keyboard.press('1');await cmd('tab-2');await p.waitForSelector('[data-cmd="promote-packer"]');await click('#close');
 assert.equal(await p.evaluate(()=>state.supply.seeds[266]),10);
 const checks=await p.evaluate(()=>{
 const original=state;
 try{
 state=fresh();state.path='street';prepare();state.tour=7;
 state.stock[0]=64;state.queue=[1];state.items.shop=true;advance(26);
 const result=[state.stock[0],state.visits[1],state.queue.length];
 state.queue=[1,9];serve(0,0,1);result.push(state.stock[0],state.queue.length);
 serve(0,0,4);result.push(state.stock[0]);serve(0,0);result.push(state.stock[0]);
 state.stock[0]=1;state.queue=[1];advance(26);result.push(state.stock[0]);
 state.items={waterer:true,crew:true,packer:true};state.supply.press=1;state.supply.seeds[268]=5;state.supply.tiers.crew=2;
 const p=slots()[6];place(p,0,268);advance(26);result.push(p.water);p.progress=1;advance(26);advance(26);
 result.push(p.seed,p.water,state.stock[268],state.loose.length);
 state.waterer=false;state.packer=false;p.progress=1;advance(26);advance(26);
 result.push(p.water,state.loose.length);
 return result
 }finally{state=original}
 });
 assert.deepEqual(checks,[62,1,0,61,1,61,58,0,true,268,true,4,0,false,1]);
 console.log('Strain library, sales limits, replanting and crew toggles passed');
 await p.evaluate(()=>state.active=0);
 await p.evaluate(()=>{state.co.xp=12000;state.cash=230000;state.league.stars=200;state.league.total=300;state.league.seasonStars=80;state.legal.rep=30;state.district=1;state.supply.seeds[0]=20});
 await click('[data-open="cartel"]');await cmd('dual');await click('#close');await click('[data-open="work"]');await cmd('lot-32');
 await click('#menuButton');await click('#hq');await cmd('go-legal');await cmd('branch-1');await cmd('branch-2');await click('#close');
 await p.evaluate(()=>{
 Rig.change('fit');const lot=slots();
 for(const p of lot)if(p.seed===null){place(p);water(p);p.progress=1;const batch=trim(p);pack(batch)}
 });
 assert.equal((await get()).legal.farms[32][0].n,32);
 assert.equal((await get()).stock[0],0);
 await click('[data-open="stash"]');await cmd('from-32');await cmd('dest-1');await cmd('size-half');await cmd('dispatch');
 await cmd('dest-2');await cmd('size-max');await shot('dispatch');await cmd('dispatch');
 let s=await get();assert.equal(s.legal.shipments.length,2);assert.equal(s.legal.shipments[0].n,16);
 await p.reload();await p.waitForSelector('#loading',{state:'hidden'});
 await p.evaluate(()=>advance(11));s=await get();
 assert.equal(s.legal.branches[1].stock[0].n,16);assert.equal(s.legal.branches[2].stock[0].n,16);
 await click('#menuButton');await click('#hq');await cmd('go-legal');await cmd('dest-1');await cmd('bulk-0');assert.equal((await get()).legal.branches[1].stock[0],undefined);await cmd('clerk');
 await click('#close');assert.ok((await get()).legal.revenue>0);
 await p.evaluate(()=>{putRetail(state.legal.farms[32],0,80,1);source=32;branch=0;product=0;shipmentSize=49;sendStock()});
 assert.equal((await get()).legal.shipments.length,0);
 console.log('Split shipments, capacity, save in transit, retail and clerk passed');
 await click('#menuButton');await click('#hq');await shot('headquarters');await cmd('tab-1');await cmd('go-gear');await cmd('shopgear');assert.equal(await p.evaluate(()=>tab),1);await cmd('buy-speed');await cmd('tab-0');await cmd('packseed-266');await click('#close');
 await click('#menuButton');await click('#hq');await cmd('tab-1');await cmd('go-gear');await cmd('spare-0');await cmd('spare-0');await cmd('merge-0');
 await click('#close');await click('#menuButton');await click('#collection');await cmd('go-genes');await cmd('mix');assert.equal((await get()).co.discoveries,1);await cmd('go-collection');
 await cmd('go-book');await click('#close');await click('#menuButton');await click('#hq');await cmd('tab-1');await cmd('go-research');await cmd('tech-0');await cmd('tech-2');await cmd('go-hq');await cmd('go-decor');await cmd('theme-2');await click('#close');
 await p.evaluate(()=>{state.stock[0]=20;state.queue=[0,1];state.legal.licensed[0]=false});
 await click('#menuButton');await click('#hq');await cmd('go-studio');await cmd('craft-0');await cmd('go-sell');await cmd('tin');await click('#close');
 await click('#menuButton');await click('#hq');await cmd('go-orders');await cmd('order-0');await click('#close');await click('#menuButton');await click('#collection');await cmd('go-badges');await cmd('award-0');
 await cmd('go-collection');await cmd('go-rivals');await cmd('rank-1');await click('#close');await click('#menuButton');await click('#hq');await cmd('tab-1');await cmd('go-staff');await click('#close');
 await click('#menuButton');await click('#league');await cmd('edition');await click('#close');
 s=await get();assert.equal(s.co.gear[0],1);assert.ok(s.owned[262]);assert.equal(s.co.orders,1);assert.equal(s.co.research.length,2);
 await p.evaluate(()=>{state.district=7;state.co.xp=xpForLevel(150)});
 await click('#menuButton');await click('#hq');await cmd('tab-1');await cmd('go-prestige');await cmd('go-confirm');await cmd('restart');
 s=await get();assert.equal(s.co.prestige,1);assert.ok(s.owned[262]);assert.equal(s.cash,0);
 console.log('Research, genetics, gear, processing, orders, seasonal reward and prestige passed');
 assert.deepEqual(errors,[]);
 await p.close()
 }finally{await b.close()}
})();
