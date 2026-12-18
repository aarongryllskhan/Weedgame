const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Europe/London'});
 p.setDefaultTimeout(12000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
 await p.context().setOffline(true);
 const shot=async name=>{await p.waitForTimeout(460);await p.screenshot({path:__dirname+'/screenshots/'+name+'.jpg',quality:93})};
 const tap=s=>p.locator(s).first().tap(),cmd=k=>tap('[data-cmd="'+k+'"]');
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);await ready();await tap('#skip');
 await p.evaluate(()=>{state.cash=20000;state.co.xp=xpForLevel(20);state.queue=[0,1,2,3,4,5,6,7];state.nextVisit=1e6;update()});
 assert.equal(await p.locator('#visitor button').innerText(),'8');
 await tap('#quest');await shot('story-jobs');await cmd('go-print');await cmd('print-take0');
 await p.evaluate(()=>{state.watered+=3;checkGoals();save()});await cmd('print-claim');
 assert.equal(await p.evaluate(()=>state.printHouse.stamps),1);
 await tap('#close');await tap('#location');await cmd('city-0');await shot('district-info');
 assert.match(await p.locator('#content').innerText(),/Next district/);
 await cmd('extend');assert.deepEqual(await p.evaluate(()=>[state.cash,slots().length,Rig.get().pots.length]),[19400,12,12]);
 await p.evaluate(()=>{command('extend');Rig.change('fit');state.supply.seeds[0]=30;state.supply.water=30;slots().forEach((a,i)=>{place(a);if(i%3){water(a);a.progress=.65}});state.queue=[];save()});
 await p.reload();await ready();assert.equal(await p.evaluate(()=>Rig.fitted(Rig.get())),12);
 await shot('twelve-pots');await tap('#buildFarm');assert.equal(await p.evaluate(()=>Build.valid),true);
 await tap('[data-build=save]');await tap('#menuButton');await tap('#collection');await cmd('go-genes');await cmd('mix');await cmd('trait-0');await shot('mix-desk');
 assert.equal(await p.evaluate(()=>{const i=hybridIds.find(i=>state.owned[i]);return qty(i)-strains[i].qty}),1);
 await cmd('trait-reset');await cmd('trait-2');await tap('#close');
 await p.evaluate(()=>{state.cash=1e10;command('dual');state.district=7;state.legal.rep=999;for(let i=1;i<9;i++){state.cash=1e14;openStore(i)}state.queue=[1,2];putRetail(state.legal.branches[0].stock,0,8,1);update()});
 await tap('#visitShop');await tap('#restock');await cmd('flfill-0');await tap('#door');await tap('#floorBack');
 assert.deepEqual(await p.evaluate(()=>[state.site,$('visitor').hidden,$('tradeIcon').firstChild.getAttribute('href')]),[32,true,'#store']);
 await p.evaluate(()=>{advance(1);update()});
 assert.ok(['shopping','serve'].includes(await p.locator('#visitShop').getAttribute('data-notice')));
 await p.evaluate(()=>{advance(10);update()});await shot('legal-room-alert');
 await tap('#visitShop');await tap('#restock');await cmd('flfill-0');
 assert.deepEqual(await p.evaluate(()=>{const f=state.floorData[1];return [f.stock.length,Floor.size(f),Floor.inStore(1)]}),[2,2,4]);
 await tap('#switchStore');await shot('store-switch');await cmd('flvisit-3');
 await tap('#buildShop');for(let i=0;i<4;i++)await tap('[data-build="add:cases"]');
 assert.equal(await p.evaluate(()=>Build.valid),true);await shot('cloud-build');await tap('[data-build=save]');
 await p.evaluate(()=>putRetail(state.legal.branches[2].stock,0,480,1));
 await tap('#restock');await shot('cloud-stock');await cmd('flfill-0');await shot('cloud-shop');
 assert.deepEqual(await p.evaluate(()=>[Floor.inStore(3),space(2),Floor.size(state.floorData[3])]),[480,0,482]);
 await tap('#restock');await cmd('flclear-0');assert.equal(await p.evaluate(()=>sumStock(state.legal.branches[2].stock)),480);
 await cmd('flsupply');assert.equal(await p.evaluate(()=>state.site),32);
 await p.evaluate(()=>{command('lot-0');for(let i=1;i<=9;i++){Floor.show(i);state.floorData[i].open=true}Floor.hide();command('lot-0')});
 assert.equal(await p.locator('#shopSignals .overflow').innerText(),'+8');
 await p.setViewportSize({width:1280,height:800});
 const configs=await p.evaluate(()=>{
 const out=[];
 for(let i=1;i<=9;i++){
 Floor.show(i);const f=state.floorData[i];f.open=false;
 Build.start();
 if(!f.layout)for(let k=0;k<4;k++)Build.action('add:cases');
 out.push([Build.valid,Floor.size(f,Build.plan)>=branchLimit(i-1)]);
 Build.action('cancel')
 }
 return out
 });
 assert.ok(configs.every(a=>a.every(Boolean)),JSON.stringify(configs));
 await shot('orbit-store');await tap('#floorBack');
 await p.evaluate(()=>{state.co.xp=xpForLevel(150);state.cash=1e8;command('lot-3');Rig.change('fit');state.supply.seeds[0]=100;state.supply.water=100;slots().forEach((p,i)=>{place(p);if(i%9){water(p);p.progress=i%5===0?1:.85}});update()});
 await shot('greenhouse-80');
 assert.equal(await p.evaluate(()=>goals.length),64);
 assert.ok(await p.evaluate(()=>goals.every(g=>Number.isFinite(g[2](state)))));
 assert.deepEqual(await p.evaluate(()=>{
 const stamp=Date.now;const t=new Date(2026,9,25,0,0,3).getTime();Date.now=()=>t;
 state.records={start:1,days:[{day:1,buds:9}],totals:{buds:9}};Records.setup();
 state.stamp=t-6000;state.district=1;state.seconds=0;state.items={};away();
 const rows=state.records.days.map(a=>a.income);
 const now=Records.today();advance(900);Date.now=stamp;
 return [state.records.totals.buds,rows,state.records.days.length,Records.label(now)]
 }),[9,[2,4],2,'25 Oct']);
 assert.deepEqual(errors,[]);console.log('Campaign, commission, expansion, traits, alerts, shelf refill, all nine shop layouts and local midnight passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
