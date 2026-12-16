// Simulate a UTC day in a disposable copy of the actual offline release.
// node day-check.cjs [trials] [all|casual|regular|marathon|wholesale] [output.json]
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const plans={
 casual:[[0,.5],[4,4.5],[9,9.5],[23.5,24]],
 regular:[[0,2],[6,8],[22,24]],
 marathon:[[0,24]],
 wholesale:[[0,24]]
};
function simulate({plan,sessions,seed,month=false,storage=false}){
 // Synchronous replay in one browser task. Suppress only presentation and storage.
 let wall=0,random=seed,active=0,busy=0;
 Date.now=()=>Date.UTC(2026,0,5)+wall*1000;
 Math.random=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
 toast=burst=update=drawPanel=()=>{};
 save=()=>{state.stamp=Date.now()};
 state=fresh();prepare();selected=6;modal='';state.sound=false;state.still=true;
 const s=state,u=s.supply,fast=plan==='wholesale',casual=plan==='casual';
 let high=0,blocked=0,nextHobby=0,nextCase=0;
 const signaturesOwned=()=>s.owned.slice(finch,finch+6).filter(Boolean).length;
 const milestones={},timeline=[],minutes=()=>Math.round(wall/60);
 const mark=(name,ok)=>{if(ok&&milestones[name]==null)milestones[name]=minutes()};
 const stats=()=>({hours:wall/3600,...(month?{day:Math.ceil(wall/86400),highMinutes:high/2,blockedMinutes:blocked/2,activeMinutes:Math.round(active/60),mixes:s.co.discoveries,cards:Object.keys(s.cards.owned).length,packs:s.cards.opened,signatures:signaturesOwned(),missingSignatures:signatures.filter((_,i)=>!s.owned[finch+i]).map(a=>a[0]),editions:s.owned.slice(seasonalStart,seasonalStart+4).filter(Boolean).length,research:s.co.research.length,stores:s.legal.branches.filter(Boolean).length,properties:s.lots.filter(Boolean).length,depots:u.depots,warehouse:u.warehouse||0,cleared:u.cleared||0}:{}),level:playerLevel(),sold:s.sold,cash:s.cash,earned:s.earned,
  districts:s.district+1,seeds:shopSeeds.filter(Empire.canBuy).length,harvests:s.picked,
  press:pressSize(),crew:['packer','waterer','crew','shop'].map(Empire.tier).join(''),
  gear:s.co.gear.slice(),pots:totalPlots(),stock:used(),capacity:capacity(),license:s.dual,
  storeOrders:s.legal.branches.reduce((n,b)=>n+(b?.orders||0),0),tickets:s.league.tickets});
 const wait=n=>Math.ceil(n*(casual?1.45:fast?.8:1));
 const step=()=>{advance(1);wall++;active++;checkGoals(true)};
 const spend=n=>{for(let t=0;t<wait(n);t++){step();busy++}};
 // Complete the starter, including the real saved five-second timer.
 nextGuide();spend(4);nextGuide();spend(3);const starter=slots()[6];
 spend(1);water(starter);endJob();while(starter.progress<1)step();
 spend(10);trim(starter);endJob();
 while(s.loose.length){spend(2);packLoad(pressSize())}
 endJob();spend(5);serve(0,0);checkGoals(true);nextGuide();
 if(s.tour!==7)throw Error('Tutorial failed');
 const visit=i=>{s.site=i;selected=Rig.get().pots.findIndex(Boolean);if(selected<0)selected=0};
 let nextShop=0,nextFeed=0,nextOrder=0,frontier=3;
 const supplies=()=>shopSeeds[frontier];
 function collections(){
  nextHobby=wall+120;
  let duration=0;
  if(s.league.seasonStars>=30&&s.co.seasonClaimed!==Math.floor(s.league.week/13)){command('edition');duration+=3}
  if(s.cash>50000&&Object.keys(s.cards.owned).length<30){
   if(!s.cards.packs)Cards.act('box');
   if(Cards.rip()){Cards.collect();duration+=7}
  }
  if(s.cash>1e6&&s.cash>discoveryFee()*5&&s.co.discoveries<256&&playerLevel()>=8){
   const a=shopSeeds.filter((id,k)=>k%2===0).concat(finch);
   const b=shopSeeds.filter((id,k)=>k%2===1).concat(finch+1);
   const idx=hybridIds.slice(0,256).findIndex((id,k)=>!s.owned[id]&&s.owned[a[k>>4]]&&s.owned[b[k%16]]);
   if(idx>=0){parentA=a[idx>>4];parentB=b[idx%16];command('mix');duration+=6}
  }
  if(s.dual&&s.cash>3e5){
   if(!s.legal.clerk&&playerLevel()>=15){command('clerk');duration+=5}
   for(let i=1;i<stores.length;i++)if(!s.legal.branches[i]&&s.cash>stores[i].price*3&&s.district>=i-1&&s.legal.rep>=stores[i].rep){
    openStore(i);duration+=6;break
   }
   if(fast&&s.legal.clerk&&s.floorData[1]?.kit[20]!==true){
    Floor.show(1);const f=s.floorData[1];
    for(const k of [0,1,2,3,8,15,16,17,18,19,20])if(!f.kit[k]){
     Floor.command('flbuy',k);$('fitCommit').onclick();duration+=5
    }
    Floor.hide()
   }
  }
  if(u.depots<30&&s.cash>5000*2**u.depots*4){command('network');duration+=4}
  if(s.district>=7){
   for(let i=1;i<32;i++)if(!s.lots[i]&&s.cash>=sites[i].price+1e6){
    command('lot-'+i);duration+=4;break
   }
  }
  return duration
 }
 function runShop(){
  const f=s.floorData[1];
  if(!s.legal.clerk||!f?.kit[3]||f.guests.length||f.rush||wall<nextCase||signaturesOwned()===6)return 0;
  const b=s.legal.branches[0],ids=Object.keys(b.stock).filter(id=>b.stock[id].n>=4);
  if(!ids.length&&f.stock.length<8)return 0;
  Floor.show(1);
  for(const id of ids)Floor.command('flfill',+id);
  if(f.stock.length)$('rush').onclick();
  Floor.hide();nextCase=wall+130;return 8
 }
 function shopRun(){
  nextShop=wall+30;
  const lv=playerLevel();
  for(let i=0;i<4;i++)if(!allJobs()[i].claimed&&progressOf(allJobs()[i])>=allJobs()[i].n){claimJob(i);return 3}
  if(month){
   const node=labNodes.findIndex((_,i)=>!research(i));
   if(node>=0&&s.league.stars>=labNodes[node][3]){command('tech-'+node);return 3}
   if(node<0)for(const i of [0,1,2])if(s.league.levels[i]<12&&s.league.stars>=2*(s.league.levels[i]+1)){labUpgrade(i);return 3}
  }else if(s.league.stars>=2*(s.league.levels[0]+1)){labUpgrade(0);return 3}
  if(!casual&&s.league.tickets){
   if(!boosted('speed')){useTicket('speed');return 3}
   if(fast&&!boosted('double')){useTicket('double');return 3}
  }
  const reserve=Math.min(15000,Math.max(32,Math.ceil(strains[supplies()].value*2)));
  const budget=s.cash-reserve;
  const buy=cmd=>{command(cmd);return 4};
  if(storage&&used()>.65*capacity()){
   if(Empire.street()&&s.items.shop&&!u.pickup&&stock()>capacity()*.5)return buy('pickup');
   const offer=warehouseOffer();
   if(offer&&offer.level<=lv&&budget>=offer.price*2)return buy('warehouse')
  }
  if(totalPlots()===1&&budget>=60){visit(0);selected=0;return buy('rig-pot')}
  if(totalPlots()===2&&budget>=120&&Rig.get(0).light===0){visit(0);return buy('rig-light')}
  if(totalPlots()<4&&Rig.get(0).light===1&&budget>=60){visit(0);selected=Rig.get().pots.indexOf(false);return buy('rig-pot')}
  if(nextPress()&&lv>=nextPress().level&&budget>=nextPress().cost)return buy('press');
  if(!s.dual&&lv>=5&&budget>=5000)return buy('dual');
  if(Empire.unlockable()&&budget>=districts[s.district+1][1])return buy('claim');
  for(const id of ['radio','tapWater','speed','yield','stash']){
   if(canBuyGear(id)&&budget>=upgrades[id][2])return buy('buy-'+id)
  }
  for(const id of ['packer','waterer','crew','shop']){
   const rank=Empire.tier(id);
   if(rank===4)continue;
   const cash=s.cash;command('promote-'+id);
   if(s.cash<cash)return 4
  }
  // Work the home plot and add production space where there is demand.
  const sitesWanted=[0];
  if(fast&&s.dual)sitesWanted.push(32);
  if(lv>=5)sitesWanted.push(1);
  if(lv>=13)sitesWanted.push(2);
  if(lv>=20)sitesWanted.push(3);
  if(s.district)sitesWanted.push(s.district*4);
  for(const i of sitesWanted){
   if(!s.lots[i]){
    if(lv<Empire.gate(i)||budget<sites[i].price+1200)continue;
    visit(fast&&s.dual?32:0);return buy('lot-'+i)
   }
   const r=Rig.get(i),q=Rig.quote(r);
   if(q.n&&budget>=q.cost){visit(i);return buy('rig-fit')}
   if(r.light>0&&lv>=3&&r.uv!==2&&budget>=260){
    visit(i);return buy(Rig.load({...r,uv:2})>Rig.power(r)?'rig-box':'rig-uv2')
   }
  }
  for(const i of [0,2,1]){
   const offer=spareOffer(i);
   if(!offer)continue;
   if(s.co.spares[i]===2)return buy('merge-'+i);
   if(offer.ready&&budget>=offer.cost)return buy('spare-'+i)
  }
  return 0
 }
 function trade(){
  if(fast&&s.dual){
   // Legal stock reaches the branch after the game's ten-second truck trip.
   if(month){const duration=runShop();if(duration)return duration}
   const b=s.legal.branches[0];
   for(const id in b.stock)if(shopOffer(0,+id,true)){retailSale(0,+id,true);return 3}
   if(space(0)>=8)for(const i of [32,1,2,3]){
    const inv=s.legal.farms[i];
    for(const id in inv)if(inv[id].n>=8){
     source=i;branch=0;product=+id;shipmentSize=Math.floor(maxSend()/8)*8;sendStock();return 6
    }
   }
  }
  if(!stock())return 0;
  if(wall>=nextOrder){
   nextOrder=wall+25;
   for(const i of [2,1,0]){
    const req=request(i);
    if(s.stock[req.seed]>=req.n&&(!req.vip||brand()>=2)){command('order-'+i);return 4}
   }
  }
  for(const [index,person] of s.queue.entries()){
   for(let k=frontier;k>=0;k--){
    const id=shopSeeds[k],qty=Math.min(s.stock[id],people[person][3]);
    if(qty&&serve(index,id,qty===people[person][3]?qty:1))return 3
   }
  }
  return 0
 }
 function play(){
  while(frontier+1<shopSeeds.length&&Empire.canBuy(shopSeeds[frontier+1]))frontier++;
  if(month&&wall>=nextHobby){const duration=collections();if(duration)return duration}
  if(wall>=nextShop){const duration=shopRun();if(duration)return duration}
  const sold=trade();if(sold)return sold;
  if(s.loose.length){
   const law=!!s.loose[0].legal,queue=s.loose.filter(b=>!!b.legal===law);
   const pulls=Math.ceil(queue.reduce((n,b)=>n+b.n,0)/pressSize());
   for(let i=0;i<pulls;i++)packLoad(pressSize(),false,queue);
   endJob();return 2+pulls
  }
  if(!u.water&&s.cash>=10){command('waterbuy-'+(s.cash>=180?100:10));return 3}
  const farms=s.lots.flatMap((lot,i)=>lot&&(i<4||fast&&i===32)?[i]:[]);
  if(used()<capacity()-30){
   for(const i of farms){
    const p=s.lots[i].find(p=>p.progress>=1);
    if(!p)continue;
    if(trim(p)){endJob();return 5+Math.min(10,s.loose[0].n)}
   }
  }
  for(const i of farms){
   const lot=s.lots[i],p=lot.find(p=>p.seed!==null&&!p.water);
   if(p&&u.water){const hold=needsHold(p);water(p);endJob();return hold?2:1}
  }
  if(wall>=nextFeed&&s.cash>250){
   nextFeed=wall+50;
   for(const i of farms)if(s.lots[i].filter(p=>p.water&&!p.fed&&p.progress<1).length>=3){
    visit(i);feed(true);return 4
   }
  }
  if(used()>=capacity()*.86)return 0;
  for(const i of farms){
   const index=s.lots[i].findIndex((p,j)=>p.seed===null&&Rig.installed(j,i));
   if(index<0)continue;
   const wanted=s.planted%4===0?frontier-1:frontier;
   let elapsed=0;
   for(let k=wanted;k>=0;k--){
    const id=shopSeeds[k];
    if(!Empire.available(id)){
     if(!Empire.canBuy(id))continue;
     if(s.cash<Math.ceil(strains[id].value*.48)+1)continue;
     const ten=s.cash>=strains[id].value*12&&s.cash>=500;
     command((ten?'tenseed-':'packseed-')+id);elapsed+=3
    }
    if(!Empire.available(id))continue;
    visit(i);selected=index;
    if(!place(slots()[index],i,id))throw Error('Invalid planting');
    s.active=id;return 3+elapsed
   }
  }
  return 0
 }
 for(const [from,to] of sessions){
  if(wall<from*3600){
   save();wall=from*3600;away();recapPending=''
  }
  let pending=0;
  while(wall<to*3600){
   if(!pending)pending=wait(play());
   if(pending>0){busy++;pending--}
   step();
   if(wall%30===0){
    if(month){
     const free=capacity()-used();
     if(free<=capacity()*.15)high++;
     if(free<100&&s.lots.some(l=>l?.some(p=>p.progress>=1&&harvestSize(p)>free)))blocked++;
     mark('pressMax',pressSize()===32);mark('staffMax',employees.every(id=>Empire.tier(id)===4));
     mark('gearMax',s.co.gear.every(t=>t===4));mark('allSeeds',Empire.canBuy(shopSeeds.at(-1)));
     mark('allCards',Object.keys(s.cards.owned).length===30);mark('allMixes',s.co.discoveries===256);
     mark('allResearch',s.co.research.length===labNodes.length);mark('allSignatures',signaturesOwned()===6);
     mark('allStores',s.legal.branches.every(Boolean));mark('allProperties',s.lots.every(Boolean));
     mark('level150',playerLevel()>=150);mark('prestige',playerLevel()>=150&&s.district===7);
     mark('network',u.depots===30);mark('allEditions',s.owned.slice(seasonalStart,seasonalStart+4).every(Boolean));
     mark('expanded',s.floorData[1]?.kit[20]);mark('firstNug',s.league.goldenNugs>0);
     if(free<0)throw Error('Farm capacity exceeded')
    }
    mark('tap',s.items.tapWater);mark('legal',s.dual);mark('packer',s.items.packer);
    mark('autoWater',s.items.waterer);mark('replant',Empire.tier('crew')>=2);
    mark('clerk',s.items.shop);mark('district'+(s.district+1),true);
    if(!Number.isFinite(s.cash)||s.cash<0||u.water<0)throw Error('Invalid balance')
   }
   if(!month&&wall%3600===0&&[1,2,4,6,8,12,18,24].includes(wall/3600))timeline.push(stats())
  }
  if(month||wall%3600!==0)timeline.push(stats())
 }
 return {plan,seed,activeHours:active/3600,busyPct:Math.round(100*busy/active),milestones,timeline,end:stats()}
}
module.exports=simulate;
if(require.main===module)(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const results=[];
 const trials=Number(process.argv[2]||1);
 assert.ok(Number.isInteger(trials)&&trials>=1);
 for(const [plan,sessions] of Object.entries(plans)){
  if(process.argv[3]&&process.argv[3]!=='all'&&process.argv[3]!==plan)continue;
  const page=await browser.newPage();await page.context().setOffline(true);
  await page.goto(pathToFileURL(path.join(__dirname,'Kush County.html')).href);
  await page.waitForSelector('#loading',{state:'hidden'});
  for(let i=0;i<trials;i++){
   const r=await page.evaluate(simulate,{plan,sessions,seed:42+i*137});
   assert.equal(r.end.hours,24);assert.ok(r.end.sold>0);
   results.push(r)
  }
  const rows=results.filter(r=>r.plan===plan).map(r=>r.end);
  const range=k=>{const a=rows.map(row=>row[k]);return [Math.min(...a),Math.max(...a)]};
  console.log(plan,trials,'trials',JSON.stringify(Object.fromEntries(['level','sold','districts','seeds','press','tickets'].map(k=>[k,range(k)]))));
  await page.close()
 }
 assert.ok(results.length);
 if(process.argv[4])require('node:fs').writeFileSync(process.argv[4],JSON.stringify(results,null,2)+'\n')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
