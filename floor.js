'use strict';
// Stable IDs appended after the original catalogue, including seasonal editions.
const signatures=[
 ['Copper Finch',90,2,30,0,'Rae’s favourite'],
 ['Velvet Comet',250,4,48,1,'Serve Rae twice'],
 ['Lime Carousel',350,6,50,2,'Serve Sol twice'],
 ['Inkfall',560,6,86,3,'Serve Dev twice'],
 ['Coral Static',820,8,104,4,'Serve Mika twice'],
 ['Halo Mint',1100,9,135,5,'Finish a rush with 10 sales']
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
 ['Long display',60,'Two more spaces on the sales floor.'],
 ['Runner • Kit',180,'Restock your selected strain from the back room.'],
 ['Second till',160,'Add a checkout. Hire a cashier to open it.'],
 ['Cashier • Nia',220,'Staff the second lane during every shift.'],
 ['Window spotlight',120,'Feature a strain for Mika’s collector bonus of 25%.'],
 ['Vinyl lounge',80,'Plum walls and an illuminated record wall.'],
 ['Mint express',80,'Mint panels, gold trim and racing stripes.'],
 ['Botanical club',110,'Midnight blue panels and a plant gallery.'],
 ['Island rack',280,'Four more display spaces. Requires the long display.'],
 ['East wing',15000,'Widen the store and install a second eight-slot display.'],['Flagship annex',650000,'Double floor extension • eight more spaces.'],
 ['Neon rails',380,'Turquoise and pink wall lighting.'],['Tour posters',630,'Limited edition prints above the shelves.'],['Festival lights',1850,'A canopy of coloured bulbs.'],['Hi-fi stacks',4600,'Two gold-coned vintage speakers.']
];
for(let i=0;i<6;i++)fittings.push([(i%2?'Right':'Left')+' section '+(1+(i>>1)),[2500,9500,40000][i>>1],'7 × 3 floor tiles • +30 back room spaces']);
const Floor=(()=>{
 const depth=(f,side)=>[15,17,19].filter(i=>f.kit[i+side]).length;
 function expand(f){
 let h=spread(titleOf(f),fmt(state.cash))+'<p>Preview a section, then buy it to add 7 × 3 tiles and 30 back room spaces. Place furniture with Build.</p><div class="floorPlan"><b>Original shop</b>';
 for(let n=15;n<=20;n++){
 const [name,cost]=fittings[n],locked=n>=17&&!f.kit[n-2];
 h+=btn(name+'<small>'+(f.kit[n]?'Owned':locked?'Buy above first':'Preview '+fmt(cost))+'</small>','flbuy-'+n,locked||f.kit[n],f.kit[n]?'built':'')
 }
 return h+'</div>'+btn('Fittings','go-fldesign',false,'wide')
 }
 let active=-1,follow=0,unseen=0,away=false,draft=-1;
 const fresh=id=>({id,open:false,next:0,seq:0,stock:[],guests:[],kit:[],theme:0,runner:null,feature:null,
  visits:regulars.map(()=>0),sales:0,revenue:0,miss:0,lost:0,receipts:[],history:[],rush:null,report:null,trip:null,
  samples:id===0?2:0,serial:0,stamps:{},journal:regulars.map(()=>[])});
 function setup(){
 active=-1;follow=0;
 state.floorData??={0:fresh(0)};
 // Floor zero now holds only the underground workshop. Return each reservation once.
 const old=state.floorData[0]??=fresh(0);
 if(!old.retired){
 for(const pack of [...old.stock,old.trip?.pack,...old.guests.map(g=>g.pack)])if(pack)release(old,pack);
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
 state.owned[finch]=true;
 $('game').classList.remove('onFloor')
 }
 const current=()=>state.floorData[active];
 const titleOf=f=>stores[f.id-1].name;
 const accessible=id=>id>0&&Empire.legal()&&state.legal.license&&!!state.legal.branches[id-1];
 const baseSize=f=>2+(f.kit[0]?2:0)+(f.kit[8]?4:0)+(f.kit[9]?8:0)+(f.kit[10]?8:0);
 const size=f=>baseSize(f)+(f.layout?Build.extras('display',f.layout).length*2:0);
 const count=f=>f?f.stock.length+(f.trip?1:0)+f.guests.filter(g=>g.pack).length:0;
 const inStore=id=>{
 const f=state.floorData[id];if(!f)return 0;
 return [...f.stock,f.trip?.pack,...f.guests.map(g=>g.pack)].filter(p=>p&&p.id<1000).length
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
 const fav=finch+regulars[g.who][3];
 const sorted=f.stock.map((p,i)=>({p,i,money:price(f,p)})).filter(({p})=>!wantsVariety('s'+g.who,p.id)).sort((a,b)=>a.money-b.money);
 if(!sorted.length)return;
 const best=sorted[0].money;
 let winner;
 for(const choice of sorted){
 const {p,money}=choice;
 const favourite=p.id===fav,featured=f.feature===p.id&&f.kit[4],cheap=money===best;
 const score=(favourite?4:0)+(featured?(g.who===2?6:1):0)+(cheap?(g.who===1?7:1):0);
 if(!winner||score>winner.score)winner={...choice,score,why:g.who===1&&cheap?'Best price':featured&&g.who===2?'Collector pick':favourite?'Favourite':cheap?'Good value':'Window pick',bonus:featured&&g.who===2}
 }
 return winner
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
 recordStrain(p.id,1,'s'+who);state.sold++;state.co.rep++;state.co.xp+=8;Records.sale(total,!!f.id);add(total);
 const sale={at,who,lane,total,id:p.id,no:p.no,why:g.why};
 f.receipts.unshift(sale);f.receipts.length=Math.min(12,f.receipts.length);
 remember(f,g,Workshop.titleFor(p.id)+' • '+fmt(total)+' • '+g.why);
 if(who<4&&f.visits[who]>=2)unlock(finch+[1,2,4,3][who]);
 const stamp=state.floorStamps[p.id]??={paid:0,people:0};
 stamp.paid++;stamp.people|=1<<who;
 if(active===f.id&&!away){
 sound('money');toast((lane?'Nia':'Jo')+' served '+regulars[who][0]+'  +'+fmt(total))
 }
 g.sold=p.id;g.pack=null;g.phase='leave';g.since=at
 }
 function arrive(f,at){
 if(f.guests.length>=9){f.lost++;return}
 const seq=f.seq++;
 f.guests.push({uid:seq+1,who:state.district>=7&&seq%3===0?10+seq%2:seq%10,phase:'enter',since:at,side:seq%2,lane:-1,reason:''})
 }
 function leave(f,g,reason,at){
 if(g.pack){f.stock.push(g.pack);g.pack=null}
 g.reason=reason;g.phase='leave';g.since=at;
 f.miss++;remember(f,g,reason);

 }
 function step(f,at){
 if(f.trip&&at>=f.trip.due){f.stock.push(f.trip.pack);f.trip=null}
 if(f.open&&f.runner!=null&&!f.trip&&f.kit[1]){
 const pack=getPack(f,f.runner);if(pack)f.trip={pack,due:at+2.5}
 }
 if(f.rush&&at>=f.rush.end){
 const r=f.rush;
 f.report={sales:f.sales-r.sales,revenue:f.revenue-r.revenue,miss:f.miss-r.miss,lost:f.lost-r.lost};
 if(f.report.sales>=10)unlock(finch+5);
 f.history.unshift(f.report);f.history.length=Math.min(3,f.history.length);
 f.rush=null;f.open=!!r.wasOpen;
 if(active===f.id&&!away)toast('Rush over • '+f.report.sales+' sales • See journal')
 }
 // Keep the sign open during stockouts. Only admit as many walk-ins as can shop.
 if(f.open&&at>=f.next&&(f.rush||(f.stock.length>f.guests.filter(g=>g.phase==='enter'||g.phase==='browse').length&&!f.guests.some(g=>g.phase==='ready')))){
 arrive(f,at);
 if(f.rush){arrive(f,at+.5);f.next+=10}
 else f.next=at+(f.seq===1?2:14)
 }
 const lanes=[[],[]];
 for(const g of f.guests){
 const age=at-g.since;
 if(g.phase==='enter'&&age>=3){g.phase='browse';g.since=at}
 else if(g.phase==='browse'&&age>=1){
 const choice=pick(f,g);
 if(choice){
 const {p,i,money,why,bonus}=choice;
 f.stock.splice(i,1);g.pack=p;g.why=why;g.price=Math.round(money*(bonus?1.25:1));
 g.lane=f.kit[3]&&lanes[1].length<lanes[0].length?1:0;
 g.phase='line';g.since=at;g.position=lanes[g.lane].length
 }else if(age>=6)leave(f,g,f.stock.length?'Wants more variety':'Empty shelf',at)
 }else if(g.phase==='line'){
 const before=lanes[g.lane].length;
 if(age>=2.5&&!before){g.phase='ready';g.since=at;if(active===f.id&&!away)sound('click')}
 else if(f.sales>=2&&age>=(g.who===1?18:32))leave(f,g,'Queue too long',at)
 }else if(g.phase==='ready'&&state.legal.clerk&&state.legal.auto&&f.id){g.phase='pay';g.since=at}
 else if(g.phase==='pay'&&age>=8)pay(f,g,at);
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
 $('game').classList.remove('onFloor');$('yard').setAttribute('aria-label','3D grow room. Click a plus to plant, drag to rearrange.');
 update()
 }
 function start(f,rush){
 const wasOpen=f.open;
 if(rush&&(f.rush||f.guests.length||!f.stock.length))return;
 f.open=true;f.next=Math.floor(state.seconds*4)/4+.25;
 if(rush)f.rush={wasOpen,end:f.next+60,sales:f.sales,revenue:f.revenue,miss:f.miss,lost:f.lost}
 }

 function roomSignal(){
 const el=$('visitShop'),all=Object.values(state.floorData).filter(s=>accessible(s.id));
 const waiting=all.filter(s=>s.guests.some(g=>g.phase==='ready'));
 const empty=all.filter(s=>s.open&&!s.stock.length&&!s.trip);
 const f=waiting[0]||empty.find(s=>s.id===state.legal.last+1)||empty[0];
 const customer=waiting[0]?.guests.find(g=>g.phase==='ready');
 const home=Empire.legal()?state.floorData[state.legal.last+1]:null;
 el.hidden=!f&&!Empire.legal();
 const status=f?titleOf(f):'Dispensary';
 const msg=customer?'Serve '+regulars[customer.who][0]+(waiting.length>1?' • +'+(waiting.length-1)+' stores':''):f?'Restock shelf':home?.open?'Open • '+home.stock.length+' on shelf':'';
 const low=empty.length?(customer?' • ':'')+(customer&&empty.includes(f)&&empty.length===1?'Empty shelf':empty.length>1||customer?empty.length+' empty '+(empty.length===1?'shop':'shops'):''):'';
 const label=status+(msg?'<small>'+msg+low+'</small>':'');
 if(el.innerHTML!==label)el.innerHTML=label;
 el.dataset.shop=f?.id??'';el.dataset.notice=customer?'serve':f?'empty':'';
 el.title=customer?'Visit the till':f?'Open shelf stock':'Visit shop'
 }
 function hud(){
 const f=current();if(!f){roomSignal();return}
 $('fitPreview').hidden=draft<0;
 if(draft>=0){
 const [name,price,desc]=fittings[draft];
 put('fitTitle',name+' • Preview');put('fitDetail',desc);
 put('fitCommit','Buy '+fmt(price));$('fitCommit').disabled=state.cash<price
 }
 const held=f.guests.filter(g=>g.pack).length;
 const guest=f.guests.find(g=>g.uid===follow);
 if(!guest)follow=0;
 put('floorName',titleOf(f));put('floorMoney',innerWidth<680&&state.cash>=10000?'$'+compactValue.format(state.cash):fmt(state.cash));
 put('floorCount',(f.open?'OPEN':'CLOSED')+' • '+f.stock.length+' / '+size(f)+' on shelf  •  '+held+' held  •  '+f.sales+' sold');
 put('door',f.rush?'Rush '+clockLabel(f.rush.end-state.seconds):f.open?'Close shop':'Open shop');
 $('door').disabled=!!f.rush;$('door').setAttribute('aria-pressed',String(f.open));
 $('rush').disabled=!!f.rush||!!f.guests.length||!f.stock.length;
 $('door').classList.toggle('lit',!f.open&&!!f.stock.length);
 put('restock',f.samples&&!f.sales&&count(f)<size(f)?'Stock Finch × '+Math.min(f.samples,size(f)-count(f)):'Stock');
 $('restock').classList.toggle('lit',!f.stock.length&&count(f)<size(f));
 let line=f.rush?'Rush hour • '+(f.sales-f.rush.sales)+' paid • 10 for Halo Mint':
 !f.kit[0]&&f.sales>=2?'Fittings • $60 doubles your display':
 !f.open&&f.stock.length?'Flip the sign to welcome shoppers':
 !f.open&&f.report?'Last rush • '+f.report.sales+' sales • '+fmt(f.report.revenue):
 'Tap a visitor to follow their order';
 if(!f.stock.length&&!held)line=f.trip?'Kit is bringing a refill':f.samples?'Roxy left two Copper Finch packs. Stock the shelf.':f.id?(f.open?'Open • Empty shelf. Tap Stock to refill.':'Tap Stock to fill the shelf from deliveries.'):'Empty shelf • bring packed stock from the grow room';
 if(f.guests.some(g=>g.phase==='browse')&&!f.stock.length)line='Waiting for stock! Refill the display.';
 if(guest)line=regulars[guest.who][0]+' • '+(guest.reason|| (guest.sold!=null?'Paid '+fmt(guest.price):guest.pack?Workshop.titleFor(guest.pack.id)+' • '+guest.why:regulars[guest.who][2]))+'   ×';
 const wait=f.guests.find(g=>g.phase==='ready');
 let help='';
 if(!guest&&!f.rush&&!held&&!f.trip){
 if(!f.stock.length){
 help='stock';
 if(!f.sales&&f.id&&sumStock(state.legal.branches[f.id-1].stock))line='1 / 3 • Tap Stock, then Fill to put your pouches on display';
 else if(f.open)line='Open • Shelf empty. Tap to restock'
 }else if(!f.open){
 help='door';line=f.sales?'Tap to open the shop':'2 / 3 • Tap Open shop to welcome your first customer'
 }else if(!f.sales)line='3 / 3 • Wait for a shopper at the till, then tap them'
 }
 if(!f.sales&&held&&!wait&&f.guests.some(g=>g.phase==='line'))line='3 / 3 • Your customer is walking to the till';
 $('floorHint').dataset.help=help;
 $('floorHint').classList.toggle('needsTap',!!wait||!!help);
 if(wait)line='Tap '+regulars[wait.who][0]+' to start checkout • '+fmt(wait.price);
 else if(f.guests.some(g=>g.phase==='pay')){
 const g=f.guests.find(g=>g.phase==='pay');line='Serving '+regulars[g.who][0]+' • '+Workshop.titleFor(g.pack.id)+' • '+Math.ceil(8-state.seconds+g.since)+'s'
 }
 put('floorHint',line);
 put('floorIncome',(innerWidth<680?'$'+compactValue.format(f.revenue):fmt(f.revenue))+' receipts');
 }
 function inventory(f){
 let h=spread('Display',f.stock.length+' on shelf')+'<p>'+count(f)+' / '+size(f)+' spaces in use, including reserved packs and refills. '+(f.id?'Stock comes from this dispensary’s deliveries.':'Pick packed stock from the grow room.')+'</p>';
 if(!f.sales&&f.id&&!count(f)&&sumStock(state.legal.branches[f.id-1].stock))h+='<div class="notice">Tap Fill to stock the shelf. Your remaining pouches stay in the back room.</div>';
 if(f.id)h+=row('Farm deliveries',legalCount()+' packed at farms • '+inbound(f.id-1)+' incoming',btn('Get stock','supplyto-'+(f.id-1)));
 for(const p of f.stock)h+=row(Workshop.titleFor(p.id),fmt(price(f,p))+' • Pack #'+p.no,btn('Return','flreturn-'+p.no));
 const ids=f.id?Object.keys(state.legal.branches[f.id-1].stock).map(Number):state.stock.flatMap((n,i)=>n?[i]:[]);
 ids.unshift(...Workshop.list(f));if(state.cards.packs)ids.unshift(9000);
 if(f.samples&&!ids.includes(finch))ids.unshift(finch);
 h+=title('Back stock');
 if(!ids.length)h+='<p>No packs left here. '+(f.id?'Send a shipment to '+titleOf(f)+'.':'Trim and pack a harvest first.')+'</p>';
 for(const i of ids){
 let b=btn('Stock 1','flstock-'+i,count(f)>=size(f))+btn('Fill','flfill-'+i,count(f)>=size(f),!f.sales?'firstFill':'');
 if(f.kit[1])b+=btn(f.runner===i?'Stop runner':'Auto','flrun-'+i);
 if(f.kit[4])b+=btn(f.feature===i?'Featured':'Feature','flfeature-'+i,f.feature===i);
 h+='<div class="row saleLine"><div>'+Workshop.titleFor(i)+' × '+amount(f,i)+'<small>'+(i===finch&&f.samples?'Includes '+f.samples+' samples':f.runner===i?'Kit’s refill priority':'Available')+'</small></div><div class="saleChoices">'+b+'</div></div>'
 }
 if(f.runner!=null)h+=row('Kit • Auto refill',Workshop.titleFor(f.runner),btn('Stop','flrun-'+f.runner));
 if(f.kit[4])for(const id of new Set(f.stock.map(p=>p.id)))if(!ids.includes(id))h+=row(Workshop.titleFor(id),'Spotlight',btn(f.feature===id?'Featured':'Feature','flfeature-'+id,f.feature===id));
 return h+btn('Trading cards • Buy packs','go-cards',false,'wide')+btn('Workshop • Make or buy products','go-workshop',false,'wide')+btn('Grow room','flsupply',false,'wide')
 }
 function design(f){
 let h=spread('Make it yours',fmt(state.cash))+'<p>Fittings belong to '+titleOf(f)+'. Collect sales here or spend your shared cash. A second lane needs both a till and a cashier.</p>';
 h+=btn('Expand shop • '+(depth(f,0)+depth(f,1))+' / 6','go-flexpand',false,'wide')+btn('Build • Move and place furniture','build',false,'wide')+Showcase.link();
 fittings.slice(0,15).forEach(([name,cost,desc],i)=>{
 const style=i>=5&&i<=7||i>=11,needs=i===3&&!f.kit[2]||i===8&&!f.kit[0]||i>=9&&i<=10&&!f.kit[i-1];
 h+=row(name,desc,btn(f.kit[i]?style?(i>=11?!f.hiddenDecor?.[i]:f.theme===i)?'Remove':'Apply':'Installed':needs?i===3?'Till first':i===10?'Wing first':'Rack first':'View '+fmt(cost),'flbuy-'+i,!!(f.kit[i]&&!style||needs)))
 });
 return h
 }
 function ledger(f){
 let h=spread('Shift journal',fmt(f.revenue))+'<p>'+f.sales+' paid • '+f.miss+' walked out • '+f.lost+' missed at the door</p>';
 h+=btn('Statistics • All locations','go-reports',false,'wide');
 h+='<p>Rush hour brings 12 visitors in 60 seconds. Each staffed till serves one every 8 seconds. Refill before a visitor walks out. Your previous sign setting returns at the bell.</p>';
 for(const [i,r] of f.history.entries())h+=row(i?'Earlier rush':'Latest rush',r.sales+' paid • '+r.miss+' walked out • '+r.lost+' blocked',fmt(r.revenue));
 h+=title('Signature collection');
 signatures.forEach(([name,,,,,clue],i)=>{
 const id=finch+i,stamp=state.floorStamps[id],signed=stamp?.paid>=5&&(stamp.people&(stamp.people-1));
 h+=row(seedTitle(id),state.owned[id]?(signed?'★ Signature earned':(stamp?.paid||0)+' sales • 5 to two buyers for a stamp'):clue,btn(state.owned[id]?'Buy seeds':'Locked','flseed-'+id,!state.owned[id]))
 });
 h+=title('Regulars');
 regulars.forEach(([name,job],i)=>h+=row(name+' • '+job,f.journal[i].join('<br>')||'No visits yet',f.visits[i]+' paid'));
 h+=title('Recent receipts');
 for(const r of f.receipts)h+=row('#'+r.no+' • '+regulars[r.who][0]+' • '+Workshop.titleFor(r.id),(r.lane?'Nia':'Jo')+' • '+r.why+' • Day '+(1+Math.floor(r.at/90)),fmt(r.total));
 return h
 }
 const panels={flexpand:['Expand shop',()=>expand(current())],flstock:['Stock the shop',()=>inventory(current())],fldesign:['Fittings',()=>design(current())],flbook:['Journal',()=>ledger(current())]};
 function command(what,n){
 if(what==='flvisit'){show(n);return}
 const f=current();if(!f)return;
 switch(what){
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
 $('visitShop').onclick=()=>{
 const el=$('visitShop'),id=el.dataset.shop;
 if(id===''){if(Empire.legal())show();return}
 show(+id);
 if(el.dataset.notice==='empty'&&active===+id)openPanel('flstock')
 };
 $('floorBack').onclick=hide;
 $('fitCancel').onclick=()=>{const section=draft>=15;draft=-1;hud();openPanel(section?'flexpand':'fldesign')};
 $('fitCommit').onclick=()=>{if(draft>=0)command('flbuy',draft)};
 $('door').onclick=()=>{const f=current();if(!f.rush){if(f.open)f.open=false;else start(f,false)}sound('click');hud();save()};
 $('rush').onclick=()=>{start(current(),true);sound('win');hud();save()};
 $('restock').onclick=()=>{const f=current();if(f.samples&&!f.sales&&count(f)<size(f))command('flfill',finch);else openPanel('flstock')};
 $('floorHint').onclick=()=>{const g=current().guests.find(g=>g.phase==='ready');if(g)checkout(g.uid);else if($('floorHint').dataset.help==='stock')$('restock').click();else if($('floorHint').dataset.help==='door')$('door').click();else{follow=0;hud()}};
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
 else if(hit==='shelf')openPanel('flstock');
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
 return {depth,count,baseSize,size,get index(){return Math.max(0,active)},setup,show,hide,command,hud,bind,tap,render,panels,tick,inStore,recap,get active(){return active>=0}}
})();
