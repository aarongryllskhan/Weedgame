// Exercise the same isolated browser and save path as the gameplay checks.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(12000);await p.context().setOffline(true);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'});
 const cmd=k=>p.locator('[data-cmd="'+k+'"]').first().tap();
 await p.goto(require('node:url').pathToFileURL(path.join(__dirname,'Kush County.html')).href);await ready();
 await p.tap('#skip');
 await p.evaluate(()=>{
 state.stock[0]=40;state.stock[1]=32;state.loose.push({n:8,seed:1,farm:0});
 state.queue=[];state.nextVisit=99999;state.sound=false;state.still=true;
 selected=6;slots()[6]=slot(0,1);state.cash=9999;
 command('warehouse');command('pickup');action(true)
 });
 assert.deepEqual(await p.evaluate(()=>[modal,state.cash,capacity(),!!state.supply.pickup,used()]),['stash',9999,80,false,80]);
 await p.waitForSelector('#bagsLeft.nearFull',{state:'attached'});
 await p.waitForTimeout(400);
 await p.screenshot({path:path.join(__dirname,'screenshots','storage.jpg'),quality:92});
 const quote=await p.evaluate(()=>surplusQuote());
 assert.equal(quote.n,24);
 await cmd('surplus');
 assert.deepEqual(await p.evaluate(()=>[state.stock.slice(0,2),used(),state.cash,state.supply.cleared,state.sold,state.loose[0].n,state.co.xp]),[[16,32],56,9999+quote.amount,24,24,8,0]);
 await p.evaluate(()=>{command('surplus');state.co.xp=xpForLevel(5);state.cash=1199;command('warehouse')});
 assert.deepEqual(await p.evaluate(()=>[state.sold,state.cash,capacity()]),[24,1199,80]);
 await p.evaluate(()=>{state.cash=1200;drawPanel()});await cmd('warehouse');
 assert.deepEqual(await p.evaluate(()=>[state.cash,capacity(),!!trim(slots()[6])]),[0,330,true]);
 await p.evaluate(()=>{
 state.co.xp=xpForLevel(23);state.cash=60000;command('dual');command('promote-shop');
 state.stock[0]=10;state.stock[1]=255;putRetail(state.legal.farms[32],1,30,1);
 state.seconds=29;advance(1);drawPanel()
 });
 assert.deepEqual(await p.evaluate(()=>[state.stock[0],stock(),legalCount(),state.sold]),[10,265,30,24]);
 await cmd('pickup');
 await p.evaluate(()=>{state.shop=false;advance(30);save()});
 assert.equal(await p.evaluate(()=>stock()),265);
 await p.reload();await ready();
 assert.deepEqual(await p.evaluate(()=>[capacity(),state.supply.pickup,stock()]),[330,true,265]);
 await p.evaluate(()=>{
 state.shop=true;state.seconds=89;advance(1);save()
 });
 assert.deepEqual(await p.evaluate(()=>[stock(),state.stock[0],legalCount(),state.supply.cleared,state.sold]),[198,8,30,91,91]);
 await p.evaluate(()=>{state.stock[1]=258;state.stamp=Date.now()-65000;away()});
 await p.waitForFunction(()=>modal==='recap');
 assert.match(await p.locator('#content').innerText(),/surplus baggies/i);
 await cmd('close');await p.tap('[data-supply="stash"]');await cmd('pickup');
 assert.equal(await p.evaluate(()=>state.supply.pickup),false);
 await p.evaluate(()=>{
 for(const [lv,cost] of [[14,25000],[26,300000],[45,4000000],[75,60000000]]){
 const before=capacity();state.cash=cost;state.co.xp=xpForLevel(lv)-1;command('warehouse');
 if(state.cash!==cost||capacity()!==before)throw Error('Early expansion');
 state.co.xp++;command('warehouse');
 if(state.cash||capacity()===before)throw Error('Purchase failed')
 }
 command('warehouse')
 });
 assert.equal(await p.evaluate(()=>capacity()),85330);
 assert.deepEqual(errors,[]);console.log('Warehouse gates, storage recovery, reserve, manual sale, clerk consent, pause, offline pickup and save passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
