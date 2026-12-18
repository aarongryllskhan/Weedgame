const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(__dirname+'/Kush County.html').href);
 await p.waitForSelector('#loading',{state:'hidden'});
 const shot=async name=>{await p.waitForTimeout(240);await p.screenshot({path:__dirname+'/screenshots/guide-'+name+'.jpg',quality:90})};
 const tap=s=>p.locator(s).first().tap(),cmd=k=>tap('[data-cmd="'+k+'"]');
 await shot('intro');await tap('#skip');await shot('room');
 const sweep=async (pages,tag)=>{
 const issues=await p.evaluate(({pages})=>{
 const issues=[];
 for(const spec of pages.split(' ')){
 const [page,t]=spec.split('.');
 openPanel(page);if(t)command('tab-'+t);
 if(modal!==page)throw Error('Failed to open '+spec);
 const content=$('content');
 if(/\b(?:undefined|NaN|baggies|baggie)\b/i.test(content.textContent))throw Error('Bad copy in '+spec);
 const bad=[...content.querySelectorAll('button,.row,.tabs,.notice,.spread,.filters')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+3);
 if(content.scrollWidth>content.clientWidth+2||bad.length)issues.push([spec,content.scrollWidth-content.clientWidth,bad.slice(0,2).map(e=>e.innerText.slice(0,48))]);
 }
 closePanel();return issues
 },{pages});
 console.log(tag,JSON.stringify(issues));return issues
 };
 const common='help settings work rig rig.1 rig.2 shop shop.1 shop.2 hq hq.1 collection cartel places goals print stash reports loyalty loyalty.1 sell genes book cards cards.1 badges rivals league league.1 league.2 orders studio workshop accessories research gear staff decor prestige';
 const problems=await sweep(common,'starter');
 await tap('[data-open="shop"]');await shot('supplies');await cmd('tab-1');await shot('gear');await tap('#close');
 assert.deepEqual(await p.evaluate(()=>{
 const previous=state.goal,bad=[];
 for(let i=0;i<goals.length;i++){
 state.goal=i;openPanel('goals');
 const go=document.querySelector('.questCard button');
 if(!go||!go.textContent||/undefined|Go to job/.test(go.textContent)||go.dataset.cmd!==goals[i][5])bad.push(i+1)
 }
 state.goal=previous;closePanel();return bad
 }),[]);
 await tap('#quest');await shot('job');await cmd('work');await shot('grow');
 assert.equal(await p.locator('#content .notice button').first().textContent(),'Choose seed');
 await cmd('plantone');await shot('seed');await cmd('sow-0');
 await tap('[data-open="work"]');await cmd('dryplot-6');
 assert.deepEqual(await p.evaluate(()=>[modal,selected,state.supply.water]),['',6,6]);
 await tap('#menuButton');await tap('#league');await shot('league');await cmd('tab-2');await shot('boosts');await tap('#close');
 await p.evaluate(()=>{state.cash=1e9;state.co.xp=xpForLevel(45);state.queue=[0,1];state.stock[0]=20;state.stock[1]=10;state.supply.seeds[1]=5;state.owned[1]=true;state.co.quality[0]=1;state.co.quality[1]=1;command('dual');putRetail(state.legal.branches[0].stock,0,20,1);update()});
 await tap('[data-open="sell"]');await shot('sale');
 assert.match(await p.locator('.offerMatch').innerText(),/100% approval/);
 await cmd('alternatives');
 assert.match(await p.locator('.offerRow').innerText(),/\d+% approval[\s\S]*Accept \+\d+ rep[\s\S]*Decline −\d+ rep/);
 await tap('#close');
 await tap('#menuButton');await tap('#hq');await cmd('go-legal');await shot('branches');await tap('#close');
 await tap('#menuButton');await tap('#collection');await cmd('go-genes');await shot('mix');await tap('#close');
 for(const width of [320,390,1280]){
 await p.setViewportSize({width,height:width===320?660:844});
 problems.push(...await sweep(common+' legal delivery',width));
 await p.evaluate(()=>Floor.show(1));
 problems.push(...await sweep('flstock fldesign flexpand flbook branches workshop accessories',width+' shop'));
 if(width===390){await tap('#restock');await shot('shelves');await cmd('go-accessories');await shot('accessories');await tap('#close');await tap('[data-open="fldesign"]');await shot('manage');await tap('#close')}
 await p.evaluate(()=>{Floor.hide();Empire.visit(0)})
 }
 assert.deepEqual(errors,[]);assert.deepEqual(problems,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
