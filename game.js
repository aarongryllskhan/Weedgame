'use strict';
const $=id=>document.getElementById(id),icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const fmt=n=>'$'+Math.floor(n).toLocaleString('en-US'),key='kush-county-v1';
const strains=[
 {name:'OG Kush',time:180,qty:4,value:12,cost:0},
 {name:'Purple Haze',time:300,qty:6,value:19,cost:240},
 {name:'Mango Blaze',time:480,qty:8,value:32,cost:960},
 {name:'Glacier Mint',time:900,qty:8,value:68,cost:3200,stars:18},
 {name:'Neon Berry',time:2700,qty:9,value:208,cost:13000,stars:130},
 {name:'Crown Gold',time:7200,qty:10,value:575,cost:42500,stars:360}
];
buildCollection(strains);addSignatures(strains);
const districts=[
 ['Dusty Acres',0,'Small Fry'],['Cactus Bend',380,'Hustler'],['Rustwater',1400,'Shot Caller'],
 ['Sunset Strip',3900,'Boss'],['Red Rock City',9200,'Kingpin'],['The Badlands',22000,'Baron'],['Crown Capital',58000,'Cartel Legend']
];
const sites=[
 {name:'Basement',cols:4,rows:2,price:0},
 {name:'Double garage',cols:5,rows:4,price:580},
 {name:'Depot warehouse',cols:8,rows:5,price:3800},
 {name:'Mega facility',cols:10,rows:8,price:16500}
];
Empire.init();
// Name, effect, purchase price and first purchase level. Ownership survives changes to these gates.
const upgrades={
 stash:['Lockers','Double your base storage for harvested buds.',320,2],
 radio:['Jukebox','Door customers arrive twice as often.',650,4],
 tapWater:['Tap watering','Water a soil pot with one tap. Still uses one water.',2500,8],
 speed:['Turbo lights','Watered crops grow 50% faster.',8500,12],
 yield:['Super soil','Two extra buds per harvest.',32000,18],
 packer:['Packer','Packs one load of loose buds per shift.',5000,10],
 waterer:['Watering hand','Waters one dry pot or refills a tank.',12000,14],
 crew:['Trimmer','Trims ripe plants. Rank 2 adds replanting.',28000,19],
 shop:['Sales clerk','Serves one door visitor. Retail managers cover the shops.',55000,23]
};
const shopGear=Object.keys(upgrades).filter(id=>!employees.includes(id));
const canBuyGear=id=>shopGear.includes(id)&&!state.items[id]&&playerLevel()>=upgrades[id][3]&&state.cash>=upgrades[id][2];
const goals=Story.goals;
const slot=(seed=null,progress=0)=>({seed,progress,water:progress>0});
const newLot=i=>Array.from({length:sites[i].cols*sites[i].rows},()=>slot());
function fresh(){
 const basement=newLot(0);
 return {path:'street',dual:false,rooms:[Rig.room(0,false,true),null,null,null],league:newLeague(),cash:0,earned:0,seconds:0,picked:0,planted:0,watered:0,sold:0,goal:0,
 lots:[basement,null,null,null],site:0,stock:[0,0,0],loose:[],owned:[true,false,false],active:0,
 tour:0,queue:[],serial:0,visits:Array(8).fill(0),nextVisit:40,
 district:0,items:{},crew:true,shop:true,waterer:true,packer:true,sound:true,quality:true,still:matchMedia('(prefers-reduced-motion: reduce)').matches,stamp:Date.now()}
}
const slots=()=>state.lots[state.site],employed=id=>state.items[id]&&state[id];
const totalPlots=()=>Rig.total();
let state=fresh(),selected=6,modal='',tab=0,now=0,lastSave=0,lastUpdate=0,drag,canSave=true,moving=-1,visitor=0,receipt=null;
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(data?.lots)state=data;
 else if(data?.slots){
 state={...fresh(),...data,tour:7,watered:data.picked,goal:0,nextVisit:data.seconds+30};
 delete state.rooms;state.lots[0]=newLot(0);data.slots.forEach((s,i)=>{state.lots[0][i]={...s,water:s.seed!==null}});
 if(data.items.plots)state.lots[1]=newLot(1);
 if(data.items.crew){state.items.packer=true;state.items.waterer=true}
 delete state.slots;state.goal=[0,3,4,5,6,8,8,9,10,11,12][data.goal]||0;
 }
 selected=Math.min(slots().length-1,state.selected??6)
}catch{canSave=false}
function prepare(){
 Rewards.reset();
 state.league??=newLeague();state.tastes??={};state.strainSales??={};state.packedTotal??=0;
 setupCompany();state.legal??=retailStart();branch=0;source=state.site;shippingNote='';
 while(state.stock.length<strains.length)state.stock.push(0);
 while(state.owned.length<strains.length)state.owned.push(false);
 for(const i of shopSeeds)if(!strains[i].cost)state.owned[i]=true;
 Rig.setup();Cards.setup();CustomerRep.setup();Empire.setup();Floor.setup();Records.setup();Story.setup();PrintHouse.setup();
 state.lots.forEach((lot,i)=>lot?.forEach(p=>{if(p.seed!==null)p.farm??=i}));
 // Preserve useful throughput for crews hired before the press had upgrades.
 state.supply.press??=state.items.packer?Math.min(5,Empire.tier('packer')+1):0;
 while(state.league.mastery.length<strains.length)state.league.mastery.push(0);
 // Preserve prices for saves above rank five under the old ten-rank system.
 if(!state.league.legacyPrice){
 state.league.legacyPrice={};
 state.league.mastery.forEach((n,i)=>{if(n>=1500)state.league.legacyPrice[i]=5+[1500,5000,15000,40000,100000].filter(k=>n>=k).length})
 }
 giveOpeningStock();calendar();Roxy.setup()
}
prepare();
function save(){
 if(Number.isFinite(state.cash))state.bank=state.cash;else state.cash=Number.isFinite(state.bank)?state.bank:0;
 state.stamp=Date.now();state.selected=selected;
 try{localStorage.setItem(key,JSON.stringify(state));canSave=true}catch{canSave=false}
}
const stock=()=>state.stock.reduce((a,b)=>a+b,0),capacity=()=>warehouseSpace()+Math.max(80,totalPlots()*10)*(state.items.stash?2+.5*tier(1):1)+20*state.rooms.reduce((n,r)=>n+(r?.layout?Build.extras('locker',r.layout).length:0),0);
const qty=i=>strains[i].qty+Empire.trait(i,0)+(state.items.yield?2+tier(2):0);
const harvestSize=p=>(qty(p.seed)+Number(p.bloom>=.75)+(p.fed?2:0)+Math.floor(state.league.levels[2]/2)+(p.rig?.bonus??0))*(p.rig?.mult??1)*(boosted('double')?2:1);
const clusters=p=>Math.min(10,harvestSize(p));
const rate=i=>Math.round(strains[i].value*(1+.12*Empire.trait(i,2))*(1+.05*state.supply.depots)*(1+state.district*.2+.04*state.league.levels[1]+.05*priceRanks(i))*prestigeBonus());
const duration=i=>strains[i].time/(1+.1*Empire.trait(i,1))/(state.items.speed?1.5+.15*tier(0):1)/(1+.03*state.league.levels[0]+(research(1)?.15:0)+(employed('waterer')?.05*ability(0):0))/(eventActive(1)?1.25:eventActive(2)?.8:1)/(boosted('speed')?2:1);
const cycleTime=p=>p.starter?5:duration(p.seed)/(p.rig?.speed??1)/Rig.profile(Rig.get(p.farm)).speed;
const income=()=>Empire.street()?([0,1,4,12,35,90,240,600][state.district]||0):0;
function burst(count=15,grand=false){
 if(state.still)return;
 const rect=$('marker').getBoundingClientRect();
 for(let i=0;i<count;i++){
 const el=document.createElement('div');
 el.className='confetti';
 const x=grand?Math.random()*innerWidth:rect.x+rect.width/2;
 const y=grand?-25:rect.bottom+innerHeight*.12;
 el.style.cssText='left:'+x+'px;top:'+y+'px;background:'+['#a2e528','#ffdc22','#f9fff1','#ff7924'][i%4];
 document.body.append(el);
 const dx=(Math.random()-.5)*(grand?280:220),dy=grand?innerHeight+100:randHeight();
 function randHeight(){return 36+Math.random()*92}
 el.animate([{transform:'scale(.3)'},{transform:'translate('+dx*.56+'px,'+(grand?dy*.36:-randHeight())+'px) rotate(190deg)',opacity:1,offset:.4},{transform:'translate('+dx+'px,'+dy+'px) rotate(430deg)',opacity:0}],{duration:(grand?1700:570)+Math.random()*470,delay:Math.random()*(grand?700:80),fill:'both'}).finished.then(()=>el.remove())
 }
}
function toast(text){
 if(simulatingAway)return;
 const list=$('popups'),t=document.createElement('div');t.className='toast';t.textContent=text;
 list.prepend(t);
 function stack(){
 const items=list.querySelectorAll('.toast');
 items.forEach((item,i)=>item.hidden=i>=5);
 let extra=list.querySelector('.overflow');
 if(items.length<=5){extra?.remove();return}
 if(!extra){extra=document.createElement('b');extra.className='overflow';list.append(extra)}
 extra.textContent='+'+(items.length-5)
 }
 stack();setTimeout(()=>{t.remove();stack()},2200)
}
function add(n){if(!Number.isFinite(n)||n<0)return;Records.track("income",n);state.cash=Math.min(Number.MAX_SAFE_INTEGER,state.cash+n);state.earned=Math.min(Number.MAX_SAFE_INTEGER,state.earned+n)}
function checkGoals(quiet=false){
 PrintHouse.tick();
 let extra=0;
 while(state.goal<goals.length){
 if(Story.paid(goals[state.goal])){state.goal++;continue}
 const [,,test,target,reward]=goals[state.goal];
 if(test(state)<target)break;
 extra+=reward;add(reward);state.goal++;
 if(state.goal%8===0)state.league.tickets+=2
 }
 if(extra&&!quiet){Feedback.pulse($('quest'));toast('Job complete • +'+fmt(extra)+(state.goal%8===0?' • +2 tickets':''));sound(state.goal%8===0?'win':'money')}
}
function durationLabel(seconds){
 const s=Math.ceil(seconds),hours=Math.floor(s/3600),minutes=Math.floor(s/60)%60;
 return [hours&&hours+' hr',minutes&&minutes+' min',s%60&&s%60+' sec'].filter(Boolean).join(' ')||'0 sec'
}
const clockLabel=sec=>Math.floor(Math.ceil(sec)/60)+':'+String(Math.ceil(sec)%60).padStart(2,'0');
const used=()=>stock()+legalCount()+4*state.co.products.length+state.loose.reduce((n,p)=>n+p.n,0);
const arrivalDelay=()=>(employed('shop')?8:state.items.radio?15:30)*(eventActive(3)?2:1);
function arrive(){
 if(!Empire.street())return;
 const roster=people.map((_,i)=>i).filter(i=>brand()||i!==8&&i!==9);
 if(roster.every(i=>state.queue.includes(i)))return;
 let i=roster[state.serial++%roster.length];
 while(state.queue.includes(i))i=roster[state.serial++%roster.length];
 state.queue.push(i);
 if(state.queue.length===1){visitor=0;state.nextVisit=state.seconds+arrivalDelay()}
}
function place(p,site=state.site,seed=state.active,repeat=false){
 if(!Rig.canPlace(p,site,seed)||!Empire.available(seed))return false;
 state.supply.seeds[seed]--;
 Object.assign(p,slot(seed));newPlant(p);p.farm=site;p.legal=state.legal.licensed[site];
 if(state.tour===1){p.starter=true;p.progress=0;state.tour=2}
 Rig.plan(state.lots[site].indexOf(p),site,p,repeat);state.planted++;Records.track("plants");return true
}
function water(p,fromTank=false){
 if(p.water||p.seed===null)return;
 if(!fromTank){if(!state.supply.water)return;state.supply.water--}
 p.water=true;state.watered++;
}
// One pull may span several harvests. Keep quality and route per harvest.
const pressTiers=[
 {size:1,level:1,cost:0},{size:2,level:3,cost:250},{size:4,level:7,cost:1600},
 {size:8,level:16,cost:35000},{size:16,level:36,cost:850000},{size:32,level:75,cost:24000000}
];
const pressSize=()=>pressTiers[state.supply.press].size;
const nextPress=()=>pressTiers[state.supply.press+1];
function pressUpgrade(){
 const next=nextPress(),size=pressSize();
 return row('Packing press • '+pouchCount(size)+' per pull',next?'Level '+next.level+' • Pack '+next.size+' pouches per pull. Your packer gets the same upgrade.':'Maximum capacity • Manual and crew',
 next?btn('Upgrade '+fmt(next.cost),'press',playerLevel()<next.level||state.cash<next.cost):'<b class="green">Max</b>')
}
function pack(batch,auto=false,count=batch.n){
 const index=state.loose.indexOf(batch);
 if(index<0||!Number.isInteger(count)||count<1||count>batch.n)return false;
 state.packedTotal+=count;
 const sealed={...batch,n:count};
 if(auto)sealed.quality=(sealed.quality??1)*(1+ability(2)*.05);
 if(sealed.legal){
 putRetail(state.legal.farms[sealed.farm],sealed.seed,count,sealed.quality??1)
 }else{
 recordBatch(sealed);state.stock[sealed.seed]+=count;
 if(!state.queue.length)arrive()
 }
 if(state.tour===4&&batch.legal){
 const q=takeRetail(state.legal.farms[batch.farm],batch.seed,count);
 putRetail(state.legal.branches[0].stock,batch.seed,count,q)
 }
 if(count===batch.n){
 state.loose.splice(index,1);gainXP(2);
 if(state.tour===4)state.tour=batch.legal?7:5
 }else batch.n-=count;
 return true
}
function packLoad(limit,auto=false,queue=state.loose){
 if(auto)state.co.staff[2]++;
 while(limit>0&&queue.length){
 const batch=queue[0],count=Math.min(limit,batch.n),whole=count===batch.n;
 if(!pack(batch,auto,count))break;
 if(whole&&queue!==state.loose)queue.shift();
 limit-=count
 }
}
const TRIM_XP=8;
function trim(p,replant=false){
 if(p.seed===null||p.progress<1||used()+harvestSize(p)>capacity())return;
 const repeat=p.repeat&&!replant;
 if(replant&&employed('crew'))state.co.staff[1]++;else if(!repeat)state.co.manualTrims++;
 gainXP(TRIM_XP);
 const farm=p.farm??state.lots.findIndex(lot=>lot?.includes(p));
 const batch={farm,legal:p.legal,seed:p.seed,n:harvestSize(p),quality:qualityValue(p)*(replant&&employed('crew')?1+ability(1)*.05:1)};trimRank(p.seed);
 if(p.starter&&state.tour===3)state.tour=4;
 state.loose.push(batch);state.picked++;Records.track("harvests");Records.track("buds",batch.n);
 delete p.rig;delete p.bloom;delete p.repeat;delete p.starter;delete p.fed;delete p.grade;delete p.mutant;delete p.legal;delete p.farm;Object.assign(p,slot());
 if(replant&&Empire.tier('crew')>=2||repeat)place(p,farm,batch.seed,!!repeat);
 return batch
}
const pouchCount=n=>n+' '+(n===1?'pouch':'pouches');
function wantsVariety(key,id){
 const last=state.tastes[key];
 return last?.id===id&&last.times>=2+Number(key.slice(1))%3
}
function recordStrain(id,n,key){
 if(!strains[id])return;
 if(key){const last=state.tastes[key];state.tastes[key]={id,times:last?.id===id?last.times+1:1}}
 Empire.recordSale(id,n)
}
function offer(person,i,n=CustomerRep.order(person)){
 const fav=people[person][2],size=CustomerRep.order(person);
 if(wantsVariety('d'+person,i)||!Number.isInteger(n)||n<1||n>size||!(state.stock[i]>=n))return null;
 const loyalty=Math.min(state.visits[person],5),tip=CustomerRep.match(CustomerRep.door(person),[i],'d'+person)?CustomerRep.bonus('d'+person):0;
 return {n,amount:Math.round(n*rate(i)*(state.co.quality[i]??1)*(1+(i===fav?.2:0)+loyalty*.03+((person===8||person===9)?.55:0)+tip/100+(employed('shop')?.05*ability(3):0)))}
}
function serve(index,i,count,manual=false){
 const person=state.queue[index];if(person===undefined)return;
 const sale=offer(person,i,count);
 if(!sale)return;
 const {n,amount}=sale,key='d'+person;
 const q=manual?CustomerRep.suggestion(key,CustomerRep.door(person),i):null;
 if(manual&&!q)return;
 if(q&&!CustomerRep.approve(q)){
 const mood=CustomerRep.resolve(key,q,false);
 state.queue.splice(index,1);visitor=0;
 return {person,seed:i,mood,declined:true}
 }
 if(people[person][2]===i)state.league.favourites++;
 state.co.rep+=eventActive(0)?2:1;gainXP(8);
 const mood=q?CustomerRep.resolve(key,q,true):CustomerRep.doorResult(person,i);
 recordStrain(i,n,'d'+person);state.stock[i]-=n;state.sold+=n;Records.sale(amount);add(amount);state.visits[person]++;
 state.queue.splice(index,1);visitor=0;
 if(state.tour===5)state.tour=6;
 return {person,n,amount,seed:i,mood}
}
function advance(dt){
 const prev=state.seconds;state.seconds+=dt;
 tickBusiness();tickRetail(prev);Floor.tick(prev);Rig.refill();Workshop.tick();
 const ticks=Math.floor(state.seconds)-Math.floor(prev);
 if(ticks)add(ticks*income());
 if(state.seconds>=state.nextVisit&&state.tour>=5){
 arrive();state.nextVisit=state.seconds+arrivalDelay()
 }
 for(const lot of state.lots)if(lot)for(const p of lot){
 if(p.seed===null||p===Bench.target)continue;
 if(p.water&&p.progress<1){
 const delta=Math.min(1-p.progress,dt/cycleTime(p));
 if(Rig.get(p.farm)?.uv===3)p.bloom=(p.bloom||0)+delta;
 p.progress+=delta
 }
 if(p.starter&&p.progress>=1&&state.tour===2)state.tour=3;
 if(p.progress>=1&&p.repeat&&!employed('crew'))trim(p,false)
 }
 Empire.team(prev);
 if(state.supply.pickup&&employed('shop')&&Math.floor(prev/30)!==Math.floor(state.seconds/30)&&stock()>=capacity()*.8)sellSurplus(true);
 if(Empire.street()&&employed('shop')&&!['sell','studio','orders','workshop','accessories','flstock'].includes(modal)&&(stock()||state.co.products.length||Workshop.amount(state.floorData[0]))&&Empire.shift('shop')){
 if(!state.queue.length)arrive();
 state.co.staff[3]++;if(state.co.products.length){tinSale(0);return}
 if(!stock()){Workshop.sale(0,Workshop.list(state.floorData[0])[0]);return}
 for(const [k,person] of state.queue.entries()){
 const fav=people[person][2];
 const i=offer(person,fav,1)?fav:state.stock.findIndex((n,i)=>n&&offer(person,i,1));
 if(i>=0){serve(k,i,CustomerRep.batch(person,state.stock[i]));return}
 }
 state.co.staff[3]--;
 if(Workshop.amount(state.floorData[0]))Workshop.sale(0,Workshop.list(state.floorData[0])[0])
 }
}
let recapPending='',simulatingAway=false;
function away(){
 calendar();let elapsed=Math.min(research(5)?28800:3600,(Date.now()-state.stamp)/1000);
 const duration=elapsed,before=state.cash,oldLevel=playerLevel();
 const stats=()=>[state.watered,state.picked,state.planted,state.packedTotal,state.sold,state.co.staff[3],badgeCount(),Object.values(state.floorData).reduce((n,f)=>n+f.sales,0),state.supply.cleared||0];
 const prior=stats();
 simulatingAway=true;Floor.recap(true);
 const start=state.stamp;
 while(elapsed>0){
 const step=Math.min(1,elapsed);elapsed-=step;
 Records.replay(start+Math.round((duration-elapsed)*1000));advance(step);PrintHouse.tick()
 }
 Records.replay(null);
 checkGoals(true);
 Floor.recap(false);simulatingAway=false;
 if((duration>=60||duration>=10&&stats().some((v,i)=>v>prior[i]))&&state.tour===7){
 const labels=['Plants watered','Harvests trimmed','Seeds planted','Pouches sealed','Items sold','Door orders served','Strain badges earned','Shop checkouts','Of items sold • surplus pouches'];
 const jobs=stats().map((n,i)=>n-prior[i]),loyal=CustomerRep.takeNews();
 recapPending=spread(clockLabel(duration)+' away','+'+fmt(state.cash-before))+
 '<p>Across all properties, including automatic equipment</p>'+
 (loyal.length?row('New loyal customers • '+loyal.join(', '),'One card pack and one boost ticket each','+'+loyal.length,'crown'):'')+
 (playerLevel()>oldLevel?row('Reached level '+playerLevel(),'Boost tickets earned from levels','+'+(playerLevel()-oldLevel)):'')+
 jobs.map((v,i)=>v?row(labels[i],'','<b class="green">+'+v+'</b>'):'').join('')+
 (!jobs.some(Boolean)?'<p>No jobs completed. Check your crew, seeds, water and available storage.</p>':'')+
 row('Ready to trim',state.supply.water+' water left',state.lots.flat().filter(p=>p?.progress>=1).length)+btn('Back to work','close',false,'wide')
 }
 save()
}
function enterFarm(i){
 state.site=i;selected=Math.max(0,Rig.get().pots.findIndex(Boolean));moving=-1;Yard.reset()
}
function move(by){
 selected=(selected+slots().length+by)%slots().length;
 Yard.reset();sound('click');update()
}
function relocate(a,b){
 const lot=slots();moving=-1;
 if(!lot[a]||!lot[b]||a===b||lot[a].seed===null)return;
 if(!Rig.installed(b)||Rig.rack(a)||Rig.rack(b)){toast('Move between installed soil pots');return}
 [lot[a],lot[b]]=[lot[b],lot[a]];selected=b;
 sound('grow');toast('Plant moved');save();update()
}
function endJob(msg,cue='grow'){
 const bonus=tasksToTicket()===1;
 state.league.manual++;
 if(bonus){state.league.tickets++;toast('Hands-on bonus • +1 boost ticket!')}
 if(cue)sound(cue);
 toast(msg);checkGoals();save();update()
}
function bagJob(){
 if(Bench.active)return;
 const batches=state.loose.filter(b=>!!b.legal===Empire.licensed());
 if(!batches.length)return;
 const firstLegal=state.tour===4&&state.path==='legal';
 const n=batches.reduce((s,b)=>s+b.n,0);
 Bench.open('bag',batches,n,()=>{
 endJob('Packed '+pouchCount(n));
 if(firstLegal)Floor.show(1);else if(state.tour===5)openPanel('sell')
 })
}
function action(direct=false){
 if(Care.active){Care.stop();return}
 if(!state.path||Bench.active||modal)return;
 if(moving>=0){relocate(moving,selected);return}
 const p=slots()[selected];
 if(state.tour===0){nextGuide();return}
 if(state.tour===1&&p.seed!==null){toast('Pick a spot on the floor');return}
 if([2,3].includes(state.tour)&&!p.starter){selected=slots().findIndex(q=>q.starter);update();return}
 if(state.tour===2&&p.water)return;
 if(state.tour===4){bagJob();return}
 if(state.tour===5){openPanel('sell');return}
 if(direct!==true&&p.seed===null&&stashLedger().roomLoose){bagJob();return}
 if(state.tour===1&&!Rig.installed(selected)&&totalPlots()===1){const r=Rig.get();r.pots[r.pots.indexOf(true)]=false;r.pots[selected]=true}
 if(!Rig.installed(selected)){openPanel('plot');return}
 if(p.seed===null&&state.tour>=7){Empire.choose();return}
 if(p.seed===null){
 if(!place(p)){toast('Use the same strain in linked pots');openPanel('rig');return}
 Feedback.sprout(p);sound('grow');checkGoals();save();update();

 }else if(!p.water)startWater(p);
 else if(p.progress>=1){
 if(used()+harvestSize(p)>capacity()){openPanel('stash');toast('Free '+(used()+harvestSize(p)-capacity())+' storage spaces before trimming');return}
 Bench.open('trim',p,clusters(p),origin=>{
 const level=playerLevel(),progress=levelProgress(level);
 const batch=trim(p,employed('crew'));if(!batch)return;
 Rewards.harvest(origin,level,progress);
 endJob('Trimmed '+batch.n+' buds',null);
 Yard.deliver('buds',batch.n,batch.seed,selected)
 })
 }else openPanel('plant')
}
const holdMs=1000;
const needsHold=p=>p.starter||!state.items.tapWater;
let watering=null;
function beginWaterHold(index,input){
 const p=slots()[index];
 if(Care.active||!p||p.seed===null||p.water||!needsHold(p)||Rig.rack(index)||!state.supply.water||
    viewing||modal||moving>=0||Build.active||Bench.active||Floor.active||
    !(state.tour===7||state.tour===2&&p.starter))return false;
 if(watering)return true;
 selected=index;
 watering={p,input,start:performance.now(),cancel:Yard.pour(index)};
 update();return true
}
function cancelWater(){
 if(!watering)return;
 watering.cancel();watering=null
}
function checkWaterHold(){
 if(!watering)return;
 const {p}=watering;
 if(p!==slots()[selected]||p.water||p.seed===null||!state.supply.water||modal||viewing||Bench.active||Build.active||Floor.active||moving>=0)return cancelWater();
 if(performance.now()-watering.start<holdMs)return;
 watering=null;drag=null;
 water(p);Feedback.sprout(p);endJob(p.starter?'Watered!':'Watered • '+clockLabel(cycleTime(p)),'water')
}
function startWater(p){
 if(Rig.rack(selected)){openPanel('rig');command('tab-1');return}
 if(!state.supply.water){openPanel('shop');toast('Buy water first');return}
 if(p.water||p.seed===null)return;
 if(needsHold(p)){toast('Hold to water');return}
 water(p);Feedback.sprout(p);Yard.pour(selected);endJob('Watered • '+clockLabel(cycleTime(p)),'water')
}
function nextGuide(){
 if(state.tour===0){state.tour=1;selected=6}
 else if(state.tour===6)state.tour=7;
 else if(state.tour===1){selected=Rig.get().pots.indexOf(true);action()}
 else action();
 save();update()
}
let shown=-1;
function guide(){
 const step=state.tour;
 const growing=step===2&&slots().find(p=>p.starter&&p.water);
 if(growing)put('continue',clockLabel((1-growing.progress)*cycleTime(growing)));
 const phase=growing?'growing':step;
 if(shown===phase)return;
 shown=phase;$('guide').hidden=step>=7;
 $('continue').disabled=!!growing;
 $('game').classList.toggle('guided',step<7);
 $('game').classList.toggle('intro',step===0);
 if(step>=7)return;
 put('guideStep','Step '+(step+1)+' / '+(state.path==='legal'?5:7));
 const lines=[
 ['I’m Roxy. Let’s grow your first plant, pack the buds into pouches and sell one at the door.','Let’s grow'],
 ['Tap a floor square to place your free pot. I’ll plant the first seed for you.','Place it for me'],
 growing?['Watch it grow! Your first plant takes five seconds. Wait for the gold outline.',$('continue').textContent]:
 ['Blue drops mean thirsty. Hold the plant or the button for one second to use 1 water.','Hold to water'],
 ['Gold means ready! Tap or swipe to trim. Right-drag to turn, or hold one finger and swipe with a second.','Trim'],
 ['One bud fills one pouch. Tap Pack, then slide the green handle right or hold it down. Release and repeat.','Pack'],
 ['Ziggy wants one pouch. Sell him one and keep the rest for later.','Meet Ziggy'],
 ['Your first sale! Reuse the empty pot for free. Tap Jobs for your next goal and cash reward.','Got it']
 ];
 if(state.path==='legal'){lines[0][0]='I’m Roxy. This studio supplies The Green Door. Your first shipment is on me. Then you’ll choose which shops to supply.';lines[4][0]='Pull the green handle to pack each bud separately. I’ll deliver these to The Green Door. Follow the checkout prompts there.'}
 const [line,btn]=lines[step];put('line',line);put('continue',btn);$('skip').hidden=step===6;
 
}
function plotStatus(p){
 return p.seed===null?'Plant here':!p.water?p.rig?.mode!=null?'Refill tank':needsHold(p)?'Hold to water':'Tap to water':p.progress>=1?'Ready!':clockLabel((1-p.progress)*cycleTime(p))+' • '+Math.floor(p.progress*100)+'%'
}
function put(id,value){if($(id).textContent!==String(value))$(id).textContent=value}
const compactValue=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1});
let previousLevel;
function announceShopLevel(level){
 if(state.tour===7)Roxy.unlock(level);
 if(level>previousLevel&&state.tour===7){
 const id=Object.keys(upgrades).find(k=>!state.items[k]&&upgrades[k][3]===level);
 const item=id?upgrades[id][0]:nextPress()?.level===level?'Packing press':'';
 if(item&&!Roxy.introduced(level))toast('Level '+level+' • '+item+' in Shop → '+(employees.includes(id)?'Crew':'Gear'))
 }
 previousLevel=level
}
function availableJobs(){return allJobs().filter(j=>!j.claimed&&progressOf(j)>=j.n).length}
function update(){
 $('game').classList.toggle('quiet',state.still);
 Floor.hud();calendar();
 $('menuButton').classList.toggle('pending',availableJobs()>0||eventActive(state.co.event));
 const s=state,p=slots()[selected],next=districts[s.district+1];
 const ledger=stashLedger(),small=innerWidth<700||innerWidth<innerHeight;
 const cash=Rewards.balance;
 put('money',cash>=(small?10000:1000000)?'$'+compactValue.format(cash):fmt(cash));
 put('buds',compactValue.format(ledger.roomLoose));
 const seeds=Object.values(s.supply.seeds).reduce((n,q)=>n+q,0);
 $('bagsLeft').classList.toggle('nearFull',used()>=capacity()*.85);
 for(const [id,value] of [['waterLeft',s.supply.water],['seedsLeft',seeds],['bagsLeft',ledger.roomPacked]]){
 put(id,compactValue.format(value));$(id).classList.toggle('empty',value===0)
 }
 put('tradeName',Empire.licensed()?'Stores':'Sell');
 const tradeIcon=$('tradeIcon').firstChild,logo=Empire.licensed()?'#store':'#bag';
 if(tradeIcon.getAttribute('href')!==logo)tradeIcon.setAttribute('href',logo);
 put('capacity',ledger.roomLoose===1?' bud':' buds');
 $('quest').classList.toggle('complete',!!state.printHouse.job?.done);
 const level=playerLevel();
 announceShopLevel(level);
 Rewards.hud(level);
 if(viewing){
 put('deskMoney',fmt(s.cash));put('deskStock',ledger.roomLoose+' loose '+(ledger.roomLoose===1?'bud':'buds')+' • '+ledger.roomPacked+(ledger.roomPacked===1?' pouch':' pouches'));
 $('deskPack').hidden=!ledger.roomLoose;$('deskSend').hidden=!ledger.farms
 }
 const empty=p.seed===null,ready=p.progress>=1,here=slots();
 const room=sites[s.site],wings=room.wings?.length;
 const roomLabel=room.parent!=null?room.name.split(' • ').slice(1).join(' • '):Empire.siteName(s.site);
 const extra=wings?' +'+wings+(wings===1?' wing':' wings'):'';
 const route=s.site>0&&s.site!==Empire.second&&s.dual?Empire.licensed()?' • Legal':' • Underground':'';
 put('property',roomLabel+extra+route);
 $('location').title=roomLabel+extra+route+' • Visit or buy properties';
 put('filled',here.filter(q=>q.seed!==null).length+'/'+Rig.fitted(Rig.get())+' pots');
 put('strain',moving>=0?'Pick a spot':empty?'Choose seed':(p.mutant?'★ ':'')+strains[p.seed].name);
 put('status',moving>=0?'Tap to move':ready?'Ready • Trim':plotStatus(p));$('status').style.background=ready?'var(--green)':'var(--yellow)';
 $('game').classList.toggle('watering',!!watering);
 if(watering?.p===p){
 const pct=Math.min(100,Math.floor((performance.now()-watering.start)*100/holdMs));
 $('game').style.setProperty('--pour',pct+'%');put('status','Watering • '+pct+'%');
 $('status').style.background='linear-gradient(to right,#59deff '+pct+'%,#fff6db '+pct+'%)'
 }
 put('verb',moving>=0?'Move':empty&&ledger.roomLoose?'Pack':empty?'Plant':!p.water?'Water':ready?'Trim':'Inspect');
 const iconId=empty&&ledger.roomLoose?'bag':empty?'leaf':!p.water?'drop':ready?'cut':'house';
 $('actionIcon').firstChild.setAttribute('href','#'+iconId);
 $('action').title=empty&&ledger.roomLoose?'Pack trimmed buds':plotStatus(p);
 if(!Rig.installed(selected)&&state.tour>=7&&moving<0){
 put('strain','Empty plot '+(selected+1));put('status','Add a pot');
 if(!ledger.roomLoose){put('verb','Add pot');$('actionIcon').firstChild.setAttribute('href','#gear')}
 }
 if(p.seed!==null&&!p.water&&Rig.rack(selected))put('verb','Refill tank');
 else if(!empty&&!p.water&&needsHold(p)&&moving<0)put('verb','Hold to water');
 if(s.tour===4){put('strain','Pack harvest');put('status',pouchCount(ledger.roomLoose))}
 if(s.tour===5){put('strain','First sale');put('status','Answer the door')}
 $('marker').classList.toggle('vacantPot',empty&&s.tour>=7&&moving<0);
 const v=s.queue[0],button=$('visitor');button.hidden=v===undefined||s.tour<5||Empire.licensed()||Floor.active;
 if(!button.hidden&&button.dataset.key!==s.queue.join()){
 button.dataset.key=s.queue.join();
 const count=s.queue.length;
 button.innerHTML='<button data-guest="0" aria-label="'+count+' at the door • Serve '+people[v][0]+'">'+portrait(v>=8?v+1:v)+'<b>'+count+'</b></button>'
 }
 guide();
 Care.hud();
 const goal=goals[s.goal];
 $('quest').title=goal?goal[1]+' • '+Math.min(goal[2](s),goal[3])+' / '+goal[3]:'County legend'
}
const btn=(label,cmd,disabled=false,style='')=>'<button class="price '+style+'" data-cmd="'+cmd+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const filterButton=(label,cmd,active,locked=false)=>'<button class="tab '+(active?'':'off')+'" aria-pressed="'+active+'" data-cmd="'+cmd+'" '+(locked&&!active?'disabled':'')+'>'+label+'</button>';
const row=(title,sub,button,pic='')=>'<div class="row">'+(pic?icon(pic):'')+'<div>'+title+'<small>'+sub+'</small></div>'+button+'</div>';
const spread=(a,b)=>'<div class="spread"><h2>'+a+'</h2><h2 class="green">'+b+'</h2></div>';
function shop(){
 let html=spread('Level '+playerLevel(),fmt(state.cash));
 html+='<div class="tabs">'+['Seeds','Gear','Crew'].map((t,i)=>'<button class="tab '+(tab===i?'':'off')+'" data-cmd="tab-'+i+'">'+t+'</button>').join('')+'<button class="tab off" data-cmd="go-cards">Cards</button></div>';
 if(tab===0)return html+Empire.supply();
 if(tab===2)return html+Empire.crew();
 html+=pressUpgrade();
 for(const id of shopGear){
 const [name,desc,price,level]=upgrades[id],has=state.items[id];
 html+=row(name+(!has&&playerLevel()<level?' • Level '+level:''),desc,
 btn(has?'Owned':'Buy '+fmt(price),'buy-'+id,!canBuyGear(id)))
 }
 return html+btn('Manage pots, lights & hydro','equip',false,'wide')+feedOptions()
}
function places(){return Empire.places()}
function work(){return Empire.grow()}
let adBusy=false;
const hasAd=()=>typeof window.showGrowthAd==='function';
async function reward(k){
 if(adBusy||!hasAd()||boosted(k))return;
 const owner=state;
 adBusy=true;
 try{
 if(await window.showGrowthAd(k)===true&&state===owner&&!boosted(k))startBoost(k)
 }catch{toast('Ad unavailable')}finally{adBusy=false}
}
let alternatives=false;
function sellPanel(){
 if(receipt){
 const {person:i,amount,n}=receipt;
 const response=CustomerRep.doorReaction(receipt);
 if(receipt.declined)return response+'<p>No sale. You kept your pouches.</p>'+btn(state.queue.length?'Next customer':'Back to work',state.queue.length?'another':'close',false,'wide');
 return response+row(receipt.item?'Sold '+receipt.item:receipt.seed===undefined?'Sold one collector tin':'Sold '+pouchCount(n)+' of '+strains[receipt.seed].name,pouchCount(stock())+' left in stock','<h2 id="salePaid" class="green">+'+fmt(amount)+'</h2>')+Empire.milestone(receipt.seed)+btn(state.queue.length?'Next customer':'Back to work',state.queue.length?'another':'close',false,'wide')
 }
 let html=spread('Underground',pouchCount(stock()));
 if(!state.queue.length)return html+(stock()||state.co.products.length||Workshop.amount(state.floorData[0])?'<p>No one is at the door. Next visitor in about '+Math.max(1,Math.ceil(state.nextVisit-state.seconds))+' seconds.</p>':'<p>Trim a plant and pack the buds into pouches to attract a customer.</p>')+(stashLedger().roomLoose&&!Empire.licensed()?btn('Pack loose buds','pack',false,'wide'):btn('Open Grow','work',false,'wide'));
 const i=state.queue[visitor]??state.queue[0],[name,role,fav,,first,again]=people[i],size=CustomerRep.order(i);
 html+='<div class="tabs guests">'+state.queue.map((v,k)=>'<button class="tab '+(visitor===k?'':'off')+'" data-cmd="visitor-'+k+'">'+people[v][0]+'</button>').join('')+'</div>';
 const want=CustomerRep.door(i),merch=state.floorData[0];
 const rawMissing=want<0?!state.stock.some((n,id)=>n&&!wantsVariety('d'+i,id)):!state.stock[want];
 const missing=rawMissing&&!CustomerRep.match(want,[state.co.products[0]?.seed,...Workshop.list(merch)],'d'+i);
 html+='<div class="meeting">'+portrait(i>=8?i+1:i,missing)+'<div><h2>'+name+'</h2><small>'+role+(CustomerRep.loyal('d'+i)?' • Double order':'')+'</small>“'+(missing?'You’re out? I was hoping for '+CustomerRep.label(want)+'.':state.visits[i]?again:first)+'”</div></div>';
 html+='<div class="notice">Wants '+pouchCount(size)+'<span>'+(wantsVariety('d'+i,fav)?'A different strain':strains[fav].name+' • Pays 20% extra')+'</span></div>';
 html+=CustomerRep.meter('d'+i);
 if(!CustomerRep.loyal('d'+i)&&CustomerRep.score('d'+i)>=90)html+='<p class="loyalHint">100 respect unlocks double orders, a card pack and a boost ticket.</p>';
 const picks=[],matches=[];
 for(const [j,have] of state.stock.entries()){
 if(!have)continue;
 const single=offer(i,j,1);if(!single)continue;
 const q=CustomerRep.suggestion('d'+i,want,j);
 const batch=CustomerRep.batch(i,have);
 const full=batch>1&&offer(i,j,batch);
 const verb=q.direct?'Sell':'Offer';
 const controls=btn(verb+' 1 for '+fmt(single.amount),'deal-'+j)+(full?btn(verb+' '+full.n+' for '+fmt(full.amount),'multi-'+j):'');
 if(q.direct)matches.push(CustomerRep.offerRow(j,{...q,reason:pouchCount(have)+' in stock'},controls));
 else if(state.tour===7)picks.push({id:j,q,controls})
 }
 html+=matches.join('');
 if(picks.length){
 const expanded=alternatives||!matches.length;
 if(matches.length){
 if(expanded)html=spread(name,CustomerRep.label(want)+' requested')+CustomerRep.meter('d'+i)+
 btn('‹ Back to original order','alternatives',false,'wide backOrder');
 else html+=btn('Offer another strain • '+picks.length,'alternatives',false,'wide')
 }
 if(expanded)html+='<p>One offer per visit. If they decline, they leave and you keep your stock.</p>'+
 picks.sort((a,b)=>b.q.chance-a.q.chance).map(({id,q,controls})=>CustomerRep.offerRow(id,q,controls)).join('')
 }else if(stock()&&!matches.length)html+='<p>They want a change. Pack a different strain to make an offer.</p>';
 for(const id of Workshop.list(merch))html+=row(Workshop.titleFor(id),Workshop.count(merch,id)+' ready'+(CustomerRep.match(want,[id],'d'+i)?' • Matches request':' • Substitute, −5 rep'),btn('Sell 1 for '+fmt(CustomerRep.doorPrice(i,id,merch.work.products[id].price)),'goods-'+id));
 const tin=state.co.products[0];
 if(tin)html+=btn('Sell '+strains[tin.seed].name+' tin • '+fmt(CustomerRep.doorPrice(i,tin.seed,tin.price))+(CustomerRep.match(want,[tin.seed],'d'+i)?' • Match':' • −5 rep'),'tin',false,'wide');
 if(!stock()&&!state.co.products.length&&!Workshop.amount(merch))html+='<p>No stock packed yet.</p>';
 if(missing&&state.tour===7)html+=btn('Turn away '+name+' • −5 rep','decline-'+i,false,'wide');
 if(!Empire.licensed()&&stashLedger().roomLoose)html+=btn('Pack more pouches','pack',false,'wide');
 return html
}
function countyMap(d){
 const regions=[
 '3,46 16,6 97,3 86,66 54,83 6,72',
 '6,72 54,83 86,66 112,83 110,126 21,126',
 '97,3 158,5 170,50 148,77 112,83 86,66',
 '112,83 148,77 170,50 220,74 223,126 110,126',
 '158,5 273,5 258,52 220,74 170,50',
 '273,5 338,5 367,60 298,73 258,52',
 '220,74 258,52 298,73 367,60 354,126 223,126',
 '386,24 417,18 443,44 437,86 403,105 379,83 375,54'
 ];
 const pins=[[47,42],[71,101],[126,41],[166,99],[216,34],[302,37],[283,97],[410,59]];
 let out='<svg class="county" viewBox="0 0 446 130" aria-label="County territory map">';
 regions.forEach((points,i)=>out+='<polygon points="'+points+'" fill="'+(i<=d?'#78bd3a':i===d+1?'#ffcf1c':'#51475b')+'" stroke="#12121a" stroke-width="4" stroke-linejoin="round"/>');
 out+='<ellipse cx="410" cy="59" rx="20" ry="49" fill="none" stroke="#b98ffa" stroke-width="3" transform="rotate(54 410 59)"/><polyline points="'+pins.map(p=>p.join(',')).join(' ')+'" stroke="#1f172a" stroke-width="3" fill="none" stroke-dasharray="5 4"/>';
 pins.forEach(([x,y],i)=>out+='<circle cx="'+x+'" cy="'+y+'" r="15" fill="#191520"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" fill="'+(i<=d?'#adf542':i===d+1?'#ffda22':'#e3daca')+'">'+(i+1)+'</text>');
 return out+'</svg>'
}
function cartel(){return Empire.map()}
function helpPanel(){
 const law=Empire.legal(),street=Empire.street();
 let h=btn('Roxy’s walkthroughs','go-lessons',false,'wide')+Empire.nextStep()+row('Your next job','Tap Jobs to see your next goal. Finish it to earn cash automatically.',btn('Story jobs','go-goals'))+title('From seed to sale');
 h+=row('1 • Choose a pot','Tap an empty pot to plant for free. Grow → Plant All costs 1 Golden Nug per use. Earn one through the weekly League challenge.',btn('Supplies','go-shop'));
 h+=row('2 • Grow','Hold a dry plant for one second. The tutorial plant grows in five seconds. From level '+upgrades.tapWater[3]+', buy Tap watering for '+fmt(upgrades.tapWater[2])+' in Shop → Gear. Buy seeds and water in Shop.',btn('Grow','work'));
 h+=row('Care shortcuts','Tap the drop or scissors by the room name to find the next plant. Buy fertiliser in Shop and drag Feed across growing plants. Each takes one dose.',btn('Shop','go-shop'));
 h+=row('3 • Trim and pack','Swipe over ripe buds to cut them. Choose Grow → Pack. Slide or hold the handle, then release and repeat. One bud makes one pouch.',btn('Storage','go-stash'));
 if(!law)h+=row('Open The Green Door',Empire.requirement()+' • Includes a legal grow room and 4 free pouches from Roxy.',btn('Empire','go-cartel'));
 if(law)h+=row('Supply your store','Tap the leaf counter, then Send stock. Pick the destination and quantity. In the store, use Inventory → Fill, open the shop and tap a shopper at the till.',btn('Stores','go-legal'))+
 row('Run a dispensary','Tap the store name to switch shops. Use Inventory to stock shelves, buy accessories or make products. Build shelves adds display slots. Scan items to finish faster or upgrade both tills in Manage. Tap cash for receipts.',btn('Visit','go-floor'));
 h+=row('Customer reputation','Each customer starts at 50. Matches earn 10 rep. Reach 100 for larger orders, a card pack and a boost ticket. See Stats → Customer loyalty. Offer another strain to see approval odds and the rep at stake. Every 10 above 50 adds a 2% tip on matches.',btn('Customers',Empire.licensed()?'go-legal':'go-sell'));
 h+=row('Business and shop reputation','Business rep unlocks VIP orders. Shop rep unlocks new stores. Earn 1 shop rep per checkout or 3 per bulk sale.',btn('Business','go-hq'))+title('Unlock more options')+row('Timed jobs','From level 3, earn stamps in the Print House. Spend them on new menu colours.',btn('Print House','go-print'))+
 row('Mixing desk','From level 8, pair seed cards and choose bonuses. The first five trims of each mix earn more trait points.',btn('Mixing desk','go-genes'));
 if(street)h+=row('Door sales','Tap a visitor to see their request. Sell one pouch or the requested quantity.',btn('Sell','go-sell'));
 return h+title('Space & equipment')+
 row('Add pots','Tap a bare square for a $60 pot. The starter lamp covers two. Tap Power on the wall to add UV rails. Each rail lights four pots.',btn('Power & lights','equip'))+
 row('Expand a room','Tap the property name to buy more growing space. Build moves furniture, pots and lamps. Save to pay for your changes.',btn('Properties','places'))+
 row('Hydro & cycles','From level 11, link two empty neighbouring pots to share water. Choose Cycles to trade longer growing times for larger harvests.',btn('Pots & hydro','hydro'))+
 title('Work smarter')+
 row('Press & watering','Seal more per pull from level 3. Tap watering unlocks at level 8. Buy both in Shop → Gear.',btn('Gear','shopgear'))+
 row('Hire a crew','From level 10, hire a packer. Later hires water, trim and sell at the door. Promotions shorten shifts.',btn('View crew','crew'))+
 row('Weekly rewards','Claim three daily jobs on five days and finish the weekly contract to earn a Golden Nug for Plant All.',btn('League','league'))+
 row('Business','Today lists sales and production options. Upgrades lets you improve equipment, research and decor.',btn('Business','go-hq'))+
 row('Collection','Mix seeds, view your badges, open trading cards or claim achievement rewards.',btn('Collection','go-collection'))+
 row('Empire','Check the sales and level targets for the next district, then buy new properties.',btn('Empire','go-cartel'))+
 '<p>Drag the floor to pan. Pinch or scroll to zoom. Drag a plant onto another equipped pot to move it. Tap the room name for properties.</p>'
}
function settings(){
 return spread('All-time earnings',fmt(state.earned))+
 btn('How to play • Roxy’s guide','go-help',false,'wide')+
 Roxy.setting()+
 '<p>Drag the floor to pan. Pinch or scroll to zoom. Tap an empty part of the room to reset the view.</p>'+
 (matchMedia('(pointer:fine)').matches?'<p>A / D select. E tends. M moves. W finds a dry plant, T finds a harvest and F toggles Feed. R resets the view. 1 Shop • 2 Sell • 3 Empire • 4 Properties • 5 Grow.</p>':'')+
 row('Sound effects',state.sound?'Playing':'Muted',btn(state.sound?'Mute':'Enable sound','toggle-sound'))+
 row('Graphics',state.quality?'High quality':'Low quality',btn(state.quality?'Use low':'Use high','toggle-quality'))+
 row('Motion',state.still?'Reduced motion':'Full motion',btn(state.still?'Restore motion':'Reduce motion','toggle-still'))+
 '<p>'+(canSave?'Progress saves automatically in this browser.':'Storage unavailable. Progress lasts for this session only.')+'</p>'+btn('Start over…','reset',false,'danger')
}
function gameMenu(){
 const s=state,goal=goals[s.goal],jobs=availableJobs();
 const boosts=['speed','double'].filter(boosted).map(k=>(k==='speed'?'Speed ':'Yield ')+clockLabel(remaining(k)));
 const tile=(id,label,pic,page,detail='')=>'<button id="'+id+'" data-cmd="go-'+page+'">'+icon(pic)+label+(detail?'<small>'+detail+'</small>':'')+'</button>';
 const progress=goal?goal[1]+' • '+Math.min(goal[2](s),goal[3])+' / '+goal[3]:'All jobs complete';
 return '<div class="menuProfile">'+icon('leaf')+'Level '+playerLevel()+' • '+districts[s.district][2]+
 '<button id="audio" aria-label="'+(s.sound?'Mute sound':'Enable sound')+'" data-cmd="toggle-sound">'+icon(s.sound?'speaker':'mute')+'</button></div>'+
 '<button class="menuJob" data-cmd="go-goals">'+icon('jobsIcon')+'<span>'+(goal?'Job '+(s.goal+1)+' • '+goal[0]:'County legend')+'<small>'+progress+'</small></span>'+icon('arrow')+'</button>'+
 '<div class="menuGrid">'+tile('hq','Business','store','hq',eventActive(s.co.event)?businessEvents[s.co.event][0]:'')+
 tile('collection','Collection','album','collection')+
 tile('league','League','sun','league',(jobs?jobs+' ready • ':'')+s.league.goldenNugs+' Golden Nug'+(s.league.goldenNugs===1?'':'s'))+
 tile('reports','Stats','chart','reports')+tile('howTo','Guide','helpIcon','help')+tile('settings','Settings','gear','settings')+'</div>'+
 (boosts.length?btn(boosts.join(' • '),'boosts',false,'wide'):'')
}
const panels={loyalty:['Customer loyalty',CustomerRep.panel],menu:['Kush County',gameMenu],help:['How to play',helpPanel],display:['Card display',Showcase.panel],delivery:['Send stock',deliveryPanel],cards:['Trading cards',Cards.panel],reports:['Statistics',Records.panel],stash:['Storage',stashPage],plot:['Add a pot',Empire.plot],plant:['Plant details',Empire.plant],sow:['Choose seeds',Empire.sowMenu],workshop:['Make products',Workshop.panel],accessories:['Accessories',Workshop.accessories],rig:['Grow equipment',Rig.info],...Floor.panels,...enterprisePanels,legal:['Dispensaries',retailPanel],league:['County league',leaguePanel],places:['Properties',places],work:['Grow room',work],recap:['Welcome back!',()=>recapPending],shop:['Supply shop',shop],sell:['Door customers',sellPanel],cartel:['Empire map',cartel],goals:['Story jobs',Story.panel],print:['Print House',PrintHouse.panel],settings:['Settings',settings],
 lessons:['Roxy’s walkthroughs',Roxy.menu],
 reset:['New game',()=>'<h2>Erase your game?</h2><p>Starting over permanently removes this save and all its progress.</p>'+btn('Keep playing','back')+' '+btn('Erase save','erase',false,'danger')],
 win:['County legend!',()=>'<div class="notice">'+icon('crown')+' 8 districts controlled</div><h2>You own Kush County!</h2><p>Orion Station is open. Your final story jobs await. Find cosmic seeds under Shop → Special.</p>'+row('Total sold',state.picked+' harvests',state.sold+' items')+btn('Final jobs','go-goals',false,'wide')+btn('Keep growing','close',false,'wide')]};
