const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:890},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(12000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 const tap=s=>p.locator(s).first().tap(),cmd=k=>tap('[data-cmd="'+k+'"]');
 const shot=async name=>{await p.waitForTimeout(350);await p.screenshot({path:require('node:path').join(__dirname,'screenshots',name+'.jpg'),quality:92})};
 await ready();await tap('#skip');
 await p.evaluate(()=>{Yard.zoom(1);state.queue=[0,1,2];state.stock[0]=1;update()});
 await shot('phone-zoom');
 assert.equal(await p.locator('#visitShop').isVisible(),false);
 assert.equal(await p.locator('#buds').innerText(),'0');
 await p.evaluate(()=>{state.stock[0]=6;state.floorData[0].stock.push({id:0,no:1,q:1});deskMode(true)});
 await shot('phone-baggies');
 assert.deepEqual(await p.evaluate(()=>[stashLedger().total,$('buds').textContent,$('deskStock').textContent,$('deskPack').hidden]),[7,'0','0 loose buds • 6 pouches',true]);
 await p.setViewportSize({width:1280,height:800});
 await p.evaluate(()=>{state.loose.push({seed:0,n:7,quality:1,farm:0});update()});
 await shot('tables');
 assert.deepEqual(await p.evaluate(()=>[$('buds').textContent,$('deskStock').textContent,$('deskPack').hidden]),['7','7 loose buds • 6 pouches',false]);
 await p.evaluate(()=>{packLoad(1);update()});
 assert.equal(await p.locator('#deskStock').textContent(),'6 loose buds • 7 pouches');
 await p.evaluate(()=>{deskMode(false);Yard.skipFlight();selected=6;update()});
 await tap('#marker');assert.equal(await p.evaluate(()=>modal),'sow');await tap('#close');
 await tap('#action');assert.equal(await p.evaluate(()=>Bench.packing),true);await tap('#leave');
 await p.evaluate(()=>{state.loose=[];state.stock[0]=1;state.floorData[0].stock=[];update()});
 await p.setViewportSize({width:390,height:890});
 await tap('[data-guest="0"]');await shot('phone-sale');
 assert.equal(await p.locator('#overlay').evaluate(e=>getComputedStyle(e).backdropFilter),'none');
 assert.equal(await p.locator('[data-cmd^="card-"]').count(),0);
 await tap('#close');await tap('[data-open="shop"]');
 const color=k=>p.locator('[data-cmd="'+k+'"]').evaluate(e=>getComputedStyle(e).backgroundColor);
 const yellow=await color('tab-0'),grey=await color('tab-1');
 assert.notEqual(yellow,grey);assert.equal(await color('family-0'),yellow);
 await cmd('family-3');await shot('phone-filter');
 assert.equal(await color('family-0'),grey);assert.equal(await color('family-3'),yellow);
 await cmd('tab-1');await shot('phone-gear');
 await p.evaluate(()=>{state.cash=5000;command('press')});
 assert.equal(await p.evaluate(()=>pressSize()),1);
 await p.evaluate(()=>{state.co.xp=71;command('press')});
 assert.equal(await p.evaluate(()=>pressSize()),1);
 await p.evaluate(()=>{state.co.xp=72;state.cash=249;command('press')});
 assert.equal(await p.evaluate(()=>pressSize()),1);
 await p.evaluate(()=>{state.cash=250;drawPanel()});await cmd('press');
 assert.deepEqual(await p.evaluate(()=>[state.cash,pressSize()]),[0,2]);
 await tap('#close');await p.reload();await ready();
 assert.equal(await p.evaluate(()=>pressSize()),2);
 await p.evaluate(()=>{state.co.xp=287;state.cash=5000;command('dual');Floor.show(0);Floor.show(1);if(modal)closePanel()});
 assert.equal(await p.evaluate(()=>!!(Empire.legal()||state.legal.license||Floor.active)),false);
 await p.evaluate(()=>{state.co.xp=288;state.cash=4999;command('dual')});
 await tap('#menuButton');await tap('#hq');await cmd('go-cartel');
 assert.equal(await p.locator('[data-cmd=dual]').isDisabled(),true);
 await p.evaluate(()=>{state.cash++;drawPanel()});await cmd('dual');
 await p.evaluate(()=>{state.cash=5000;command('dual')});
 assert.deepEqual(await p.evaluate(()=>[state.cash,state.district,Empire.street(),!!state.legal.branches[0],state.legal.licensed[0]]),[5000,0,true,true,false]);
 await tap('#close');await p.reload();await ready();
 assert.ok(await p.evaluate(()=>state.dual&&state.legal.license));
 // Exercise all three draw positions with a repeatable random stream.
 const result=await p.evaluate(()=>{
 const old=state.cards,random=Math.random;let seed=42;
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 const count=[0,0,0,0,0];let repeats=0;
 try{
 state.cards={packs:2,owned:{},foil:0,opened:99};
 const seeded=Math.random;Math.random=()=>.9999;
 Cards.rip();
 if(state.cards.opening.pulls.includes(29)||new Set(state.cards.opening.pulls).size!==3)throw Error('Pack 100');
 delete state.cards.opening;Cards.rip();
 if(!state.cards.opening.pulls.includes(29))throw Error('Pack 101');
 Math.random=seeded;
 state.cards={packs:1000,owned:{},foil:0,opened:0};
 while(state.cards.packs){
 Cards.rip();const {pulls}=state.cards.opening;
 if(state.cards.opened<=100&&pulls.includes(29))throw Error('County Crown available too soon');
 if(new Set(pulls).size!==3)repeats++;
 for(const id of pulls)count[Cards.tier(id)]++;
 delete state.cards.opening
 }
 return [Object.keys(state.cards.owned).length,repeats,count]
 }finally{Math.random=random;state.cards=old;save()}
 });
 assert.deepEqual(result.slice(0,2),[30,0]);
 result[2].forEach((n,i)=>assert.ok(Math.abs(n/30-[55,30,10,4.25,.75][i])<2));
 await p.evaluate(()=>{state.cards.foil=24;openPanel('cards')});
 await cmd('card-foil');await shot('phone-boosters');
 assert.deepEqual(await p.evaluate(()=>[state.cards.foil,state.cards.packs]),[0,1]);
 await tap('#close');
 await p.setViewportSize({width:320,height:740});
 await p.evaluate(()=>{Yard.zoom(1);Yard.pan(300,-300)});
 await shot('phone-pan');
 await p.evaluate(()=>{state.site=3;state.rooms[3]=Rig.room(3,true);state.lots[3]=newLot(3);selected=0;update()});
 await p.waitForTimeout(550);await p.evaluate(()=>{Yard.zoom(1);Yard.pan(-300,300)});
 await shot('phone-zoom-large');
 await p.evaluate(()=>{Yard.reset();state.supply.seeds[0]=80;state.goal=goals.length;openPanel('work');command('fill')});
 assert.equal(await p.evaluate(()=>modal),'work');
 await shot('phone-grow');
 await cmd('league');
 await p.evaluate(()=>{for(const j of allJobs())j.start-=j.n;drawPanel()});
 for(const n of [0,1,2])await cmd('job-'+n);
 await p.evaluate(()=>claimJob(2));
 assert.equal(await p.evaluate(()=>state.league.goldenNugs),0);
 await cmd('job-3');
 assert.equal(await p.evaluate(()=>state.league.goldenNugs),0);
 await p.evaluate(()=>{
 for(let d=1;d<=4;d++){
 state.league.start--;calendar();
 state.league.contracts.forEach((j,i)=>{j.start-=j.n;claimJob(i);claimJob(i)});
 if(state.league.goldenNugs!==+(d===4))throw Error('premium weekly limit')
 }
 });
 assert.equal(await p.evaluate(()=>state.league.goldenNugs),1);
 await p.evaluate(()=>{claimJob(3);if(state.league.goldenNugs!==1)throw Error('double payout');
 state.league.start-=3;
 for(let d=0;d<5;d++){
 if(d)state.league.start--;
 calendar();state.league.contracts.forEach((j,i)=>{j.start-=j.n;claimJob(i)})
 }
 if(state.league.goldenNugs!==1)throw Error('missing weekly requirement');
 state.league.weekly.start-=state.league.weekly.n;claimJob(3);save()});await tap('#close');await p.reload();await ready();
 assert.equal(await p.evaluate(()=>state.league.goldenNugs),2);
 await tap('[data-open="work"]');await cmd('fill');await shot('phone-plant-all');
 await tap('#close');
 assert.equal(await p.evaluate(()=>state.league.goldenNugs),2);
 await tap('[data-open="work"]');await cmd('fill');
 await p.evaluate(()=>{state.league.goldenNugs=0;command('sow-0')});
 assert.equal(await p.evaluate(()=>state.planted),0);
 await p.evaluate(()=>{state.league.goldenNugs=2;state.supply.seeds[0]=1;command('sow-0')});
 assert.deepEqual(await p.evaluate(()=>[state.planted,state.league.goldenNugs]),[0,2]);
 await p.evaluate(()=>{state.supply.seeds[0]=80;drawPanel()});
 const cash=await p.evaluate(()=>state.cash);
 await cmd('sow-0');await p.evaluate(()=>command('sow-0'));
 assert.deepEqual(await p.evaluate(()=>[state.planted,state.league.goldenNugs,state.supply.seeds[0],state.cash]),[80,1,0,cash]);
 await p.evaluate(()=>{state.site=0;selected=6;state.supply.seeds[0]=3;openPanel('work')});
 await cmd('plantone');await cmd('sow-0');
 assert.deepEqual(await p.evaluate(()=>[state.planted,state.league.goldenNugs,state.supply.seeds[0]]),[81,1,2]);
 assert.equal(await p.evaluate(()=>Bench.active),false);
 await p.evaluate(()=>{slots()[6].water=true;slots()[6].progress=1;state.still=true;action(true)});
 await p.waitForTimeout(400);
 const start=await p.evaluate(()=>Yard.targets());
 const touch=await p.context().newCDPSession(p);
 const swipe=(type,x)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:60,y:475,id:1},{x,y:465,id:2}]:[]});
 await swipe('touchStart',160);await swipe('touchMove',205);await swipe('touchMove',242);await swipe('touchEnd');
 await p.waitForTimeout(300);
 const end=await p.evaluate(()=>Yard.targets());
 assert.ok(end.every(a=>!a[2])&&end.some(([x],i)=>Math.abs(start[i][0]-x)>5));
 for(const [x,y] of end){
 await p.touchscreen.tap(x,y);
 if(await p.evaluate(()=>Yard.targets().some(pt=>pt[2])))break
 }
 assert.ok(await p.evaluate(()=>Yard.targets().some(pt=>pt[2])));
 await tap('#leave');
 console.log('Golden Nugs, claim limits, cancelled and paid Plant All, and free single planting passed');
 await p.evaluate(()=>command('erase'));
 await tap('#continue');await tap('#continue');
 const hold=async (selector,ms)=>{
 const {x,y,width,height}=await p.locator(selector).boundingBox();
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2,id:1}]});
 await p.waitForTimeout(ms);
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 };
 await hold('#marker',300);
 assert.deepEqual(await p.evaluate(()=>[state.supply.water,state.watered,slots()[selected].water]),[6,0,false]);
 await hold('#continue',1150);
 await shot('phone-first-growth');
 assert.deepEqual(await p.evaluate(()=>[state.tour,state.watered,state.supply.water,Bench.active]),[2,1,5,false]);
 await p.reload();await ready();
 await p.waitForFunction(()=>state.tour===3&&!$('continue').disabled);
 assert.equal(await p.locator('#continue').textContent(),'Trim');
 await tap('#skip');
 await p.evaluate(()=>{selected=6;slots()[6]=slot(0);state.co.xp=18;update()});
 await tap('#action');await shot('phone-hold');
 assert.equal(await p.evaluate(()=>state.watered),1);
 await hold('#action',1150);
 assert.deepEqual(await p.evaluate(()=>[modal,state.watered,state.supply.water,cycleTime(slots()[6])]),['',2,4,180]);
 await p.evaluate(()=>{slots()[6]=slot(0);state.co.xp=72;state.cash=5000;update()});await tap('#marker');
 assert.equal(await p.evaluate(()=>state.watered),2);
 await tap('[data-open="shop"]');await cmd('tab-1');
 const kit=p.locator('[data-cmd="buy-tapWater"]');
 await p.evaluate(()=>{state.co.xp=881;command('buy-tapWater');drawPanel()});
 assert.ok(await kit.isDisabled());
 assert.deepEqual(await p.evaluate(()=>[!!state.items.tapWater,state.cash]),[false,5000]);
 await p.evaluate(()=>{state.co.xp=882;state.cash=2499;command('buy-tapWater');drawPanel()});
 assert.ok(await kit.isDisabled());
 await tap('#close');await tap('#marker');
 assert.deepEqual(await p.evaluate(()=>[playerLevel(),state.watered,state.cash]),[8,2,2499]);
 await p.evaluate(()=>{state.cash=5000;state.co.xp=xpForLevel(101);update()});await tap('#marker');
 assert.equal(await p.evaluate(()=>state.watered),2);
 await p.evaluate(()=>{state.co.xp=882;update()});
 await tap('[data-open="work"]');await cmd('shopgear');await shot('phone-tap-upgrade');
 await cmd('buy-tapWater');
 await p.waitForFunction(()=>state.items.tapWater&&document.querySelector('[data-cmd="buy-tapWater"]').disabled);
 assert.equal(await kit.textContent(),'Owned');
 await p.evaluate(()=>command('buy-tapWater'));
 assert.deepEqual(await p.evaluate(()=>[state.items.tapWater,state.cash,state.supply.water]),[true,2500,4]);
 await tap('#close');await p.reload();await ready();
 await tap('#marker');
 assert.deepEqual(await p.evaluate(()=>[state.watered,state.supply.water,slots()[6].water]),[3,3,true]);
 console.log('Touch hold, cancellation, starter reload and paid level 8 tap watering passed');
 // Check the underlying purchase paths even if a locked button cannot be pressed.
 await p.evaluate(()=>{
 const level=n=>state.co.xp=xpForLevel(n);
 const test=(cmd,lv,cost,owned)=>{
 level(lv);state.co.xp--;state.cash=cost;command(cmd);
 if(owned()||state.cash!==cost)throw Error(cmd+' early at '+playerLevel());
 level(lv);state.cash=cost-1;command(cmd);
 if(owned()||state.cash!==cost-1)throw Error(cmd+' underpaid at '+lv);
 state.cash=cost;command(cmd);
 if(!owned()||state.cash!==0)throw Error(cmd+' failed at '+lv)
 };
 for(const [id,lv,cost] of [['stash',2,320],['radio',4,650],['speed',12,8500],['yield',18,32000]])
 test('buy-'+id,lv,cost,()=>state.items[id]);
 for(const [size,lv,cost] of [[2,3,250],[4,7,1600],[8,16,35000],[16,36,850000],[32,75,24000000]])
 test('press',lv,cost,()=>pressSize()===size);
 for(const [id,lv,cost] of [['packer',10,5000],['waterer',14,12000],['crew',19,28000],['shop',23,55000]]){
 for(let t=0;t<4;t++)test('promote-'+id,lv+[0,12,38,78][t],cost*[1,20,500,15000][t],()=>Empire.tier(id)===t+1)
 }
 for(let t=0;t<4;t++){
 const lv=[22,37,62,97][t],cost=8500*[1,10,150,4000][t];
 test('spare-0',lv,cost,()=>state.co.spares[0]===1);
 state.cash=cost;command('spare-0');command('merge-0');
 if(tier(0)!==t+1)throw Error('Missing speed tier '+(t+1))
 }
 level(2);save()
 });
 await p.reload();await ready();
 assert.deepEqual(await p.evaluate(()=>[pressSize(),tier(0),Empire.tier('waterer'),state.items.tapWater]),[32,4,4,true]);
 console.log('Press, gear, spare parts and all four staff ranks passed level, price and ownership checks');
 await p.evaluate(()=>{
 for(let l=2;l<=151;l++){
 state.co.xp=xpForLevel(l)-1;if(playerLevel()!==l-1)throw Error('Early level '+l);
 state.co.xp++;if(playerLevel()!==l||levelProgress(l)!==0)throw Error('Missing level '+l)
 }
 state.league.manual=0;
 const initial=state.league.tickets;
 for(let i=0;i<151;i++){
 const count=[6,18,42,90,150].filter(n=>n<=i).length;
 if(state.league.tickets!==initial+count)throw Error('Ticket at '+i);
 endJob('Manual job')
 }
 delete state.co.levelCurve;
 state.co.xp=18*74**2+9*149;save()
 });
 for(let pass=0;pass<2;pass++){
 await p.reload();await ready();
 assert.deepEqual(await p.evaluate(()=>[playerLevel(),Math.round(levelProgress(playerLevel())),state.co.levelCurve]),[75,50,2])
 }
 console.log('XP boundaries, legacy level conversion and manual ticket pacing passed');
 assert.deepEqual(errors,[]);
 console.log('Phone HUD, filter colours, press and licence gates, saves, foil and all 30 prints passed',result[2])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
