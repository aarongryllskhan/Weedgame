const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(9000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.context().setOffline(true);
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 const shot=async name=>{await p.waitForTimeout(330);await p.screenshot({path:__dirname+'/screenshots/roxy-'+name+'.jpg',quality:93})};
 const tap=sel=>p.locator(sel).first().tap();
 const aim=async(sel,photo)=>{
 try{
 await p.locator(sel+'.roxyAim').first().waitFor({state:'visible'});
 if(photo)await shot(photo);
 assert.equal(await p.locator('.roxyAim').count(),1);
 assert.equal(await p.locator('#coach').isVisible(),true);
 assert.equal(await p.locator('#coachPoint').isVisible(),true)
 }catch(e){console.log(await p.evaluate(()=>[modal,tab,state.roxy,$('coach').innerText,document.querySelector('.roxyAim')?.outerHTML.slice(0,125)]));throw e}
 };
 const follow=async(sel,photo)=>{await aim(sel,photo);await tap(sel+'.roxyAim')};
 const cmd=id=>'[data-cmd="'+id+'"]';
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);await ready();await tap('#skip');
 await p.evaluate(()=>{state.cash=6500;state.co.xp=xpForLevel(3);update()});
 await follow('#menuButton');await follow('#hq','unlock');await follow(cmd('go-print'));await aim(cmd('print-take0'),'print');
 await tap('#coachSkip');await tap('#close');
 await follow('nav [data-open="shop"]');await follow(cmd('tab-1'));await aim(cmd('press'),'press');
 await tap('#coachSkip');await tap('#close');
 assert.equal(await p.evaluate(()=>state.cash),6500);
 await p.evaluate(()=>{state.co.xp=xpForLevel(5);update()});
 await follow('nav [data-open="cartel"]');await follow(cmd('dual'),'licence');
 const [first,second]=await p.evaluate(()=>[CustomerRep.shop(0),CustomerRep.shop(1)]);
 const inventory=()=>p.evaluate(()=>{const v=stashLedger();return [v.back,v.shelf,v.held,v.licensed,v.farms,v.transit,state.legal.history.length]});
 assert.deepEqual(await inventory(),[4,0,0,4,0,0,0]);
 assert.deepEqual(await p.evaluate(()=>[state.legal.branches[0].openingGift,space(0),state.sold,state.packedTotal,Story.goals[13][2](state)]),[[first,second],44,0,0,0]);
 await follow(cmd('flvisit-1'),'visit');await follow('#buildShop','shelves');
 await follow('[data-build="add:display"]','catalogue');
 await aim('#applyBuild','save');
 assert.deepEqual(await p.evaluate(()=>[state.cash,Floor.size(state.floorData[1])]),[1500,2]);
 await tap('[data-build="cancel"]');await follow('#buildShop');
 await follow('[data-build="add:display"]');await follow('#applyBuild');
 assert.deepEqual(await p.evaluate(()=>[state.cash,Floor.size(state.floorData[1])]),[1320,4]);
 await follow('#restock','gift');await follow(cmd('flstock-'+first),'stock');
 assert.deepEqual(await inventory(),[3,1,0,4,0,0,0]);
 assert.equal(await p.evaluate(()=>Story.goals[13][2](state)),1);
 await aim(cmd('flfill-'+second),'second');
 await p.reload();await ready();
 assert.deepEqual(await inventory(),[3,1,0,4,0,0,0]);
 await follow('[data-shop="1"]');await follow('#restock');await follow(cmd('flfill-'+second));
 assert.deepEqual(await inventory(),[0,4,0,4,0,0,0]);
 await follow('#door','open');
 await p.evaluate(()=>advance(8));
 await follow('#serve0','customer');await follow('#scanItem','scan');await follow('#scanItem');
 await aim('#shopSales','success');await tap('#coachSkip');
 assert.deepEqual(await p.evaluate(()=>[state.roxy.done.shop,state.floorData[1].sales,CustomerRep.score('s0')]),[true,1,60]);
 await p.evaluate(()=>advance(3));await tap('#serve0');await tap('#scanItem');
 assert.equal(await p.evaluate(()=>CustomerRep.score('s1')),60);
 await p.evaluate(()=>{advance(15);save()});await tap('#serve0');await tap('#scanItem');
 assert.deepEqual(await inventory(),[0,0,0,0,0,0,0]);
 await tap('#door');await tap('#floorBack');await tap('#menuButton');await tap('#howTo');await tap(cmd('go-lessons'));await shot('guide');
 await tap(cmd('lesson-shop'));
 assert.deepEqual(await inventory(),[0,0,0,0,0,0,0]);
 await follow('#floorBack','farm');await follow('#action');await follow(cmd('sow-0'));
 await aim('#action','water');
 await p.evaluate(()=>{water(slots()[selected]);slots()[selected].progress=1;trim(slots()[selected]);update()});
 await follow('[data-supply="stash"]');await aim(cmd('pack'));
 await p.evaluate(()=>{closePanel();packLoad(10);update()});
 await follow('[data-supply="stash"]');await follow('[data-cmd^="from-"]');await follow(cmd('dispatch'),'send');
 await follow(cmd('flvisit-1'));await follow('#restock');
 await p.evaluate(()=>advance(11));
 await follow(cmd('flfill-0'),'delivery');await aim('#door');await tap('#coachSkip');await tap('#floorBack');
 await tap('#menuButton');await tap('#settings');await tap(cmd('lesson-toggle'));await tap('#close');
 await p.evaluate(()=>{state.co.xp=xpForLevel(8);update();save()});await p.reload();await ready();
 assert.equal(await p.evaluate(()=>state.roxy.muted),true);
 assert.equal(await p.locator('#coach').isVisible(),false);
 await tap('#menuButton');await tap('#howTo');await tap(cmd('go-lessons'));await tap(cmd('lesson-mix'));await follow('#menuButton');await follow('#collection');await follow(cmd('go-genes'));await aim('#parentA');await tap('#coachSkip');
 await p.evaluate(()=>{closePanel();state=fresh();prepare();state.tour=7;state.cash=5000;state.co.xp=xpForLevel(5);command('dual');Floor.show(1);update()});
 await p.setViewportSize({width:320,height:660});await aim('#restock','free');
 assert.equal(await p.evaluate(()=>state.cash),0);
 await p.evaluate(()=>{state.cash=500;update()});await aim('#buildShop');
 await tap('#coachFree');await follow('#restock');await follow(cmd('flstock-'+first),'small');
 await p.setViewportSize({width:844,height:390});await follow(cmd('flfill-'+second),'wide');await aim('#door');
 assert.deepEqual(await inventory(),[2,2,0,4,0,0,0]);
 await follow('#door');await p.evaluate(()=>advance(8));
 await follow('#serve0');await follow('#scanItem');await aim('#shopSales');
 assert.deepEqual(await p.evaluate(()=>state.floorData[1].receipts[0].ids),[first]);
 // Old Underground saves with an empty new shop receive the gift once, even with tips off.
 await p.evaluate(()=>{Floor.hide();state=fresh();prepare();state.tour=7;state.cash=5000;state.co.xp=xpForLevel(5);state.roxy.muted=true;command('dual');const b=state.legal.branches[0];delete b.openingGift;b.stock={};save()});
 await p.reload();await ready();assert.deepEqual(await inventory(),[4,0,0,4,0,0,0]);
 await p.evaluate(()=>{state.legal.branches[0].stock={};save()});
 await p.reload();await ready();assert.deepEqual(await inventory(),[0,0,0,0,0,0,0]);
 await p.evaluate(()=>{state.legal.rep=8;state.cash=1900;openStore(1);save()});
 assert.equal(await p.evaluate(()=>sumStock(state.legal.branches[1].stock)),0);
 // Follow every other unlocked lesson in a second disposable profile without buying anything.
 const routes=await p.evaluate(()=>{
 Floor.hide();state=fresh();prepare();state.tour=7;state.cash=1e6;state.co.xp=xpForLevel(25);
 command('dual');state.roxy.done.shop=true;state.still=true;update();
 openPanel('lessons');
 const buttons=[...document.querySelectorAll('[data-cmd^="lesson-"]:enabled')].map(b=>b.dataset.cmd.slice(7)).filter(k=>!['toggle','shop'].includes(k));
 const routes={};
 for(const id of buttons){
 openPanel('lessons');command('lesson-'+id);
 for(let i=0;i<5;i++){
 Roxy.sync();
 if($('coach').hidden)throw Error('No tip in '+id+' at '+modal+' tab '+tab);
 const el=document.querySelector('.roxyAim');
 if(el&&getComputedStyle(el).animationName!=='none')throw Error('Reduced motion '+id);
 if($('coachSkip').textContent==='Got it'){
 routes[id]=modal;$('coachSkip').click();break
 }
 if(!el||el.disabled)throw Error('No next button for '+id);
 el.click()
 }
 if(!routes[id])throw Error('Did not reach '+id)
 }
 return [routes,state.cash]
 });
 assert.equal(routes[1],995000);
 assert.deepEqual(routes[0],{storage:'shop',tins:'studio',print:'print',press:'shop',radio:'shop',bloom:'rig',mix:'genes',water:'shop',crew:'shop',hydro:'rig',lights:'shop',watering:'shop',manager:'legal',pump:'rig',soil:'shop',trim:'shop',clerk:'shop'});
 assert.deepEqual(errors,[]);
 console.log('Roxy unlocks, shelf preview, opening gift, both shelf sizes, requests, checkout, delivery, reload, replay, mute and migration passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
