const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(17000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
 await p.context().setOffline(true);
 const shot=async name=>{await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/screenshots/'+name+'.jpg',quality:92})};
 const tap=s=>p.locator(s).first().tap(),cmd=k=>tap('[data-cmd="'+k+'"]');
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);await ready();await tap('#skip');
 const props=await p.evaluate(()=>{
 state.cash=1e14;state.co.xp=xpForLevel(150);command('dual');state.district=7;
 command('lot-33');
 if(state.lots[33])throw Error('Unowned wing');
 return sites.slice(0,32).map((s,i)=>[s.price,Empire.squares(i)])
 });
 for(let i=1;i<32;i++)assert.ok(props[i][0]>props[i-1][0]&&props[i][1]>props[i-1][1]);
 assert.equal(props[31][1],640);
 await p.evaluate(()=>{command('lot-32');command('lot-4');command('lot-0');command('lot-33')});
 assert.deepEqual(await p.evaluate(()=>[Empire.licensed(),state.site,Empire.shell(state.site),slots().length]),[true,33,3,80]);
 await p.evaluate(()=>command('lot-31'));await tap('#location');await shot('orion-property');await cmd('lot-144');
 await p.evaluate(()=>{Rig.change('fit');place(slots()[79]);save()});await p.reload();await ready();
 assert.deepEqual(await p.evaluate(()=>[Empire.propertyCount(state),state.site,slots()[79].seed,Empire.licensed(),Rig.fitted(Rig.get())]),[4,144,0,true,80]);
 await shot('orion-wing');await tap('#buildFarm');assert.equal(await p.evaluate(()=>Build.valid),true);await tap('[data-build=save]');
 await p.evaluate(()=>{putRetail(state.legal.branches[0].stock,0,10,1);Floor.show(1)});
 await tap('#restock');await cmd('go-accessories');await cmd('mk-case3');await cmd('mk-case0');await shot('accessories');
 await cmd('go-flstock');await cmd('flfill-0');await tap('#door');
 await p.evaluate(()=>{advance(10);state.floorData[1].open=false;save()});
 await p.reload();await ready();await tap('#visitShop');
 assert.deepEqual(await p.evaluate(()=>{const f=state.floorData[1];return [stashLedger().held,space(0),Workshop.count(f,8000),Floor.basket(f.guests[0]).length]}),[2,34,4,2]);
 await tap('#serve0');await p.evaluate(()=>advance(10));await tap('#shopSales');await shot('basket-sale');
 assert.ok(await p.evaluate(()=>{const f=state.floorData[1],r=f.receipts[0],amount=Math.round(unitRetail(0,0,1));return r.total===amount+82+Math.round(amount*.25)&&r.ids.length===2&&f.sales===1&&state.records.totals.customers===1&&space(0)===35}));
 await tap('#close');
 // Refill both free slots. The remaining customer walks out behind a stalled till.
 assert.deepEqual(await p.evaluate(()=>{
 const f=state.floorData[1];Floor.command('flfill',0);
 f.sales=2;const g=f.guests.find(g=>g.pack);g.phase='line';g.since=state.seconds-35;
 f.guests.unshift({phase:'ready',who:2,lane:g.lane,uid:90,position:0});
 advance(.5);f.guests.shift();return [Workshop.count(f,8000),f.stock.length,space(0),stashLedger().held,f.miss]
 }),[5,2,35,0,1]);
 assert.deepEqual(errors,[]);console.log('32 property prices and sizes, wing inheritance and persistence, basket reload, tips and walkouts passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
