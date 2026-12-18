const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:800}});p.setDefaultTimeout(9000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length){console.error(e.stack);errors.push(e)}});
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);
 await p.waitForSelector('#loading',{state:'hidden'});
 const click=s=>p.locator(s).first().click(),cmd=id=>click('[data-cmd="'+id+'"]'),get=()=>p.evaluate(()=>state);
 const legalStart=process.argv.includes("--legal");
 const shot=async(name)=>{if(legalStart)return;await p.waitForTimeout(360);await p.screenshot({path:require('node:path').join(__dirname,'screenshots',name+'.jpg'),quality:92})};
 const wait=expr=>p.waitForFunction(expr);
 assert.equal((await get()).path,'street');assert.equal(await p.locator('#origin').count(),0);
 if(legalStart)await require('./legacy-save.cjs')(p);
 await shot('preview');
 await click('#continue');
 const cell=i=>p.evaluate(i=>Yard.center(i),i);
 const pos=await cell(3);await p.mouse.click(pos.x,pos.y);
 await wait('state.tour===2');await shot('water');
 const targets=()=>p.evaluate(()=>Yard.targets());
 await click('#continue');
 assert.deepEqual(await p.evaluate(()=>[slots()[selected].water,state.supply.water,state.tour]),[false,6,2]);
 const target=legalStart?await p.locator('#continue').boundingBox():pos;
 await p.mouse.move(target.x+(target.width||0)/2,target.y+(target.height||0)/2);await p.mouse.down();
 await p.waitForTimeout(200);await shot('pour');
 await wait("slots()[selected].water");await p.mouse.up();
 assert.deepEqual(await p.evaluate(()=>[Bench.active,state.tour,cycleTime(slots()[selected]),state.supply.water]),[false,2,5,5]);
 assert.equal(await p.locator('#continue').isDisabled(),true);
 await wait("slots()[selected].progress>0");
 await shot('first-growth');
 assert.ok(await p.evaluate(()=>slots()[selected].progress>0&&slots()[selected].progress<1));
 await wait("state.tour===3");
 assert.equal(await p.evaluate(()=>slots()[selected].progress),1);
 await click('#continue');await p.waitForTimeout(650);await shot('trim');
 const beforeTurn=await targets();
 await p.mouse.move(640,542);await p.mouse.down({button:'right'});await p.mouse.move(835,542,{steps:5});await p.mouse.up({button:'right'});
 await p.waitForTimeout(460);
 const turned=await targets();
 assert.ok(turned.every(a=>!a[2])&&turned.some(([x],i)=>Math.abs(x-beforeTurn[i][0])>12));
 async function cutAll(){
 await click('#spinRight');await p.waitForTimeout(460);
 for(let j=0;j<12;j++){
 const pts=await targets();if(!pts.length||pts.every(a=>a[2]))break;
 for(const [x,y,cut] of pts)if(!cut){
 await p.mouse.move(x,y-40);await p.mouse.down();await p.mouse.move(x,y+40,{steps:6});await p.mouse.up()
 }
 if((await targets()).every(a=>a[2]))break;
 await click('#spinLeft');await p.waitForTimeout(430)
 }
 }
 await cutAll();
 await wait("state.tour===4 && !Bench.active");await p.waitForTimeout(730);await shot('stash');await click('#continue');await wait('Bench.active');await shot('pack');
 async function press(hold=false){
 const [[x,y],[u,v]]=await p.evaluate(()=>Yard.pressTargets());
 await p.mouse.move(x,y);await p.mouse.down();
 if(hold)await p.waitForTimeout(2100);else await p.mouse.move(u,v,{steps:5});
 await p.mouse.up()
 }
 const nextLoad=async remaining=>p.waitForFunction(n=>Bench.packing&&state.loose.reduce((a,b)=>a+b.n,0)===n&&Yard.pressTargets()[0][0]<innerWidth/2,remaining);
 await press(true);await nextLoad(3);
 assert.deepEqual(await p.evaluate(()=>[state.tour,state.co.xp,stashLedger().total]),[4,8,4]);
 for(const n of [2,1]){await press();await nextLoad(n)}
 await press();
 if(legalStart){
 await wait("Floor.active");assert.equal(await p.evaluate(()=>stashLedger().licensed),4);
 await click('#restock');await cmd('flfill-0');await click('#door');
 await p.evaluate(()=>advance(14));await click('#serve0');await p.evaluate(()=>advance(9));
 assert.deepEqual(await p.evaluate(()=>[state.records.totals.customers,state.records.totals.buds,stashLedger().licensed]),[1,4,3]);
 assert.deepEqual(errors,[]);console.log('Legal tutorial, trim, first delivery, shopper checkout and statistics passed');return
 }
 await shot('sealing');await wait("modal==='sell'");await shot('customers');
 await cmd('deal-0');await cmd('close');await click('#continue');
 const post=await get();assert.equal(post.records.totals.customers,1);assert.equal(post.records.totals.buds,4);assert.equal(post.sold,1);assert.equal(post.stock[0],3);assert.equal(post.tour,7);console.log('First sale OK',post.cash);
 await p.reload();await wait("document.getElementById('loading').hidden");await shot('gameplay');
 await p.evaluate(()=>{state.cash+=1000;Rig.change('fit');state.stock.fill(0);state.items.yield=true;slots()[4]=slot(5,1);selected=4;action()});
 await p.waitForTimeout(650);
 assert.equal((await targets()).length,10);
 await cutAll();await wait('!Bench.active');
 assert.equal((await get()).loose[0].n,11);
 await p.waitForTimeout(750);
 await p.evaluate(()=>{state.loose.push({seed:266,n:7,quality:1},{seed:268,n:2,farm:0,legal:true});bagJob()});
 await click('#leave');assert.equal((await get()).loose.length,3);
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>{state.supply.press=3;bagJob()});await shot('mobile-press');await press();await nextLoad(12);
 await click('#leave');assert.equal((await get()).loose[0].n,3);
 await p.reload();await p.waitForSelector('#loading',{state:'hidden'});
 await p.evaluate(()=>bagJob());await press();await nextLoad(4);await press();await wait('!Bench.active');
 const run=await get();assert.equal(run.stock[5],11);assert.equal(run.stock[266],7);assert.equal(run.legal.farms[0][268],undefined);
 assert.deepEqual(run.loose.map(b=>[b.legal,b.n]),[[true,2]]);
 await p.evaluate(()=>{state.stock.fill(0);state.loose=[];delete state.items.yield;slots()[1]=slot(1,.67);save()});
 console.log('10 individual bud meshes snipped OK');await p.waitForTimeout(2800);
 await p.setViewportSize({width:390,height:844});
 await shot('mobile');
 await click('#location');await shot('properties');await click('#close');
 await p.setViewportSize({width:1280,height:800});
 await p.waitForTimeout(300);
 await p.evaluate(()=>{state.supply.seeds[0]=500;state.supply.seeds[1]=100;state.supply.water=600;state.league.goldenNugs=4});const a=await cell(1),d=await cell(0);
 await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(d.x,d.y,{steps:6});await p.mouse.up();
 assert.equal((await get()).lots[0][0].seed,1);
 await p.keyboard.press('5');await cmd('fill');await cmd('sow-0');
 const dry=await get();
 await p.evaluate(()=>advance(61));
 assert.equal((await get()).lots[0][1].progress,0);
 assert.ok((await get()).lots[0][0].progress>dry.lots[0][0].progress);
 await p.evaluate(()=>{state.cash+=3500000;state.co.xp=xpForLevel(35)});
 await click('#location');await cmd('lot-1');await shot('garage');await p.keyboard.press('5');await cmd('equip');await cmd('rig-fit');await click('#close');
 await p.keyboard.press('5');await cmd('fill');await cmd('sow-0');
 await p.keyboard.press('1');await cmd('tab-2');
 for(const id of ['waterer','crew','packer','shop']){await cmd('promote-'+id);await cmd('promote-'+id)}
 await click('#close');
 const prev=await get();await p.evaluate(()=>{for(let i=0;i<800;i++)advance(1)});
 const after=await get();assert.ok(after.sold>prev.sold);assert.ok(after.lots[1].every(v=>v.water||v.progress===0));assert.ok(after.watered-prev.watered>=28);
 for(const i of [2,3]){
 await click('#location');await cmd('lot-'+i);await p.keyboard.press('5');await cmd('equip');await cmd('rig-fit');await click('#close');await p.keyboard.press('5');await cmd('fill');await cmd('sow-0');
 await p.evaluate(()=>{for(let i=0;i<110;i++)advance(1)});
 await p.waitForTimeout(2100);
 await shot(i===2?'warehouse':'finish')
 }
 assert.equal(await p.evaluate(()=>totalPlots()),148);
 assert.equal((await get()).league.goldenNugs,0);
 assert.equal((await get()).lots.filter(Boolean).flat().filter(v=>v.seed!==null).length,148);
 await p.keyboard.press('4');await cmd('lot-0');await p.waitForTimeout(500);
 await p.evaluate(async()=>{
 window.showGrowthAd=async()=>true;
 await reward('speed')
 });
 assert.equal(await p.evaluate(()=>boosted('speed')),true);
 await click('#menuButton');await click('#league');await cmd('tab-2');await cmd('use-double');await click('#close');
 assert.equal(await p.evaluate(()=>boosted('double')),true);
 await p.evaluate(()=>{state.lots[0][0].progress=.33;state.crew=false});
 await p.evaluate(()=>{selected=0;openPanel('plant')});await cmd('feed-one');await click('#close');
 assert.equal((await get()).lots[0][0].fed,true);
 await p.evaluate(()=>{for(let i=0;i<610;i++)advance(1)});
 assert.equal(await p.evaluate(()=>boosted('double')||boosted('speed')),false);
 await p.evaluate(()=>{state.league.start-=92;calendar()});
 assert.equal((await get()).league.trophies.length,1);
 await p.reload();await wait("document.getElementById('loading').hidden");
 assert.equal((await get()).lots[3].length,80);
 await p.evaluate(()=>{state.cash=3e12;state.co.xp=xpForLevel(150);state.sold=200000});
 await p.keyboard.press('3');
 for(let i=1;i<=7;i++){await cmd('claim');if(i<7){await cmd('city-'+i);await cmd('lot-'+(i*4));await p.keyboard.press('3')}}
 assert.equal(await p.evaluate(()=>modal),'win');
 await click('#close');await p.keyboard.press('Escape');await cmd('reset');await cmd('erase');assert.equal((await get()).cash,0);
 console.log('Placement, growth, crew, 148 spots, boost hook, saves, districts, reset OK');
 assert.deepEqual(errors,[]);await p.close();
 }finally{await b.close()}
})();
