'use strict';
// Stable IDs appended after the original catalogue, including seasonal editions.
const signatures=[
 ['Copper Finch',90,2,30,0,'Rae’s favourite'],
 ['Velvet Comet',250,4,48,1,'Serve Rae twice'],
 ['Lime Carousel',350,6,50,2,'Serve Sol twice'],
 ['Inkfall',560,6,86,3,'Serve Dev twice'],
 ['Coral Static',820,8,104,4,'Serve Mika twice'],
 ['Halo Mint',1100,9,135,5,'Ring up 10 multi-item baskets']
];
let finch;
function addSignatures(list){
 finch=list.length;
 const original=list.find(s=>s.hybrid&&s.name==='Velvet Comet');if(original)original.name='Velvet Meteor';
 signatures.forEach(([name,time,qty,value,rarity,clue],i)=>list.push({name,time,qty,value,rarity,clue,look:30+i}))
}
const regulars=[
 ['Rae','Record shop owner','Got a Finch for my listening party?',0],
 ['Sol','Bike courier','Quick stop. What’s your best price?',2],
 ['Mika','Illustrator','Something for my next sketch, please.',4],
 ['Dev','Night porter','Just getting off shift. Surprise me.',3],
 ['Paz','Set designer','I want the brightest label here.',1],['Rue','Florist','Anything with a gold seal?',5],['Dex','Skater','Something small for the trip.',2],['Ida','Drummer','Show me your latest drop.',3],['Lux','Stargazer','What landed today?',4],['Bex','Barber','Got my usual?',1],['Zorp','Lunar pilot','One pouch for orbit, please.',0],['Vega','Comet racer','Do you stock Saturn Silk?',2]
];
const fittings=[
 ['Long display',60,'Adds two display slots on Fresh Picks.'],
 ['Runner • Kit',180,'Choose Auto refill in Inventory. Kit keeps that item stocked from the back room.'],
 ['Second till',160,'Add a checkout. Hire a cashier to open it.'],
 ['Cashier • Nia',220,'Staff the second lane during every shift.'],
 ['Window spotlight',120,'Feature a strain for Mika’s collector bonus of 25%.'],
 ['Vinyl lounge',80,'Plum walls and an illuminated record wall.'],
 ['Mint express',80,'Mint panels, gold trim and racing stripes.'],
 ['Botanical club',110,'Midnight blue panels and a plant gallery.'],
 ['Island rack',280,'Adds four display slots. Requires the long display.'],
 ['East wing',15000,'Adds 8 display slots and storage for 200 flower pouches.'],['Flagship annex',650000,'Adds 8 display slots and storage for 800 flower pouches.'],
 ['Neon rails',380,'Turquoise and pink wall lighting.'],['Tour posters',630,'Limited edition prints above the shelves.'],['Festival lights',1850,'A canopy of coloured bulbs.'],['Hi-fi stacks',4600,'Two gold-coned vintage speakers.']
];
for(let i=0;i<6;i++)fittings.push([(i%2?'Right':'Left')+' section '+(1+(i>>1)),[2500,9500,40000][i>>1],'7 × 3 floor tiles • +30 flower pouches of storage']);
const Floor=(()=>{
 const included=id=>Math.min(3,Math.max(0,id-1));
 const depth=(f,side)=>included(f.id)+[15,17,19].filter(i=>f.kit[i+side]).length;
 function expand(f){
 let h=spread(titleOf(f),fmt(state.cash))+'<p>Preview a section, then buy it to add 7 × 3 tiles and 30 flower pouches of storage. Place furniture with Build.</p><div class="floorPlan"><b>Original shop</b>';
 for(let n=15;n<=20;n++){
 const [name,cost]=fittings[n],locked=n>=17&&!f.kit[n-2];
 h+=btn(name+'<small>'+(f.kit[n]?'Owned':locked?'Buy the section above first':'Preview '+fmt(cost))+'</small>','flbuy-'+n,locked||f.kit[n],f.kit[n]?'built':'')
 }
 return h+'</div>'+btn('Manage shop','go-fldesign',false,'wide')
 }
 let offerUid,active=-1,follow=0,unseen=0,away=false,draft=-1;
 const fresh=id=>({id,open:false,next:0,seq:0,stock:[],guests:[],kit:[],theme:0,runner:null,feature:null,
  visits:regulars.map(()=>0),sales:0,revenue:0,miss:0,lost:0,receipts:[],bundles:0,trip:null,
  samples:id===0?2:0,serial:0,stamps:{},journal:regulars.map(()=>[])});
 // Keep pack as the first visible item for legacy saves and the 3D hand pose.
 const basket=g=>g.pack?[g.pack,...(g.extras||[])]:[];
 const held=f=>f.guests.flatMap(basket);
 const names=ids=>Array.from(new Set(ids),id=>{
 const n=ids.filter(x=>x===id).length;
 return Workshop.titleFor(id)+(n>1?' × '+n:'')
 }).join(' + ');
 function setup(){
 active=-1;follow=0;
 state.floorData??={0:fresh(0)};
 // Floor zero now holds only the underground workshop. Return each reservation once.
 const old=state.floorData[0]??=fresh(0);
 if(!old.retired){
 for(const pack of [...old.stock,old.trip?.pack,...held(old)])if(pack)release(old,pack);
 old.stock=[];old.trip=null;old.guests=[];old.open=false;old.rush=null;old.samples=0;old.retired=true;
 if(old.kit.some(Boolean)||old.layout||state.displays?.shop0){
 const shop=state.floorData[1]??=fresh(1);
 old.kit.forEach((on,i)=>{if(on)shop.kit[i]=true});
 if(!shop.theme)shop.theme=old.theme;
 if(!shop.layout)shop.layout=old.layout;
 else for(const item of old.layout?.items||[])shop.layout.items.push({...item,stored:true,k:'item'+(++shop.layout.serial)});
 if(state.displays?.shop0)state.displays.shop1??=state.displays.shop0
 }
 }
 state.floorStamps??={};for(const f of Object.values(state.floorData))while(f.visits.length<regulars.length){f.visits.push(0);f.journal.push([])}
 for(const f of Object.values(state.floorData)){
 if(f.rush){f.open=!!f.rush.wasOpen;delete f.rush}
 f.bundles??=0
 }
 state.owned[finch]=true;
 $('game').classList.remove('onFloor')
 }
 const current=()=>state.floorData[active];
 // One speed upgrade covers both lanes. Cadence scales so fast tills also help unattended stores.
 const tills=[
 {name:'Manual till',seconds:8,gap:14},
 {name:'Barcode reader',seconds:6,gap:10,cost:350},
 {name:'Quick pay',seconds:4,gap:7,cost:2400},
 {name:'Smart scanner',seconds:2,gap:4,cost:18000},
 {name:'Express lane',seconds:1,gap:2,cost:125000}
 ];
 const till=f=>tills[f.tillLevel||0];
 const service=f=>till(f).seconds;
 function scan(f,uid){
 const g=f.guests.find(v=>v.uid===uid&&v.phase==='pay');
 if(!g||draft>=0||modal||Build.active)return;
 g.scanned=(g.scanned||0)+1;
 if(g.scanned>=basket(g).length)pay(f,g,state.seconds);
 else{sound('scan');Feedback.pulse($('scanName'))}
 hud();checkGoals();save()
 }
 function receipt(f){
 const g=f.guests.find(v=>v.phase==='pay');
 const el=$('scanItem');
 el.hidden=!g||draft>=0;
 if(el.hidden)return;
 const items=basket(g),i=g.scanned||0;
 el.dataset.uid=g.uid;
 put('scanGuest',regulars[g.who][0]+' • '+CustomerRep.score('s'+g.who)+' rep • '+(i+1)+' / '+items.length+' • '+fmt(g.price));
 put('scanName','Scan '+Workshop.titleFor(items[i].id));
 put('scanTotal','Auto '+Math.max(1,Math.ceil(service(f)-state.seconds+g.since))+'s');
 $('scanFill').style.transform='scaleX('+Math.min(1,(state.seconds-g.since)/service(f))+')'
 }
 const titleOf=f=>stores[f.id-1].name;
 const accessible=id=>id>0&&Empire.legal()&&state.legal.license&&!!state.legal.branches[id-1];
 const baseSize=f=>2+(f.kit[0]?2:0)+(f.kit[8]?4:0)+(f.kit[9]?8:0)+(f.kit[10]?8:0);
 const rackSize=f=>Math.ceil(branchLimit(f.id-1,f)/4);
 const size=(f,l=f.layout)=>baseSize(f)+(l?Build.extras('display',l).length*2+Build.extras('cases',l).length*rackSize(f):0);
 // Shoppers take their purchase off display. Only a runner reserves a vacant slot.
 const count=f=>f?f.stock.length+(f.trip?1:0):0;
 const inStore=id=>{
 const f=state.floorData[id];if(!f)return 0;
 return [...f.stock,f.trip?.pack,...held(f)].filter(p=>p&&p.id<1000).length
 };
 function amount(f,id){
 if(id===9000)return state.cards.packs-Number(Booster.reserved());
 if(id>=1000)return Workshop.count(f,id);
 return f.id?(state.legal.branches[f.id-1].stock[id]?.n||0):state.stock[id]+(id===finch?f.samples:0)
 }
 function getPack(f,id){
 if(!amount(f,id)||count(f)>=size(f))return;
 if(id===9000){state.cards.packs--;return {id,goods:195,no:++f.serial}}
 if(id>=1000)return {id,goods:Workshop.take(f,id),no:++f.serial};
 let q=1,sample=false;
 if(f.id)q=takeRetail(state.legal.branches[f.id-1].stock,id,1);
 else if(id===finch&&f.samples){f.samples--;sample=true}
 else{state.stock[id]--;q=state.co.quality[id]??1}
 return {id,q,sample,no:++f.serial}
 }
 function release(f,p){
 if(p.id===9000){state.cards.packs++;return}
 if(p.goods){Workshop.put(f,p.id,1,p.goods);return}
 if(f.id)putRetail(state.legal.branches[f.id-1].stock,p.id,1,p.q);
 else if(p.sample)f.samples++;
 else{
 const n=state.stock[p.id];
 state.co.quality[p.id]=((state.co.quality[p.id]??1)*n+p.q)/(n+1);
 state.stock[p.id]++
 }
 }
 function price(f,p){
 return p.goods??(p.sample?30:Math.round(f.id?unitRetail(f.id-1,p.id,p.q):rate(p.id)*p.q))
 }
 function pick(f,g){
 const fav=g.want??CustomerRep.shop(g.who);
 const sorted=f.stock.map((p,i)=>({p,i,money:price(f,p)})).filter(({p})=>!wantsVariety('s'+g.who,p.id)).sort((a,b)=>a.money-b.money);
 if(!sorted.length)return;
 const best=sorted[0].money;
 let winner;
 for(const choice of sorted){
 const {p,money}=choice;
 const favourite=CustomerRep.match(fav,[p.id],'s'+g.who),featured=f.feature===p.id&&f.kit[4],cheap=money===best;
 const score=(favourite?20:0)+(featured?(g.who===2?6:1):0)+(cheap?(g.who===1?7:1):0);
 if(!winner||score>winner.score)winner={...choice,score,why:g.who===1&&cheap?'Best price':featured&&g.who===2?'Collector pick':favourite?'Favourite':cheap?'Good value':'Window pick',bonus:featured&&g.who===2}
 }
 return winner
 }
 function shopBasket(f,g,choice){
 const {p,i,why,bonus}=choice;
 f.stock.splice(i,1);g.pack=p;g.extras=[];g.why=why;

 // Save one choice per shopper already browsing. Regulars on a bigger
 // trip can take a second item, or a third at an expanded display.
 const reserve=f.guests.filter(v=>v!==g&&['enter','browse'].includes(v.phase)).length;
 const usual=size(f)>=8&&g.uid%3===1?3:g.uid%2?2:1;
 const limit=usual+Number(CustomerRep.loyal('s'+g.who));
 while(1+g.extras.length<limit&&f.stock.length>reserve){
 const next=pick(f,g);if(!next)break;
 f.stock.splice(next.i,1);g.extras.push(next.p)
 }
 const gift=basket(g).every(p=>p.id<5000||p.id===9000)&&Workshop.addOn(f,g.who);
 if(gift){g.extras.push(gift);g.why+=' • '+gift.percent+'% pairing'}
 Object.assign(g,quoteBasket(f,g,basket(g),bonus))
 }
 function quoteBasket(f,g,items,featured){
 const gift=items.find(p=>p.percent);
 let subtotal=items.reduce((sum,p,i)=>sum+(p.percent?0:Math.round(price(f,p)*(i===0&&featured?1.25:1))),0);
 const tip=gift?Math.round(subtotal*gift.percent/100):0;
 subtotal+=tip+(gift?.goods||0);
 const matched=CustomerRep.match(g.want,items.map(p=>p.id),'s'+g.who);
 const loyalTip=matched?Math.round(subtotal*CustomerRep.bonus('s'+g.who)/100):0;
 return {matched,tip,loyalTip,price:subtotal+loyalTip}
 }
 // Swaps use a single flower pouch from this branch. Never touch incoming or reserved inventory.
 function choices(f,g,preview=false){
 if(!g||g.phase!=='ready'||g.want==null)return [];
 const items=basket(g),key='s'+g.who;
 let slot=items.findIndex(p=>p.id===g.want);
 if(slot<0)slot=items.findIndex(p=>p.id<1000);
 if(slot<0)return [];
 const stock=state.legal.branches[f.id-1].stock,byId=new Map();
 for(const p of f.stock)if(p.id<1000&&!byId.has(p.id))byId.set(p.id,p);
 for(const k in stock)if(stock[k].n&&!byId.has(+k))byId.set(+k,{id:+k,q:stock[k].q});
 const offers=[];
 for(const [id,p] of byId){
 if(id===items[slot].id)continue;
 const q=CustomerRep.suggestion(key,g.want,id);if(!q)continue;
 if(preview)return [q];
 const next=items.slice();next[slot]=p;
 const quote=quoteBasket(f,g,next,g.who===2&&f.feature===next[0].id&&f.kit[4]);
 offers.push({id,q,p,slot,old:items[slot],quote})
 }
 return offers.sort((a,b)=>b.q.chance-a.q.chance)
 }
 function waiting(f){return f.guests.find(g=>g.uid===offerUid&&g.phase==='ready')}
 function offerPanel(){
 const f=current(),g=waiting(f),offers=choices(f,g);
 if(!offers.length)return '<p>No other pouches are available for this order.</p>'+btn('Back to store','close',false,'wide');
 return spread(regulars[g.who][0],fmt(g.price)+' basket')+CustomerRep.meter('s'+g.who)+
 '<p>Wants '+CustomerRep.label(g.want)+'. Replace one '+strains[offers[0].old.id].name+' pouch and scan the new basket. If they decline, they leave and you keep all the stock.</p>'+
 offers.map(({id,q,quote})=>CustomerRep.offerRow(id,q,btn('Offer • '+fmt(quote.price)+' basket','floffer-'+id))).join('')+
 btn('Keep original basket','close',false,'wide')
 }
 function suggest(f,id){
 if(modal!=='flsuggest')return;
 const g=waiting(f),choice=choices(f,g).find(v=>v.id===id);
 if(!choice)return;
 const {q,p,slot,old,quote}=choice,key='s'+g.who;
 if(!CustomerRep.approve(q)){
 g.mood=CustomerRep.resolve(key,q,false);leave(f,g,'Offer declined',state.seconds);
 closePanel();Rewards.react(g.mood,g,id);return
 }
 const index=f.stock.indexOf(p);
 if(index>=0)f.stock[index]=old;
 else{
 p.q=takeRetail(state.legal.branches[f.id-1].stock,id,1);p.no=++f.serial;
 release(f,old)
 }
 if(slot===0)g.pack=p;else g.extras[slot-1]=p;
 Object.assign(g,quote);
 g.offerRep=q.win;g.why='Accepted '+strains[id].name;
 closePanel();checkout(g.uid);Rewards.react(null,g,id)
 }
 function remember(f,g,line){
 const a=f.journal[g.who];a.unshift(line);a.length=Math.min(a.length,3)
 }
 function unlock(id){
 if(state.owned[id])return;
 state.owned[id]=true;
 if(!away)toast('New seeds • '+strains[id].name)
 }
 function pay(f,g,at){
 const {pack:p,who,lane}=g;
 const total=g.price;
 f.visits[who]++;f.sales++;f.revenue+=total;
 if(f.id){
 const b=state.legal.branches[f.id-1];
 b.orders++;b.sales+=total;state.legal.rep++;state.legal.revenue+=total
 }
 const ids=basket(g).map(p=>p.id);
 // Repeated orders count by visit, even when buying multiple pouches.
 let first=true;
 for(const id of ids){
 if(id<1000){recordStrain(id,1,first?'s'+who:undefined);first=false}
 const stamp=state.floorStamps[id]??={paid:0,people:0};
 stamp.paid++;stamp.people|=1<<who
 }
 state.sold+=ids.length;state.co.rep++;gainXP(8);Records.sale(total,!!f.id);add(total);
 if(ids.length>1&&++f.bundles>=10)unlock(finch+5);
 // Old in-flight orders have no stored request and settle without a surprise penalty.
 if(g.offerRep!=null){
 g.mood=CustomerRep.change('s'+who,true,g.offerRep);g.mood.offer=true
 }else if(g.matched!==undefined)g.mood=CustomerRep.change('s'+who,g.matched);
 const sale={at,date:Records.today(),who,lane,total,id:p.id,ids,mood:g.mood,want:g.want,loyalTip:g.loyalTip,tip:g.tip||0,no:p.no,why:g.why};
 f.receipts.unshift(sale);f.receipts.length=Math.min(12,f.receipts.length);
 remember(f,g,names(ids)+' • '+fmt(total));
 if(who<4&&f.visits[who]>=2)unlock(finch+[1,2,4,3][who]);
 if(active===f.id&&!away){
 if(!modal&&draft<0)Rewards.sale(total,Yard.tillPoint(lane));
 if((g.mood?.offer||g.mood?.unlocked)&&!modal&&draft<0)Rewards.react(g.mood,g);
 else if(g.mood)toast(regulars[who][0]+' • '+CustomerRep.result(g.mood))
 }
 g.sold=p.id;g.pack=null;g.extras=[];g.phase='leave';g.since=at
 }
 function arrive(f,at){
 if(f.guests.length>=9){f.lost++;return}
 const seq=f.seq++,who=CustomerRep.arrival(seq);
 f.guests.push({uid:seq+1,who,want:CustomerRep.shop(who),phase:'enter',since:at,side:seq%2,lane:-1,reason:''})
 }
 function leave(f,g,reason,at){
 for(const p of basket(g)){
 if(!p.percent&&count(f)<size(f))f.stock.push(p);else release(f,p)
 }
 if(!g.mood&&g.want!=null&&g.matched!==true)g.mood=CustomerRep.change('s'+g.who,false);
 g.pack=null;g.extras=[];
 g.reason=reason;g.phase='leave';g.since=at;
 f.miss++;remember(f,g,reason+(g.mood?' • '+CustomerRep.result(g.mood):''));

 }
 function step(f,at){
 if(f.trip&&at>=f.trip.due){f.stock.push(f.trip.pack);f.trip=null}
 if(f.open&&f.runner!=null&&!f.trip&&f.kit[1]){
 const pack=getPack(f,f.runner);if(pack)f.trip={pack,due:at+2.5}
 }
 // Keep the sign open during stockouts. Only admit as many walk-ins as can shop.
 if(f.open&&at>=f.next&&f.stock.length>f.guests.filter(g=>g.phase==='enter'||g.phase==='browse').length&&!f.guests.some(g=>g.phase==='ready')){
 arrive(f,at);
 f.next=at+(f.seq===1?2:till(f).gap)
 }
 const lanes=[[],[]];
 for(const g of f.guests){
 const age=at-g.since;
 if(g.phase==='enter'&&age>=3){g.phase='browse';g.since=at}
 else if(g.phase==='browse'&&age>=1){
 g.want??=CustomerRep.shop(g.who);
 const choice=pick(f,g);
 if(choice){
 shopBasket(f,g,choice);
 g.lane=f.kit[3]&&lanes[1].length<lanes[0].length?1:0;
 g.phase='line';g.since=at;g.position=lanes[g.lane].length
 }else if(age>=6)leave(f,g,f.stock.length?'Wants more variety':'Empty shelf',at)
 }else if(g.phase==='line'){
 const before=lanes[g.lane].length;
 if(age>=2.5&&!before){g.phase='ready';g.since=at;if(active===f.id&&!away)sound('click')}
 else if(f.sales>=2&&age>=(g.who===1?18:32))leave(f,g,'Queue too long',at)
 }else if(g.phase==='ready'&&state.legal.clerk&&state.legal.auto&&f.id){g.phase='pay';g.since=at}
 else if(g.phase==='pay'&&age>=service(f))pay(f,g,at);
 else if(g.phase==='leave'&&age>=4)g.phase='gone';
 if(g.phase==='line'||g.phase==='ready'||g.phase==='pay'){
 const lane=lanes[g.lane];
 if(g.position!==lane.length){g.was=g.position;g.position=lane.length;g.moved=at}
 lane.push(g)
 }
 }
 f.guests=f.guests.filter(g=>g.phase!=='gone')
 }
 function tick(prev){
 for(const f of Object.values(state.floorData)){
 if(!accessible(f.id))continue;
 if(!f.open&&!f.guests.length&&!f.trip)continue;
 for(let i=Math.floor(prev*4)+1;i<=Math.floor(state.seconds*4);i++)step(f,i/4)
 }
 }
 function show(id=state.legal.last+1){
 if(Care.active)Care.stop();
 if(state.tour<7||Bench.active)return;
 if(!accessible(id)){openPanel('legal');return}
 if(modal)closePanel();
 if(viewing)deskMode(false);
 moving=-1;drag=null;active=id;follow=0;draft=-1;
 if(id)state.legal.last=id-1;
 state.floorData[id]??=fresh(id);
 $('game').classList.add('onFloor');
 $('yard').setAttribute('aria-label','Sales floor. Tap a shopper to follow, or a display to restock.');
 hud();save()
 }
 function hide(){
 if(modal)closePanel();
 active=-1;follow=0;
 if(!Empire.licensed())enterFarm(Empire.homeRoom(true));
 $('game').classList.remove('onFloor');$('yard').setAttribute('aria-label','3D grow room. Click a plus to plant, drag to rearrange.');
 update();save()
 }
 function start(f){
 f.open=true;f.next=Math.floor(state.seconds*4)/4+.25
 }
 function roomSignal(){
 const el=$('shopSignals');
 el.hidden=!Empire.legal();
 if(el.hidden){el.replaceChildren();return}
 const alerts=[];
 for(const f of Object.values(state.floorData)){
 if(!accessible(f.id))continue;
 const guests=f.guests.filter(g=>g.phase!=='leave'),ready=guests.find(g=>g.phase==='ready');
 const empty=f.open&&!f.stock.length&&!f.trip;
 if(!guests.length&&!empty)continue;
 const notice=ready?'serve':guests.length?'shopping':'empty';
 const msg=ready?'Serve '+regulars[ready.who][0]+(guests.length>1?' +'+(guests.length-1):''):
 guests.length?guests.length+(guests.length===1?' shopper':' shoppers')+(guests.every(g=>g.phase==='pay')?' paying':' inside'):'Restock shelf';
 alerts.push({id:f.id,notice,msg:msg+(empty&&guests.length?' • Empty shelf':''),priority:ready?0:guests.length?1:2})
 }
 alerts.sort((a,b)=>a.priority-b.priority);
 if(!alerts.length){
 const id=state.legal.last+1,f=state.floorData[id];
 alerts.push({id,notice:'',msg:f?.open?'Open • '+f.stock.length+' on shelf':'Visit store'})
 }
 const {id,notice,msg}=alerts[0];
 let html='<button id="visitShop" data-shop="'+id+'" data-notice="'+notice+'">'+stores[id-1].name+'<small>'+msg+'</small></button>';
 if(alerts.length>1)html+='<button class="overflow" data-shop="all" aria-label="View all dispensaries">+'+(alerts.length-1)+'</button>';
 if(el.innerHTML!==html)el.innerHTML=html
 }
 function hud(){
 const f=current();if(!f){roomSignal();return}
 receipt(f);
 $('fitPreview').hidden=draft<0;
 if(draft>=0){
 const [name,price,desc]=fittings[draft];
 put('fitTitle',name+' • Preview');put('fitDetail',desc);
 put('fitCommit','Buy '+fmt(price));$('fitCommit').disabled=state.cash<price
 }
 const held=f.guests.filter(g=>g.pack).length;
 const guest=f.guests.find(g=>g.uid===follow);
 if(!guest)follow=0;
 put('floorName',titleOf(f)+' ▾');const cash=Rewards.balance;
 put('floorMoney',cash>=(innerWidth<680?10000:10000000)?'$'+compactValue.format(cash):fmt(cash));
 put('floorCount',(f.open?'OPEN':'CLOSED')+' • '+f.stock.length+' / '+size(f)+' on shelf'+(held?' • '+held+' at till':''));
 put('door',f.open?'Close shop':'Open shop');
 $('door').setAttribute('aria-pressed',String(f.open));
 $('door').classList.toggle('lit',!f.open&&!!f.stock.length);
 put('restock','Inventory');
 $('restock').classList.toggle('lit',!f.stock.length&&count(f)<size(f));
 let line=!f.kit[0]&&f.sales===2?'Manage → Long display adds 2 shelf slots for $60':
 !f.open&&f.stock.length?'Tap Open shop to let customers in':
 Workshop.nextRequest(f);
 if(!f.stock.length&&!held)line=f.trip?'Kit is bringing a refill':f.samples?'Roxy left two Copper Finch pouches. Stock the shelf.':f.id?(f.open?'Open • Empty shelf. Tap Inventory to refill.':'Tap Inventory to fill the shelf from deliveries.'):'Empty shelf • bring packed stock from the grow room';
 if(f.guests.some(g=>g.phase==='browse')&&!f.stock.length)line='Waiting for stock! Refill the display.';
 if(guest)line=regulars[guest.who][0]+' • '+(guest.reason|| (guest.sold!=null?'Paid '+fmt(guest.price):guest.pack?names(basket(guest).map(p=>p.id))+' • '+guest.why:regulars[guest.who][2]))+'   ×';
 const wait=f.guests.find(g=>g.phase==='ready');
 let help='';
 if(!guest&&!held&&!f.trip){
 if(!f.stock.length){
 help='stock';
 if(!f.sales&&f.id&&sumStock(state.legal.branches[f.id-1].stock))line='1 / 3 • Tap Inventory to stock your shelf';
 else if(f.open)line='Open • Shelf empty. Tap to restock'
 }else if(!f.open){
 help='door';line=f.sales?'Tap to open the shop':'2 / 3 • Tap Open shop to welcome your first customer'
 }else if(!f.sales)line='3 / 3 • Wait for a shopper at the till, then tap them';
 else if(f.sales!==2||f.kit[0])help='accessories'
 }
 if(!f.sales&&held&&!wait&&f.guests.some(g=>g.phase==='line'))line='3 / 3 • Your customer is walking to the till';
 $('floorHint').dataset.help=help;
 $('floorHint').classList.toggle('needsTap',!!wait||!!help);
 if(wait)line=(CustomerRep.loyal('s'+wait.who)?'★ Serve ':'Serve ')+regulars[wait.who][0]+' • '+basket(wait).length+' item'+(basket(wait).length===1?'':'s')+' • '+fmt(wait.price)+(wait.matched===undefined?'':wait.matched?' • Favourite ✓':' • Missed '+CustomerRep.label(wait.want));
 $('suggest').hidden=!wait||!choices(f,wait,true).length;
 $('suggest').dataset.uid=wait?.uid??'';
 $('floorHint').hidden=!wait&&!$('scanItem').hidden;
 put('floorHint',line);
 put('floorIncome',(innerWidth<680?'$'+compactValue.format(f.revenue):fmt(f.revenue))+' sales ▾');
 }
 function inventory(f){
 const i=f.id-1,free=Math.max(0,size(f)-count(f));
 const {who,want}=CustomerRep.preview(f);
 const opening=f.id===1?openingRequests(f):[];
 let h=Workshop.tabs('flstock')+spread('Sales shelves',f.stock.length+' / '+size(f)+' items');
 const starter=opening.length&&opening.every(r=>r.matches)&&opening.some(r=>r.stocked||amount(f,r.id));
 const deliveryRow=row('Farm deliveries',pouchCount(legalCount())+' at farms • '+inbound(i)+' on the way',btn('Send stock','supplyto-'+i));
 if(starter){
 h+='<div class="notice">Your first customers'+opening.map(r=>'<small>'+r.name+' wants '+strains[r.id].name+(r.stocked?' • ✓ On shelf':'')+'</small>').join('')+'<small>Match each request for +10 customer rep.</small></div>'
 }else{
 h+='<p>'+free+(free===1?' slot free':' slots free')+(f.trip?' • 1 refill coming':'')+'. Shoppers take up to '+(size(f)>=8?'3':'2')+' shelf items each, plus one for loyal customers. Keep accessories at the counter for extra tips.</p>';
 h+='<div class="notice">'+regulars[who][0]+' wants '+CustomerRep.label(want)+' • '+CustomerRep.score('s'+who)+'/100 customer rep<small>Match the request for +10 customer rep. Miss it and lose 5. Offers show their own odds and rep changes.</small></div>'+deliveryRow
 }
 if(!free)h+='<div class="notice">Shelves full. Return an item to the back room or build another shelf.</div>';
 const byType=new Map();
 for(const p of f.stock){
 const line=byType.get(p.id);
 if(line)line.n++;else byType.set(p.id,{p,n:1})
 }
 if(byType.size)h+=title('On display');
 for(const {p,n} of byType.values())h+=row(Workshop.titleFor(p.id)+' × '+n,'Next sale price '+fmt(price(f,p)),btn('Return 1','flreturn-'+p.no)+(n>1?btn('Return all','flclear-'+p.id):''));
 const ids=f.id?Object.keys(state.legal.branches[f.id-1].stock).map(Number):state.stock.flatMap((n,i)=>n?[i]:[]);
 ids.unshift(...Workshop.list(f));if(state.cards.packs)ids.unshift(9000);
 if(f.samples&&!ids.includes(finch))ids.unshift(finch);
 if(starter&&ids.includes(opening[0].id))ids.unshift(...ids.splice(ids.indexOf(opening[0].id),1));
 h+=title('Back room');
 if(ids.length&&free)h+='<p>Choose Stock 1 to display one item or Fill to stock several at once.</p>';
 if(!ids.length)h+='<p>No stock in the back room. '+(f.id?'Send a shipment to '+titleOf(f)+'.':'Trim and pack a harvest first.')+'</p>';
 for(const i of ids){
 let b=btn('Stock 1','flstock-'+i,count(f)>=size(f))+btn(free?'Fill '+Math.min(free,amount(f,i)):'Full','flfill-'+i,count(f)>=size(f),!f.sales?'firstFill':'');
 if(f.kit[1])b+=btn(f.runner===i?'Stop refill':'Auto refill','flrun-'+i);
 if(f.kit[4])b+=btn(f.feature===i?'Featured':'Spotlight','flfeature-'+i,f.feature===i);
 h+='<div class="row saleLine"><div>'+Workshop.titleFor(i)+' × '+amount(f,i)+'<small>'+(i===finch&&f.samples?'Includes '+f.samples+' samples':f.runner===i?'Kit refills this item':i>=5000&&i<9000?'At counter • Put on shelf to sell separately':'Ready to stock')+'</small></div><div class="saleChoices">'+b+'</div></div>'
 }
 if(starter)h+=deliveryRow;
 if(f.runner!=null)h+=row('Kit • Auto refill',Workshop.titleFor(f.runner),btn('Stop','flrun-'+f.runner));
 if(f.kit[4])for(const id of new Set(f.stock.map(p=>p.id)))if(!ids.includes(id))h+=row(Workshop.titleFor(id),'Spotlight',btn(f.feature===id?'Featured':'Spotlight','flfeature-'+id,f.feature===id));
 h+=row('Build shelves','Add 2 slots with a sales shelf or '+rackSize(f)+' with a case rack. Place it, tap Save, then return here to Fill.',btn('Build shelves','build'));
 h+=title('Shop storage')+'<p>'+capacityLine(i)+'. Includes deliveries, back stock, shelves and flower held by shoppers. Four case racks can display a full delivery.</p>';
 return h+btn('Trading cards • Buy packs','go-cards',false,'wide')+btn('Legal grow room','flsupply',false,'wide')
 }
 function design(f){
 let h=spread(titleOf(f),fmt(state.cash))+'<p>Upgrade this branch. For a second lane buy the till and hire Nia. Tap your balance for sales and receipts.</p>';
 const rank=f.tillLevel||0,currentTier=till(f),next=tills[rank+1];
 h+=title('Checkout speed • '+currentTier.seconds+'s')+
 row(currentTier.name+(next?' → '+next.name:''),next?'Both lanes • '+currentTier.seconds+'s → '+next.seconds+'s per basket. New arrivals every '+next.gap+'s when stocked.':'Top speed • Both lanes take 1 second.',btn(next?'Upgrade '+fmt(next.cost):'Max speed','fltill-'+(rank+1),!next||state.cash<next.cost))+
 '<p>Tap a waiting shopper, then scan each item to finish early. Leave it to the cashier to finish automatically.</p>';
 h+=btn('Expand shop • '+(depth(f,0)+depth(f,1)-2*included(f.id))+' / 6','go-flexpand',false,'wide')+Showcase.link();
 fittings.slice(0,15).forEach(([name,cost,desc],i)=>{
 const style=i>=5&&i<=7||i>=11,needs=i===3&&!f.kit[2]||i===8&&!f.kit[0]||i>=9&&i<=10&&!f.kit[i-1];
 h+=row(name,desc,btn(f.kit[i]?style?(i>=11?!f.hiddenDecor?.[i]:f.theme===i)?'Remove':'Apply':'Installed':needs?i===3?'Need second till':i===8?'Need long display':i===10?'Need east wing':'Need island rack':'Preview '+fmt(cost),'flbuy-'+i,!!(f.kit[i]&&!style||needs)))
 });
 return h
 }
 function ledger(f){
 let h=spread(titleOf(f),fmt(f.revenue))+'<p>'+f.sales+(f.sales===1?' checkout':' checkouts')+' • '+f.bundles+' multi-item basket'+(f.bundles===1?'':'s')+' • '+f.miss+' walked out</p>';
 h+=btn('Statistics • All locations','go-reports',false,'wide')+title('Recent receipts');
 if(!f.receipts.length)h+='<p>Paid baskets appear here. Pair shelf items with accessories for a tip.</p>';
 for(const r of f.receipts)h+=row(regulars[r.who][0]+' • '+names(r.ids||[r.id]),(r.lane?'Nia':'Jo')+' • '+r.why+(r.tip?' • '+fmt(r.tip)+' tip':'')+(r.loyalTip?' • '+fmt(r.loyalTip)+' loyalty':'')+(r.mood?'<br>'+CustomerRep.result(r.mood):'')+(r.date?' • '+Records.label(r.date):''),fmt(r.total));
 h+=title('Signature collection');
 signatures.forEach(([name,,,,,clue],i)=>{
 const id=finch+i,stamp=state.floorStamps[id],signed=stamp?.paid>=5&&(stamp.people&(stamp.people-1));
 h+=row(seedTitle(id),state.owned[id]?(signed?'★ Signature earned':(stamp?.paid||0)+' sold. Sell 5 to at least 2 different buyers for a stamp.'):clue,btn(state.owned[id]?'Buy seeds':'Locked','flseed-'+id,!state.owned[id]))
 });
 h+=title('Regulars')+'<p>Matching a request earns 10 rep. Miss it and lose 5. Offers show their own odds and rep changes. Every 10 above 50 adds 2% to matching baskets across all branches. At 100, loyal shoppers unlock an extra shelf item and 5% more on matches.</p>';
 regulars.forEach(([name,job],i)=>h+=row(name+' • '+job,CustomerRep.meter('s'+i)+'Next request • '+CustomerRep.label(CustomerRep.shop(i))+'<br>'+(f.journal[i].join('<br>')||'No visits yet'),f.visits[i]+' orders'));
 return h
 }
 function branches(){
 let h=title('Visit another dispensary');
 state.legal.branches.forEach((b,i)=>{
 if(!b)return;
 const f=state.floorData[i+1],people=f?.guests.filter(g=>g.phase!=='leave')||[],waiting=people.filter(g=>g.phase==='ready').length;
 const status=(f?.open?'Open':'Closed')+' • '+(f?.stock.length||0)+' on shelf • '+sumStock(b.stock)+' stored';
 h+=row(stores[i].name,status+'<br>'+people.length+' inside • '+waiting+' at till',btn(i+1===active?'Here':'Visit','flvisit-'+(i+1),i+1===active))
 });
 return h+btn('Buy stores & send stock','go-legal',false,'wide')
 }
 const panels={flsuggest:['Offer a strain',offerPanel],branches:['Switch stores',branches],flexpand:['Expand shop',()=>expand(current())],flstock:['Inventory',()=>inventory(current())],fldesign:['Manage shop',()=>design(current())],flbook:['Store sales',()=>ledger(current())]};
 function command(what,n){
 if(what==='flvisit'){show(n);return}
 const f=current();if(!f)return;
 switch(what){
 case 'floffer':suggest(f,n);break;
 case 'fltill':{
 const upgrade=tills[n];if(!upgrade||n!==(f.tillLevel||0)+1||!purchase(upgrade.cost))return;
 f.tillLevel=n;f.next=Math.min(f.next,state.seconds+upgrade.gap);
 sound('win');break
 }
 case 'flbuy':{
 const item=fittings[n];if(!item||n>=15&&(f.kit[n]||n>=17&&!f.kit[n-2])||n===3&&!f.kit[2]||n===8&&!f.kit[0]||n>=9&&n<=10&&!f.kit[n-1])return;
 if(n===14&&f.layout?.items.some(p=>!p.stored&&Math.abs(p.x)>4.6&&Math.abs(p.z-1.94)<1.25)){toast('Move furniture away from the speakers first');return}
 if(!f.kit[n]&&draft!==n){draft=n;follow=0;closePanel();hud();return}
 if(!f.kit[n]&&!purchase(item[1]))return;
 draft=-1;
 if(n>=11&&f.kit[n]){
 f.hiddenDecor??={};f.hiddenDecor[n]=!f.hiddenDecor[n]
 }
 f.kit[n]=true;
 if(n>=5&&n<=7)f.theme=f.theme===n?0:n;
 if(modal)closePanel();break
 }
 case 'flseed':if(state.owned[n]){hide();openPanel('shop');Empire.command('family','4',4)}break;
 case 'flrun':if(f.kit[1])f.runner=f.runner===n?null:n;break;
 case 'flfeature':if(f.kit[4])f.feature=n;break;
 case 'flclear':f.stock=f.stock.filter(p=>{if(p.id!==n)return true;release(f,p);return false});break;
 case 'flreturn':{
 const idx=f.stock.findIndex(p=>p.no===n);
 if(idx>=0)release(f,f.stock.splice(idx,1)[0]);break
 }
 case 'flsupply':hide();break;
 case 'flstock':case 'flfill':{
 const qty=what==='flstock'?1:size(f);
 let added=0;
 for(let i=0;i<qty;i++){
 const p=getPack(f,n);if(!p)break;
 f.stock.push(p);added++
 }
 if(added){sound('grow');if(what==='flfill'||count(f)===size(f))closePanel()}
 break
 }
 }
 save();update();if(modal)drawPanel()
 }
 function bind(){
 $('shopSignals').onclick=e=>{
 const el=e.target.closest('[data-shop]');if(!el)return;
 const id=el.dataset.shop;
 if(id==='all'){openPanel('legal');return}
 show(+id);
 if(el.dataset.notice==='empty'&&active===+id)openPanel('flstock')
 };
 $('suggest').onclick=()=>{offerUid=Number($('suggest').dataset.uid);if(waiting(current()))openPanel('flsuggest')};
 $('scanItem').onclick=e=>scan(current(),Number(e.currentTarget.dataset.uid));
 $('floorBack').onclick=hide;
 $('fitCancel').onclick=()=>{const section=draft>=15;draft=-1;hud();openPanel(section?'flexpand':'fldesign')};
 $('fitCommit').onclick=()=>{if(draft>=0)command('flbuy',draft)};
 $('door').onclick=()=>{const f=current();if(f.open)f.open=false;else start(f);sound('click');hud();save()};
 $('restock').onclick=()=>{const f=current();if(f.samples&&!f.sales&&count(f)<size(f))command('flfill',finch);else openPanel('flstock')};
 $('floorHint').onclick=()=>{const g=current().guests.find(g=>g.phase==='ready');if(g)checkout(g.uid);else if($('floorHint').dataset.help==='stock')$('restock').click();else if($('floorHint').dataset.help==='door')$('door').click();else if($('floorHint').dataset.help==='accessories')openPanel('accessories');else{follow=0;hud()}};
 for(const i of [0,1])$('serve'+i).onclick=e=>checkout(Number(e.currentTarget.dataset.uid))
 }
 function checkout(uid){
 const g=current().guests.find(g=>g.uid===uid&&g.phase==='ready');
 if(!g||draft>=0)return;
 g.phase='pay';g.since=state.seconds;follow=0;sound('click');hud();save()
 }
 function tap(x,y){
 if(draft>=0)return;
 const hit=Yard.pickShop(x,y);
 if(current().guests.some(g=>g.uid===hit&&g.phase==='ready'))checkout(hit);
 else if(current().guests.some(g=>g.uid===hit&&g.phase==='pay'))scan(current(),hit);
 else if(hit==='shelf')openPanel('flstock');
 else if(hit==='accessories')openPanel('accessories');
 else if(hit==='till')openPanel('flbook');
 else follow=hit===follow?0:hit||0
 }
 function render(dt){
 let f=current();
 if(f.hiddenDecor)f={...f,kit:f.kit.map((v,i)=>v&&!f.hiddenDecor[i])};
 if(draft>=0){
 f={...f,previewSection:draft,kit:f.kit.slice()};f.kit[draft]=true;
 if(draft>=5&&draft<=7)f.theme=draft
 }
 const points=Yard.drawShop(f,titleOf(f),follow,dt);
 if(Build.active)return;
 for(const lane of [0,1]){
 const el=$('serve'+lane),p=points[lane];el.hidden=!p||draft>=0;
 if(!el.hidden){
 el.dataset.uid=p.uid;put(el.id,regulars[p.who][0]+' • Tap to serve');
 el.style.left=Math.max(66,Math.min(innerWidth-66,p.x))+'px';el.style.top=(p.y-(lane&&points[0]&&innerWidth<850?55:0))+'px'
 }
 }
 }
 function recap(on){
 if(on){away=true;unseen=Object.values(state.floorData).reduce((a,f)=>a+f.sales,0)}
 else{
 away=false;
 const sales=Object.values(state.floorData).reduce((a,f)=>a+f.sales,0)-unseen;
 return sales
 }
 }
 return {service,basket,included,rackSize,depth,count,baseSize,size,get index(){return Math.max(0,active)},setup,show,hide,command,hud,bind,tap,render,panels,tick,inStore,recap,get active(){return active>=0}}
})();
