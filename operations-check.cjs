const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(16000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)});
 await p.context().setOffline(true);
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 const tap=s=>p.locator(s).first().tap(),cmd=k=>tap('[data-cmd="'+k+'"]');
 const shot=async name=>{await p.waitForTimeout(390);await p.screenshot({path:require('node:path').join(__dirname,'screenshots',name+'.jpg'),quality:92})};
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);
 await ready();await tap('#skip');
 await p.evaluate(()=>{for(let i=0;i<18;i++)arrive();update()});
 assert.equal(await p.locator('[data-guest]').count(),1);
 assert.equal(await p.locator('#visitor').evaluate(el=>getComputedStyle(el).animationDuration),'10s');
 await shot('knocks');
 await tap('[data-guest="0"]');await cmd('visitor-4');assert.equal(await p.evaluate(()=>visitor),4);await tap('#close');
 await tap('[data-guest="0"]');await cmd('visitor-5');assert.equal(await p.evaluate(()=>visitor),5);await tap('#close');
 assert.deepEqual(await p.evaluate(()=>{
 state.queue=[0];state.stock[0]=12;state.stock[1]=1;
 for(let i=0;i<2;i++){serve(0,0,1);state.queue=[0]}
 const refuse=!serve(0,0,1);
 serve(0,1,1);state.queue=[0];serve(0,0,1);
 state.co.xp=5000;state.cash=10000;
 const id=shopSeeds[4];command('packseed-'+id);
 const locked=!Empire.available(id);
 recordStrain(shopSeeds[3],7);const near=Empire.canBuy(id);
 recordStrain(shopSeeds[3],1);command('packseed-'+id);
 return [refuse,state.stock[0],locked,near,Empire.available(id)]
 }),[true,9,true,false,1]);
 const meter=async (draw,limit)=>{
 await p.waitForFunction(([a,b])=>{const m=Yard.meterCenter();return m.draw===a&&m.limit===b},[draw,limit]);
 const {x,y}=await p.evaluate(()=>Yard.meterCenter());
 await p.touchscreen.tap(x,y);
 await p.waitForFunction(()=>modal==='rig')
 };
 assert.equal(await p.locator('#powerUsed').count(),0);
 await shot('wall-meter');await meter(1,3);await cmd('rig-light');await shot('uv-panel');await tap('#close');
 await meter(3,3);
 assert.equal(await p.locator('[data-cmd="rig-uv2"]').isDisabled(),true);
 await cmd('rig-uv1');assert.equal(await p.evaluate(()=>Rig.load(Rig.get())),2);
 await cmd('rig-box');await cmd('rig-uv2');await tap('#close');
 assert.deepEqual(await p.evaluate(()=>{
 const r=Rig.get(),plant=slots()[6];state.supply.water=40;state.supply.seeds[0]=12;state.co.nextEvent=state.seconds+2000;
 const t=[];
 for(let i=0;i<6;i++){
 place(plant,0,0);water(plant);
 if(i===0){
 t.push(Math.round(cycleTime(plant)*1.3));
 advance(cycleTime(plant)*.4);Rig.change('uv3')
 }
 advance(cycleTime(plant)+1);t.push(harvestSize(plant));
 if(plant.progress!==1)throw Error('Unexpected growth '+plant.progress);const b=trim(plant);pack(b);
 }
 t.push(mastery(0),state.league.mastery[0],Rig.load(r));save();return t
 }),[180,4,5,5,5,5,5,5,6,5]);
 await p.reload();await ready();
 assert.deepEqual(await p.evaluate(()=>[mastery(0),Rig.get().uv]),[5,3]);
 await tap('#menuButton');await tap('#collection');await cmd('go-book');await shot('strain-badges');
 assert.equal(await p.locator('.medals .earned').count(),5);
 await tap('#close');await p.evaluate(()=>{state.queue=[];state.nextVisit=state.seconds+50;Rig.change('uv0')});
 await p.evaluate(()=>{command('buy-tapWater');Rig.change('fit');state.supply.seeds[0]=10;for(const s of slots())place(s);state.supply.water=30;state.still=false;state.stock[1]=4;state.stock[0]=5});
 await p.setViewportSize({width:1280,height:800});await shot('uv-room');
 for(const i of [0,1]){
 const {x,y}=await p.evaluate(i=>Yard.center(i),i);
 await p.touchscreen.tap(x,y);
 }
 assert.deepEqual(await p.evaluate(()=>[slots()[0].water,slots()[1].water,Bench.active,state.supply.water]),[true,true,false,28]);
 await p.evaluate(()=>{state.items={waterer:true,packer:true,crew:true};state.loose.push({farm:0,seed:1,n:8});state.seconds=Math.ceil(state.seconds/26)*26-.1;advance(.2)});
 await p.waitForTimeout(900);await shot('crew-work');
 await p.evaluate(()=>{state.stamp=Date.now()-122000;away()});
 await p.waitForSelector('[data-cmd=close]');await shot('recap');
 assert.equal(await p.evaluate(()=>modal),'recap');
 assert.match(await p.locator('#content').innerText(),/Pouches sealed/);await cmd('close');
 await p.evaluate(()=>{state.items={};state.queue=[];state.cash=1000000;command('dual');command('lot-32');state.supply.seeds[0]=3;place(slots()[6]);water(slots()[6]);slots()[6].progress=1;const b=trim(slots()[6]);pack(b);save()});
 assert.deepEqual(await p.evaluate(()=>[state.lots[0][6].seed,slots()[6].seed,Empire.licensed(),stashLedger().roomPacked]),[0,null,true,4]);
 await meter(1,3);await tap('#close');
 await tap('#visitShop');await tap('[data-open="fldesign"]');await cmd('go-flexpand');
 await shot('shop-plan');await cmd('flbuy-15');await shot('shop-preview');await tap('#fitCancel');
 assert.equal(await p.locator('[data-cmd=flbuy-17]').isDisabled(),true);
 const cash=await p.evaluate(()=>state.cash);
 await cmd('flbuy-15');await tap('#fitCommit');
 assert.deepEqual(await p.evaluate(()=>{Floor.command('flbuy',15);Floor.command('flbuy',19);return [state.cash,space(0)]}),[cash-2500,74]);
 await tap('#buildShop');await p.waitForTimeout(400);
 await p.evaluate(()=>Build.action('add:chair'));
 const placeAt=async x=>{const [u,v]=await p.evaluate(x=>Build.screen(x,6),x);await p.touchscreen.tap(u,v)};
 await placeAt(3);assert.equal(await p.evaluate(()=>Build.valid),false);
 await placeAt(-3);assert.equal(await p.evaluate(()=>Build.valid),true);
 await tap('#applyBuild');await shot('left-section');
 for(const i of [16,17,18,19,20]){await tap('[data-open="fldesign"]');await cmd('go-flexpand');await cmd('flbuy-'+i);await tap('#fitCommit');if(i===16)await shot('joined-sections')}
 await shot('full-shop');
 for(const n of [0,8,9,10]){await tap('[data-open="fldesign"]');await cmd('flbuy-'+n);await tap('#fitCommit')}
 await shot('shop-wings');
 await p.reload();await ready();
 assert.deepEqual(await p.evaluate(()=>[space(0),state.floorData[1].layout.items[0].z,state.site]),[1224,6,32]);
 await p.evaluate(()=>{state.cash=1e6;command('lot-3');state.stock[0]=2000;state.stock[1]=1000;state.cash=3e7;state.loose.push({seed:0,n:400,farm:3});state.legal.licensed[3]=false});
 await meter(0,3);await tap('#close');
 await p.waitForTimeout(400);await p.evaluate(()=>deskMode(true));await shot('safe');
 // A retired shop returns its inventory once, preserves purchases and stays locked.
 await p.evaluate(()=>{
 state=fresh();prepare();state.tour=7;const old=state.floorData[0];delete old.retired;
 old.stock=[{id:0,q:1}];old.trip={pack:{id:1,q:1}};old.guests=[{pack:{id:0,q:1}}];old.kit[0]=true;
 state.league.mastery[0]=1500;delete state.league.legacyPrice;save()
 });
 for(let pass=0;pass<2;pass++){
 await p.reload();await ready();
 assert.deepEqual(await p.evaluate(()=>[state.stock[0],state.stock[1],state.floorData[1].kit[0],state.legal.license,mastery(0),priceRanks(0)]),[2,1,true,false,5,6]);
 await p.keyboard.press('6');assert.equal(await p.evaluate(()=>Floor.active),false);await tap('#close')
 }
 assert.deepEqual(errors,[]);console.log('Customer alerts, preferences, seed milestones, quick watering, away recap, independent rooms and 6 shop sections passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