let lastHTML='',cashPending=0,viewing=false;
function menuSale(amount,cmd){
 const origin=cmd?document.querySelector('[data-cmd="'+cmd+'"]')?.getBoundingClientRect():null;
 if(!Floor.active&&cmd!=='surplus')cashPending+=amount;
 Rewards.sale(amount,origin)
}
function showReceipt(sale){
 if(!sale)return;
 receipt=sale;lastHTML='';
 Rewards.react(sale.mood);
 $('content').scrollTop=0;
 if(sale.amount)menuSale(sale.amount)
}
function deskMode(on){viewing=on;Yard.viewDesk(on);$('deskInfo').hidden=!on;$('game').classList.toggle('inspecting',on);update()}
function drawPanel(){
 const inCollection=['genes','book','badges','rivals','cards'].includes(modal);
 const back=inCollection?btn('Back to Collection','go-collection',false,'wide'):modal in enterprisePanels&&!['hq','collection'].includes(modal)?btn('Back to Business','go-hq',false,'wide'):'';
 const html=panels[modal][1]()+back;
 if(lastHTML===html)return;
 const focus=document.activeElement?.dataset.cmd,scroll=$('content').scrollTop;
 if(lastHTML && $('content').matches(':active'))return;
 if(lastHTML&&['makeSeed','shipFrom','shipSeed','parentA','parentB'].includes(document.activeElement?.id)&&document.activeElement.matches(':open'))return;
 Booster.stop();
 $('content').innerHTML=html;lastHTML=html;
 if($('unseal'))Booster.mount($('unseal'));
 $('content').scrollTop=scroll;
 if(focus)$('content').querySelector('[data-cmd="'+focus+'"]')?.focus({preventScroll:true})
}
function openPanel(id,guest=0){
 if(Care.active)Care.stop();
 if(!state.path)return;
 if(id==='display')Showcase.start();
 if(id==='places')Empire.home();
 if(id in Floor.panels&&!Floor.active)id=Empire.legal()?'legal':'cartel';
 if(!Empire.street()&&['sell','orders','studio'].includes(id)){id='legal';branch=state.legal.last}
 if(['workshop','accessories'].includes(id)&&!Floor.active&&Empire.licensed())Floor.show();
 if(id==='legal'&&!Empire.legal())id='cartel';
 if(id==='legal'){branch=state.legal.last;shippingNote=''}
 const section=id==='hq'?(['staff','gear','research','decor','prestige'].includes(modal)?1:0):0;
 if(Bench.active||(state.tour<7&&id!=='sell'))return;
 moving=-1;
 if(id==='sell')Rewards.endSale();
 alternatives=false;receipt=null;visitor=Number.isInteger(guest)?guest:0;modal=id;tab=section;lastHTML='';put('heading',panels[id][0]);$('overlay').hidden=false;
 drawPanel();$('content').scrollTop=0;$('close').focus({preventScroll:true});sound('click')
}
function closePanel(){if(modal==='recap')recapPending='';Booster.stop();if(cashPending){Yard.deliver('cash',Math.ceil(cashPending/40),0,selected);cashPending=0}if(state.tour===6)shown=-1;modal='';receipt=null;$('overlay').hidden=true;sound('click');update()}
function purchase(price){if(!Number.isFinite(price)||price<0||state.cash<price)return false;Records.track("spent",price);state.cash-=price;sound('money');return true}
function command(cmd){
 const [what,id]=cmd.split('-'),n=Number(id);
 if(what==='build'){Build.start();return}
 if(what.startsWith('fl')){Floor.command(what,n);return}
 switch(what){
 case 'lesson':Roxy.choose(id);return;
 case 'print':PrintHouse.act(id);break;
 case 'card':Cards.act(id);break;
 case 'case':Showcase.act(id);break;
 case 'report':Records.act(id);break;
 case 'mk':Workshop.act(id);break;
 case 'goods':showReceipt(Workshop.sale(visitor,n));break;
 case 'rig':Rig.change(id);break;
 case 'equip':openPanel('rig');return;
 case 'shopgear':openPanel('shop');command('tab-1');return;
 case 'hydro':openPanel('rig');command('tab-1');return;
 case 'job':claimJob(n);break;
 case 'lab':labUpgrade(n);break;
 case 'use':useTicket(id);break;
 case 'ad':reward(id);break;
 case 'feed':feed(id==='all');break;
 case 'boosts':openPanel('league');tab=2;drawPanel();return;
 case 'tab':tab=n;$('content').scrollTop=0;sound('click');break;
 case 'alternatives':alternatives=!alternatives;$('content').scrollTop=0;break;
 case 'visitor':if(!receipt&&state.queue[n]!=null){visitor=n;alternatives=false}break;
 case 'multi':case 'deal':
 if(modal==='sell'&&!receipt&&state.queue[visitor]!=null){
 const count=what==='deal'?1:CustomerRep.batch(state.queue[visitor],state.stock[n]);
 if(what==='deal'||count>1)showReceipt(serve(visitor,n,count,true))
 }
 break;
 case 'decline':
 if(modal!=='sell'||state.tour!==7||receipt||state.queue[visitor]!==n)break;
 CustomerRep.change('d'+n,false);state.queue.splice(visitor,1);visitor=0;sound('no');break;
 case 'another':Rewards.endSale();alternatives=false;receipt=null;visitor=0;break;
 case 'lot':Empire.visit(n);break;
 case 'places':openPanel('places');return;
 case 'work':openPanel('work');return;
 case 'crew':openPanel('shop');tab=2;drawPanel();return;
 case 'pot':if(slots()[n]){selected=n;closePanel();action(true)}return;
 case 'spot':selected=n;Yard.reset();break;
 case 'move':moving=selected;closePanel();toast('Tap a destination');break;
 case 'tend':closePanel();action(true);return;
 case 'pack':closePanel();bagJob();return;
 case 'press':{
 const next=nextPress();
 if(!next||playerLevel()<next.level||!purchase(next.cost))return;
 state.supply.press++;toast('Press upgraded • '+pressSize()+' per pull');break
 }
 case 'fill':Empire.choose(true);return;
 case 'league':openPanel('league');return;
 case 'seed':openPanel('shop');return;
 case 'buy':
 if(!canBuyGear(id)||!purchase(upgrades[id][2]))return;
 state.items[id]=true;toast(upgrades[id][0]+' unlocked!');
 if(id==='radio')state.nextVisit=Math.min(state.nextVisit,state.seconds+arrivalDelay());break;
 case 'toggle':
 state[id]=!state[id];if(id==='quality')Yard.quality(state.quality?1:.69);
 sound('click');break;
 case 'claim':{
 const next=districts[state.district+1];if(!next||!Empire.unlockable()||!purchase(next[1]))return;
 state.district++;burst(state.district===6?100:35,true);toast(next[0]+' claimed!');sound('win');
 if(state.district===7)openPanel('win');break
 }
 case 'reset':openPanel('reset');return;
 case 'back':openPanel('settings');return;
 case 'erase':$('popups').replaceChildren();document.querySelectorAll('.confetti').forEach(el=>el.remove());state=fresh();prepare();selected=6;moving=-1;shown=-1;Yard.quality(1);Yard.reset();closePanel();break;
 case 'close':closePanel();return;
 default:Empire.command(what,id,n);businessAction(what,id,n);legalAction(what,id,n)
 }
 checkGoals();save();update();if(modal)drawPanel()
}

