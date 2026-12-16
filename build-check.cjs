const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-speech-api']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});p.setDefaultTimeout(13000);
 const errors=[];p.on('pageerror',e=>{if(!errors.length){console.error(e.stack);errors.push(e)}});
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);
 await p.waitForSelector('#loading',{state:'hidden'});
 const click=s=>p.locator(s).first().click(),cmd=id=>click('[data-cmd="'+id+'"]');
 const shot=async name=>{await p.waitForTimeout(410);await p.screenshot({path:require('node:path').join(__dirname,'screenshots',name+'.jpg'),quality:92})};
 const act=k=>click('[data-build="'+k+'"]'),info=async()=>console.log(await p.evaluate(()=>[Build.valid,$('buildHint').innerText,Build.selected]));
 await require('./legacy-save.cjs')(p);await click('#skip');await p.evaluate(()=>{state.cash=5000;place(slots()[6]);water(slots()[6]);slots()[6].progress=.64;checkGoals(true);state.cash=5000});
 await click('#buildFarm');await shot('build-phone');
 await act('add:pot');await act('rotate');await info();await act('undo');
 await act('add:locker');await info();await act('cat:Furniture');await act('add:sofa');await act('paint');await info();await shot('build-sofa');
 await act('save');await shot('build-live');
 console.log('farm',await p.evaluate(()=>[state.cash,capacity(),Rig.fitted(Rig.get())]));
 await click('#visitShop');await click('#buildShop');await info();await shot('build-retail');
 await act('add:display');await info();await shot('build-display');
 await act('save');await shot('build-retail-live');
 console.log('store',await p.evaluate(()=>[state.cash,Floor.size(state.floorData[1])]));
 const drag=async (from,to)=>{
 const [a,b]=await p.evaluate(([a,b])=>[Build.screen(...a),Build.screen(...b)],[from,to]);
 await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:5});await p.mouse.up();
 };
 assert.deepEqual(await p.evaluate(()=>[state.cash,capacity(),Rig.fitted(Rig.get()),Floor.size(state.floorData[1]),Rig.get().layout.items[1].tint]),[4385,100,2,4,1]);
 await click('#buildShop');await p.waitForTimeout(300);
 await drag([1.09,-.65],[.5,-.25]);await info();
 await drag([-4.23,.33],[-3.75,.75]);await info();
 assert.deepEqual(await p.evaluate(()=>[Build.valid,Build.pose('a').x,Build.pose('rack').z]),[true,.5,.75]);
 await act('save');
 await p.evaluate(()=>putRetail(state.legal.branches[0].stock,0,5,1));
 await click('#restock');await cmd('flfill-0');await click('#door');
 await p.evaluate(()=>advance(14));await click('#serve0');await p.evaluate(()=>advance(9));
 assert.equal(await p.evaluate(()=>state.floorData[1].sales),1);
 await click('#floorBack');await click('#buildFarm');await p.waitForTimeout(300);
 const locker=await p.evaluate(()=>{const a=Build.plan.items[0];return [a.x,a.z]});
 assert.equal(await p.locator('[data-build="snap"]').count(),0);
 await drag([1.5,1.425],[-4.5,-1.425]);await info();
 assert.equal(await p.locator('#applyBuild').isDisabled(),true);
 await act('undo');await drag([1.5,1.425],[-2.5,1.8]);await info();
 assert.deepEqual(await p.evaluate(()=>[Build.valid,Build.pose('p6').x,Build.pose('p6').z]),[true,-1.5,1.425]);
 await act('save');await p.reload();await p.waitForSelector('#loading',{state:'hidden'});
 assert.deepEqual(await p.evaluate(()=>[Build.pose('p6').x,slots()[6].seed,state.floorData[1].layout.poses.a.x]),[-1.5,0,.5]);
 await click('#buildFarm');await p.waitForTimeout(240);
 await drag(locker,locker);await act('store');await act('cancel');
 assert.equal(await p.evaluate(()=>capacity()),100);
 await p.setViewportSize({width:1200,height:770});
 await p.evaluate(()=>{state.path='street';state.legal.licensed[0]=false;state.rooms[0]=Rig.room(0,true);state.lots[0]=newLot(0);Build.start()});
 await shot('build-studio');await info();
 await drag([-4.5,-1.425],[-4.5,1.425]);await act('align');
 assert.equal(await p.evaluate(()=>Build.linked(0)),true);
 await act('save');
 await p.evaluate(()=>{selected=0;Rig.get().boxes+=2;state.cash=5000;state.co.xp=xpForLevel(11)-1;Rig.change('rack')});
 assert.equal(await p.evaluate(()=>!!Rig.rack(0)),false);
 await p.evaluate(()=>{state.co.xp=xpForLevel(11);Rig.change('rack');Rig.change('pump')});
 assert.deepEqual(await p.evaluate(()=>[Rig.rack(0).pump,state.cash]),[false,3500]);
 await p.evaluate(()=>{state.co.xp=xpForLevel(17);Rig.change('pump');Build.start()});
 assert.deepEqual(await p.evaluate(()=>[Rig.rack(0).pump,state.cash]),[true,1000]);
 await p.waitForTimeout(300);await drag([-3,-1.425],[-3,-1.425]);await act('rotate');await act('undo');
 assert.equal(await p.evaluate(()=>!!Rig.rack(1)&&Build.linked(0)),true);
 await p.setViewportSize({width:720,height:360});await act('cat:Decor');await act('add:cactus');await shot('build-wide');
 await p.setViewportSize({width:320,height:600});await shot('build-small');
 await act('cancel');
 await p.evaluate(()=>{state.rooms[0]=Rig.room(0,false,true);Build.start()});
 await p.waitForTimeout(250);
 const tap=async(x,z)=>p.touchscreen.tap(...await p.evaluate(([x,z])=>Build.screen(x,z),[x,z]));
 await tap(1.5,1.425);await tap(-1.5,1.425);
 assert.deepEqual(await p.evaluate(()=>[Build.valid,Build.selected,Build.pose('p6').x]),[true,'p6',-1.5]);
 const errorsBySite=await p.evaluate(()=>{
 const results=[];
 for(let i=0;i<4;i++){
 Build.action('cancel');state.site=i;state.rooms[i]=Rig.room(i,true);state.lots[i]=newLot(i);Build.start();
 if(!Build.valid)results.push([i,$('buildHint').innerText])
 }
 return results
 });
 assert.deepEqual(errorsBySite,[]);
 assert.deepEqual(errors,[]);console.log('Layout, costs, drag, collision, cancel, checkout, reload and room sizes passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
