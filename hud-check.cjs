const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(10000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const tap=s=>p.locator(s).tap();
 const shot=name=>p.screenshot({path:__dirname+'/screenshots/hud-'+name+'.jpg',quality:95});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(__dirname+'/Kush County.html').href);
 await p.waitForSelector('#loading',{state:'hidden'});
 await tap('#skip');
 await p.evaluate(()=>{
 state.roxy.muted=true;state.cash=1500;state.co.xp=xpForLevel(2)+10;
 Rig.change('fit');state.supply.seeds[0]=18;state.supply.water=25;
 slots().forEach((v,i)=>{if(i===6)return;place(v);if(i!==2){water(v);v.progress=i===0?1:.33+i*.06}});
 state.queue=[0,1,2,3,4,5,6];state.stock[0]=7;state.nextVisit=1e6;
 checkGoals();update()
 });
 await p.waitForTimeout(2450);
 await shot('room');
 await tap('#menuButton');await shot('menu');
 const sound=await p.evaluate(()=>state.sound);
 await tap('#audio');assert.equal(await p.evaluate(()=>state.sound),!sound);
 await tap('#audio');await tap('#close');
 for(const [button,page] of Object.entries({hq:'hq',collection:'collection',league:'league',howTo:'help',reports:'reports',settings:'settings'})){
 await tap('#menuButton');await tap('#'+button);
 assert.equal(await p.evaluate(()=>modal),page);await tap('#close')
 }
 await p.evaluate(()=>{
 state.cash=999.5e12;state.co.xp=xpForLevel(150);state.loose.push({seed:0,n:125000,quality:1,farm:0});
 state.supply.water=12345;state.supply.fertiliser=1234;selected=2;update()
 });
 for(const [width,height] of [[320,568],[375,667],[430,932],[568,320],[844,390],[1280,800]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(400);
 await shot(width);
 const issues=await p.evaluate(()=>{
 const out=[];
 for(const el of document.querySelectorAll('#roomHead button,#bottom button')){
 if(!el.offsetWidth)continue;
 const r=el.getBoundingClientRect();
 if(r.left<0||r.right>innerWidth||r.bottom>innerHeight||el.scrollWidth>el.clientWidth+1||
 !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))out.push(el.id||el.innerText)
 }
 return out
 });
 if(issues.length)errors.push({width,issues});
 }
 assert.deepEqual(errors,[]);
 console.log('Room controls, menu destinations and sound passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