function bind(){
 Care.bind();Floor.bind();Build.bind();Booster.bind($('content'));
 $('mentor').innerHTML=portrait(8);$('continue').onclick=nextGuide;
 Roxy.bind();
 $('skip').onclick=()=>{cancelWater();state.tour=7;for(const p of slots())if(!p.water)delete p.starter;save();update()};
 $('leave').onclick=()=>{Bench.close();update()};
 $('breakdown').onclick=()=>{deskMode(false);openPanel('stash')};
 $('breakdown').title='View inventory by location';$('deskExit').onclick=()=>deskMode(false);
 $('deskSend').onclick=()=>{deskMode(false);delivery(state.site,state.legal.last)};
 $('deskPack').onclick=()=>{deskMode(false);bagJob()};
 $('visitor').onclick=e=>{const b=e.target.closest('[data-guest]');if(b)openPanel('sell',Number(b.dataset.guest))};
 document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openPanel(b.dataset.open==='sell'&&Empire.licensed()?'legal':b.dataset.open));
 document.querySelectorAll('[data-supply]').forEach(b=>b.onclick=()=>openPanel(b.dataset.supply));

 $('close').onclick=closePanel;$('overlay').onclick=e=>{if(e.target===$('overlay'))closePanel()};
 $('content').oninput=e=>{
 if(e.target.id==='quantity'){
 shipmentSize=Number(e.target.value);
 const button=$('content').querySelector('[data-cmd="dispatch"]');
 if(button)button.textContent='Send '+shipmentSize+' to '+stores[branch].name
 }
 };
 $('content').onchange=e=>{
 if(e.target.id==='makeSeed')Workshop.ensure(state.floorData[Floor.index]).seed=Number(e.target.value);
 if(e.target.id==='shipFrom'){source=Number(e.target.value);shipmentSize=1}
 if(e.target.id==='shipSeed'){product=Number(e.target.value);shipmentSize=1}
 if(e.target.id==='parentA')parentA=Number(e.target.value);
 if(e.target.id==='parentB')parentB=Number(e.target.value);
 drawPanel()
 };
 $('content').onclick=e=>{const b=e.target.closest('[data-cmd]');if(b&&!b.disabled)command(b.dataset.cmd)};
 $('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
 $('action').onclick=()=>action();
 $('marker').onclick=()=>action(true);
 // Consume the click following a hold so release cannot inspect or trim the crop.
 const waterButtons=[$('continue'),$('marker'),$('action')];
 for(const button of waterButtons){
 const click=button.onclick;
 let held=false;
 button.onpointerdown=e=>{
 held=e.button===0&&beginWaterHold(selected,e.pointerId);
 if(held)button.setPointerCapture(e.pointerId)
 };
 button.onclick=e=>{if(!held||!e.detail)click(e);held=false}
 }
 addEventListener('pointerdown',e=>{if(watering&&watering.input!==e.pointerId)cancelWater()},true);
 addEventListener('pointerup',e=>{if(watering?.input===e.pointerId){checkWaterHold();cancelWater()}},true);
 for(const type of ['pointercancel','lostpointercapture'])addEventListener(type,e=>{
 if(watering?.input===e.pointerId)cancelWater()
 },true);
 addEventListener('blur',()=>{cancelWater();drag=null});
 addEventListener('keyup',e=>{if(watering?.input===e.code){checkWaterHold();cancelWater()}});
 const yard=$('yard'),touches=new Map();
 let pinch=0;
 const distance=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 yard.onpointerdown=e=>{
 if(e.pointerType==='touch'&&!Floor.active&&!viewing&&!Bench.active){
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size>=2){drag=null;moving=-1;pinch=distance();return}
 }
 if(!viewing&&state.tour>=7&&Showcase.hit(e.clientX,e.clientY)){openPanel('display');return}
 if(Floor.active){Floor.tap(e.clientX,e.clientY);return}
 if(Yard.skipFlight())return;
 const hit=Yard.hit(e.clientX,e.clientY);
 if(e.button===0)beginWaterHold(hit,e.pointerId);
 drag={x:e.clientX,y:e.clientY,start:e.clientX,top:e.clientY,moved:false,source:slots()[hit]?.seed!=null?hit:-1};yard.setPointerCapture(e.pointerId)
 };
 yard.onpointermove=e=>{
 if(Floor.active||Care.active)return;
 if(touches.has(e.pointerId)){
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size>=2){const d=distance();Yard.zoom((pinch-d)/Math.min(innerHeight,innerWidth));pinch=d;return}
 }
 const hit=Yard.hit(e.clientX,e.clientY,drag?.moved&&drag.source>=0);
 Yard.hover(hit);
 if(drag){
 if(Math.hypot(e.clientX-drag.start,e.clientY-drag.top)>7)drag.moved=true;
 if(drag.moved){
 cancelWater();
 if(drag.source===-1)Yard.pan(drag.x-e.clientX,drag.y-e.clientY);
 else{selected=drag.source;moving=selected}
 }
 drag.x=e.clientX;drag.y=e.clientY;yard.style.cursor='grabbing'
 }else yard.style.cursor=hit<0&&!Yard.onMeter(e.clientX,e.clientY)?'grab':'pointer'
 };
 yard.onpointerup=e=>{
 touches.delete(e.pointerId);
 if(!drag)return;
 const hit=Yard.hit(e.clientX,e.clientY,drag.moved&&drag.source>=0),{moved,source}=drag;drag=null;
 if(moved){if(source>=0)relocate(source,hit);return}
 if(viewing){deskMode(false);return}
 if(state.tour===7&&moving<0&&hit<0&&Yard.onMeter(e.clientX,e.clientY)){openPanel('rig');return}
 if(state.tour===7&&moving<0&&hit<0&&Yard.onDesk(e.clientX,e.clientY)){deskMode(true);return}
 if(hit<0){moving=-1;Yard.reset();return}
 if(moving>=0){relocate(moving,hit);return}
 selected=hit;
 action(true)
 };
 yard.onpointercancel=e=>{touches.delete(e.pointerId);drag=null;moving=-1};
 yard.onpointerleave=()=>Yard.hover(-1);
 yard.onwheel=e=>{e.preventDefault();if(Bench.active||Floor.active)return;Yard.zoom(Math.sign(e.deltaY)*.06)};
 addEventListener('keydown',e=>{
 if(!state.path||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 const k=e.key.toLowerCase();
 if((k==='e'||(k===' '||k==='enter')&&waterButtons.includes(e.target))&&beginWaterHold(selected,e.code)){
 e.preventDefault();return
 }
 if(Bench.active){if(k==='escape')Bench.close();if(k==='arrowleft')Yard.turn(-1);if(k==='arrowright')Yard.turn(1);return}
 if(Floor.active&&!modal){if(k==='escape'||k==='6')Floor.hide();return}
 if(viewing){deskMode(false);return}
 if(!modal&&k==='6'){Floor.show();return}
 if(!modal&&state.tour<7){if(k==='escape')$('skip').click();else if(k==='e')nextGuide();return}
 if(!modal&&k==='m'&&slots()[selected].seed!==null){moving=selected;toast('Pick a destination');return}
 if(!modal&&k==='escape'&&moving>=0){moving=-1;return}
 if(modal){
 if(k==='escape')closePanel();
 if(k==='tab'){
 const a=[...$('panel').querySelectorAll('button:enabled')],last=a.at(-1);
 if(e.shiftKey&&document.activeElement===a[0]){last.focus();e.preventDefault()}
 else if(!e.shiftKey&&document.activeElement===last){a[0].focus();e.preventDefault()}
 }
 return
 }
 if(k==='a'||k==='arrowleft')move(-1);
 if(k==='d'||k==='arrowright')move(1);
 if(k==='e')action();
 if(k==='r')Yard.reset();
 if(['1','2','3','4','5','escape'].includes(k))openPanel({'1':'shop','2':Empire.licensed()?'legal':'sell','3':'cartel','4':'places','5':'work','escape':'settings'}[k])
 });
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelWater();save()}else {if(!Build.active)away();last=performance.now()}})
}
let last=0;
function frame(t){
 requestAnimationFrame(frame);if(document.hidden)return;
 const dt=Math.min(2,Math.max(0,(t-last)/1000));last=t;
 if(!Build.active){advance(dt);if(!state.still)now+=dt}
 checkWaterHold();
 Rewards.frame(t);
 if(t-lastUpdate>110){
 lastUpdate=t;
 if(!Build.active){checkGoals();update();if(modal)drawPanel()}
 Roxy.sync()
 }
 if(t-lastSave>2000){save();lastSave=t}
 if(Bench.active)return;
 if(recapPending&&!modal&&!Build.active&&state.tour===7)openPanel('recap');
 if(Floor.active){Floor.render(dt);return}
 const pt=Yard.render(state,selected,now,dt,state.still,sites[state.site]);
 const marker=$('marker');marker.disabled=state.tour<2||moving>=0;
 marker.hidden=Care.active||state.tour<2||!pt.visible||pt.x<0||pt.x>innerWidth;
 const x=innerWidth<680?Math.max(62,Math.min(innerWidth-62,pt.x)):pt.x;
 marker.style.left=x+'px';marker.lastElementChild.style.transform='translateX('+(pt.x-x)+'px)';marker.style.top=(pt.y-3)+'px'
}
async function start(){
 await document.fonts.load('48px Bangers');await document.fonts.ready;
 Yard.init();if(!state.quality)Yard.quality(.69);
 away();update();bind();$('loading').hidden=true;last=performance.now();frame(last)
}
start().catch(err=>{console.error(err);$('loading').querySelector('small').textContent='Unable to load the 3D room. Use a WebGL-enabled browser.'});
