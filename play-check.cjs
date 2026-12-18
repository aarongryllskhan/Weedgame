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
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,380))}});
 await shot('phone-intro');await click('#skip');
 await p.evaluate(()=>{state.cash=5000;state.co.xp=288;command('dual')});
 await p.evaluate(()=>{state.cash=5000;state.cards.owned={0:1,16:1,19:1,23:1};state.cards.packs=1});
 await click('#menuButton');await click('#hq');await cmd('tab-1');await cmd('go-decor');await cmd('mat-2');await click('#close');
 await click('#menuButton');await click('#hq');await shot('phone-business');await click('#close');await click('#menuButton');await click('#collection');await cmd('go-cards');await cmd('tab-1');await cmd('go-display');
 await cmd('case-i23');await cmd('case-f1');await shot('phone-case');await cmd('tab-1');await cmd('case-p0');await shot('case-preview');await cmd('case-hang');
 await p.evaluate(()=>{Rig.change("fit");slots()[0]=slot(0,1);slots()[2]=slot(2,.75);slots()[5]=slot(1,1);selected=6;save()});await shot('phone-gold');
 await p.evaluate(()=>{Empire.choose()});await shot('phone-seeds');assert.ok((await p.locator('.budQuote').count())>0);await click('#close');
 await p.setViewportSize({width:1280,height:800});await shot('glowing');
 await p.evaluate(()=>putRetail(state.legal.branches[0].stock,0,1,1));
 await click('#visitShop');await click('[data-open="fldesign"]');await cmd('go-display');await cmd('case-f2');await cmd('tab-1');await shot('shop-display');await cmd('case-hang');await shot('shop-case');
 assert.equal(await p.evaluate(()=>Object.keys(state.displays).length),2);
 await click('#restock');await cmd('flfill-0');await click('#door');await click('#floorBack');
 await p.evaluate(()=>advance(34));await p.setViewportSize({width:390,height:844});await p.waitForTimeout(2250);await shot('phone-alert');
 assert.equal(await p.locator('#visitShop').getAttribute('data-notice'),'serve');
 await click('#visitShop');await shot('phone-till');await click('#serve0');await p.evaluate(()=>advance(150));await click('#floorBack');await p.waitForTimeout(400);
 assert.equal(await p.evaluate(()=>state.floorData[1].open),true);
 assert.equal(await p.locator('#visitShop').getAttribute('data-notice'),'empty');
 await click('#visitShop');await cmd('supplyto-0');await shot('phone-delivery');await cmd('go-flstock');await click('#close');await click('#floorBack');
 await click('#menuButton');await click('#collection');await cmd('go-cards');await cmd('card-open');await shot('phone-pack');await click('#packAction');await p.waitForSelector('.faceDown');
 await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await click('#menuButton');await click('#collection');await cmd('go-cards');await cmd('card-open');
 assert.equal(await p.evaluate(()=>state.cards.packs),0);
 await p.evaluate(()=>{state.cards.opening.pulls=[14,19,23]});
 for(let n=1;n<=3;n++){await click('#packAction');await p.waitForFunction(n=>state.cards.opening.shown===n,n);await p.waitForTimeout(710)}
 const card=p.locator('.prize .holo');await card.hover({position:{x:60,y:95}});await shot('phone-holo');
 assert.ok(await p.evaluate(()=>document.querySelector('.prize').getBoundingClientRect().top>$('content').getBoundingClientRect().top));
 assert.ok(await card.evaluate(el=>el.classList.contains('tilting')));
 await p.setViewportSize({width:844,height:390});await shot('wide-holo');
 await click('#packAction');await click('#close');await shot('wide-game');await p.setViewportSize({width:320,height:640});await shot('phone-small');
 await p.locator('#menuButton').tap();await p.locator('#collection').tap();await p.locator('[data-cmd="go-cards"]').tap();await p.locator('[data-cmd="card-buy"]').tap();
 await p.locator('[data-cmd="card-open"]').tap();await shot('phone-small-pack');await p.locator('#packAction').tap();
 await p.locator('.faceDown').tap();await p.waitForSelector('.prize .print');await p.waitForTimeout(780);
 assert.ok(await p.evaluate(()=>document.querySelector('.prize').getBoundingClientRect().top>$('content').getBoundingClientRect().top));
 await p.reload();await p.waitForSelector('#loading',{state:'hidden'});
 assert.equal(await p.evaluate(()=>state.displays.farm0.ids[0]),23);
 assert.equal(await p.evaluate(()=>state.cards.opening.shown),1);
 assert.deepEqual(errors,[]);console.log('Gold outline, wall cases, mobile, seed prices, sign & alerts, pack tilt passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
