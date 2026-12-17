'use strict';
const stores=[
 {name:'The Green Door',price:0,rep:0,limit:48,bonus:1.22,color:'#9be652',line:'Our neighbourhood regulars buy in small batches.'},
 {name:'Sunset Wellness',price:1900,rep:8,limit:160,bonus:1.4,color:'#ffa544',line:'The lounge takes larger orders.'},
 {name:'Cloud Nine',price:8500,rep:25,limit:480,bonus:1.65,color:'#b0b7ff',line:'Our flagship rewards large deliveries.'}
];
function retailStart(){
 return {license:false,rep:0,revenue:0,clerk:false,auto:true,licensed:[false,false,false,false],farms:[{},{},{},{}],branches:[null,null,null],shipments:[],history:[]}
}
const sumStock=inv=>Object.values(inv).reduce((s,v)=>s+v.n,0);
function legalCount(){return state.legal.farms.reduce((s,inv)=>s+sumStock(inv),0)}
function putRetail(inv,seed,n,q){
 const old=inv[seed]??{n:0,q:0};inv[seed]={n:old.n+n,q:(old.q*old.n+n*q)/(old.n+n)}
}
function takeRetail(inv,id,n){
 const item=inv[id];if(!item||item.n<n||!Number.isInteger(n)||n<=0)return;
 const q=item.q;item.n-=n;if(item.n===0)delete inv[id];return q
}
function openStore(i){
 const l=state.legal,s=stores[i];
 if(!l.license||state.district<i-1||l.branches[i]||l.rep<s.rep||!purchase(s.price))return;
 l.branches[i]={stock:{},sales:0,orders:0};branch=i;
 if(i===0)giveOpeningStock()
}
// Also called after loading a save that may be waiting for its first delivery.
function giveOpeningStock(){
 const l=state.legal,b=l.branches[0],f=state.floorData[1];
 if(!b||state.path!=='street'||b.openingGift!==undefined)return;
 b.openingGift=null;
 if(l.revenue||l.history.length||l.shipments.length||b.orders||b.sales||sumStock(b.stock)||f?.sales||f?.seq||f?.stock.length||f?.trip||l.branches.slice(1).some(Boolean))return;
 // One pouch for the first regular, then enough for a refill or a second shelf.
 const ids=[0,1].map(seq=>Math.max(0,CustomerRep.shop(CustomerRep.arrival(seq))));
 b.openingGift=ids;
 putRetail(b.stock,ids[0],1,1);
 putRetail(b.stock,ids[1],3,1)
}
function openingRequests(f){
 const gift=state.legal.branches[0]?.openingGift;
 if(!gift||f?.open||f?.seq||f?.sales)return [];
 return gift.map((id,seq)=>{
 const who=CustomerRep.arrival(seq);
 return {id,name:regulars[who][0],stocked:!!f?.stock.some(p=>p.id===id),matches:CustomerRep.shop(who)===id}
 })
}
let source=0,branch=0,product=0,shipmentSize=1,shippingNote='';
function inbound(i){return state.legal.shipments.reduce((n,b)=>n+(b.dest===i?b.n:0),0)}
function branchLimit(i,f=state.floorData[i+1]){
 const kit=f?.kit||[];
 return stores[i].limit+30*kit.slice(15,21).filter(Boolean).length+(kit[9]?200:0)+(kit[10]?800:0)
}
function space(i){return branchLimit(i)-sumStock(state.legal.branches[i].stock)-inbound(i)-Floor.inStore(i+1)}
function capacityLine(i){
 const max=branchLimit(i);
 return (max-space(i))+' / '+max+' flower pouches • '+space(i)+' free'
}
function maxSend(){
 if(!state.legal.branches[branch])return 0;
 return Math.min(state.legal.farms[source]?.[product]?.n??0,space(branch))
}
function sendStock(){
 const l=state.legal,n=Math.trunc(shipmentSize);
 if(!l.license||n>maxSend()||n<=0)return;
 const q=takeRetail(l.farms[source],product,n);
 if(!q)return;
 l.shipments.push({from:source,dest:branch,seed:product,n,q,start:state.seconds,due:state.seconds+10});
 shippingNote=n+' × '+strains[product].name+' on the way to '+stores[branch].name;
 sound('grow');shipmentSize=1
}
function unitRetail(i,id,q){
 // Each shop has a fixed specialty, displayed before the player commits stock.
 const specialty=id%stores.length===i?1.5:1;
 return strains[id].value*(1+.12*Empire.trait(id,2))*stores[i].bonus*specialty*q*prestigeBonus()*(1+.05*priceRanks(id)+.04*state.league.levels[1])
}
function shopOffer(i,id,bulk){
 const s=state.legal.branches[i],item=s?.stock[id];
 const size=[8,16,32][Math.min(2,i)],n=bulk?size:1;
 if(!item||!n||item.n<n)return null;
 const amount=Math.round(n*unitRetail(i,id,item.q)*(bulk?1.35:1));
 return {n,amount}
}
function retailSale(i,id,bulk=false,auto=false){
 const l=state.legal,s=l.branches[i],sale=shopOffer(i,id,bulk);if(!sale)return;
 const {n,amount}=sale;
 if(!takeRetail(s.stock,id,n))return;
 recordStrain(id,n);s.orders++;s.sales+=amount;l.revenue+=amount;l.rep+=bulk?3:1;state.sold+=n;state.co.xp+=bulk?18:8;Records.sale(amount,true);add(amount);
 if(!auto){cashPending+=amount;sound('money');shippingNote=stores[i].name+' sold '+n+' • +'+fmt(amount)}
}
function tickRetail(prev){
 const l=state.legal;if(!l.license)return;
 for(const b of l.shipments)if(b.due<=state.seconds){
 putRetail(l.branches[b.dest].stock,b.seed,b.n,b.q);
 l.history.unshift(b);l.history.length=Math.min(l.history.length,6);
 shippingNote=b.n+' × '+strains[b.seed].name+' delivered to '+stores[b.dest].name
 }
 if(l.shipments.length)l.shipments=l.shipments.filter(b=>b.due>state.seconds);
 // Managers now keep the physical display stocked instead of selling hidden inventory.
 if(l.clerk&&l.auto)l.branches.forEach((s,i)=>{
 const f=state.floorData[i+1];if(!s||!f||!f.open)return;
 if(!f.kit[1])f.kit[1]=true;
 if(f.runner==null&&sumStock(s.stock))f.runner=Number(Object.keys(s.stock)[0])
 })
}
function delivery(farm,dest){
 if(!Empire.legal())return;
 const l=state.legal;
 source=sumStock(l.farms[farm])?farm:l.farms.findIndex(inv=>sumStock(inv));
 if(source<0)source=Empire.licensed(farm)?farm:Empire.homeRoom(true);
 branch=dest;shipmentSize=1;shippingNote='';product=Number(Object.keys(l.farms[source])[0]??0);
 openPanel('delivery')
}
function deliveryPanel(){
 const l=state.legal;
 let html=shippingNote?'<div class="notice">'+shippingNote+'</div>':'';
 const farmInv=l.farms[source];
 if(!farmInv[product])product=Number(Object.keys(farmInv)[0]??0);
 const prices=stores.map((s,i)=>Math.round(unitRetail(i,product,farmInv[product]?.q??1)));
 const routeButtons=l.branches.map((b,i)=>{
 if(!b)return '';
 const quoted=!!farmInv[product];
 const price=quoted?'<span class="quote">'+fmt(prices[i])+' each'+(product%stores.length===i?' ★':'')+'</span>':'';
 return '<button class="route '+(i===branch?'chosen':'')+'" data-cmd="dest-'+i+'">'+price+'<b style="color:'+stores[i].color+'">'+stores[i].name+'</b><small>'+sumStock(b.stock)+' stored • '+inbound(i)+' incoming<br>'+capacityLine(i)+'</small></button>'
 }).join('');

 const inv=l.farms[source],ids=Object.keys(inv);
 if(!inv[product])product=Number(ids[0]??0);
 html+=title('Choose a legal grow room')+'<select id="shipFrom" aria-label="Source farm">'+sites.map((s,i)=>state.lots[i]&&(Empire.licensed(i)||sumStock(l.farms[i]))?'<option value="'+i+'" '+(i===source?'selected':'')+'>'+Empire.siteName(i)+' • '+sumStock(l.farms[i])+' packed</option>':'').join('')+'</select>';
 if(ids.length)html+=title('Choose packed stock')+'<select id="shipSeed" aria-label="Packed strain">'+ids.map(k=>'<option value="'+k+'" '+(+k===product?'selected':'')+'>'+strains[k].name+' • '+pouchCount(inv[k].n)+'</option>').join('')+'</select>';
 else if(!l.shipments.length)html+='<p>No pouches here. Trim a plant in this legal grow room, then choose Grow → Pack.</p>';
 else html+='<p>Your delivery is on the way. Put the pouches on the shelf when they arrive.</p>';
 html+=title('Choose a shop • 10 sec delivery')+routeButtons+(ids.length?'<small>Prices are per pouch when sold. A star means the shop pays 50% extra, already included.</small>':'');
 const max=maxSend();shipmentSize=Math.min(max,Math.max(1,shipmentSize));
 if(max)html+=title('How many pouches?')+'<input type="range" aria-label="Shipment quantity" id="quantity" min="1" max="'+max+'" value="'+shipmentSize+'"><div class="spread">'+btn('1 pouch','size-one')+btn('Half','size-half')+btn('Maximum','size-max')+'</div>'+btn('Send '+shipmentSize+' to '+stores[branch].name,'dispatch',false,'wide');
 else if(ids.length)html+='<p>This branch is full. Sell its stock or select another.</p>';
 for(const b of l.shipments){
 const pct=100-10*Math.ceil(b.due-state.seconds);
 html+=row(Empire.siteName(b.from)+' → '+stores[b.dest].name,b.n+' × '+strains[b.seed].name,clockLabel(b.due-state.seconds))+'<div class="meter"><i style="width:'+pct+'%"></i></div>'
 }
 return html+btn(Floor.active?'Back to inventory':'Visit '+stores[branch].name,Floor.active?'go-flstock':'flvisit-'+(branch+1),false,'wide')
}
function retailPanel(){
 const l=state.legal;
 let html=spread('My stores',fmt(state.cash));
 if(!l.revenue&&!Floor.active){
 const b=l.branches[0];
 if(b&&(sumStock(b.stock)||Floor.inStore(1)))html+='<div class="notice">'+(b.openingGift?'Roxy’s opening gift • 4 free pouches':'Stock ready at The Green Door')+'<small>Visit The Green Door, stock the shelf in Inventory, then tap Open shop.</small></div>';
 else html+=row('Your first shop','Pack buds in your legal grow room. Send stock here, then visit the store and choose Inventory → Fill.',btn('Legal grow room','lot-'+Empire.homeRoom(true)))
 }
 html+='<p>Select a shop to visit it or send stock. The pouch limit includes deliveries, back room stock, shelves and customers’ baskets. It doesn’t limit growing space.</p>';
 if(shippingNote)html+='<p class="green">'+shippingNote+'</p>';
 for(const [i,b] of l.branches.entries()){
 if(!b)continue;
 const f=state.floorData[i+1],qty=f?.stock.length||0,ready=f?.guests.filter(g=>g.phase==='ready').length||0;
 html+='<button class="route '+(i===branch?'chosen':'')+'" data-cmd="dest-'+i+'"><b>'+stores[i].name+' • '+(f?.open?'Open':'Closed')+'</b><small>'+(ready?ready+' waiting • ':'')+qty+' / '+(f?Floor.size(f):2)+' on shelf • '+sumStock(b.stock)+' stored • '+inbound(i)+' incoming<br>'+capacityLine(i)+'</small></button>'
 }
  const s=l.branches[branch],v=stores[branch];
 html+='<div class="tabs">'+btn('Visit '+v.name,'flvisit-'+(branch+1))+btn('Send stock','supplyto-'+branch)+'</div>';
 html+=title(v.name)+'<p>'+v.line+' '+fmt(s.sales)+' in total sales.</p>';
 const orderSize=[8,16,32][Math.min(2,branch)];
 html+=title('Bulk orders')+'<p>Sell '+orderSize+' pouches of one strain straight from the back room for 35% more. No checkout needed.</p>';
 if(!sumStock(s.stock))html+='<small>Send a delivery or return pouches from your shelves first.</small>';
 for(const k of Object.keys(s.stock)){
 const bulk=shopOffer(branch,k,true);
 html+=row(strains[k].name,pouchCount(s.stock[k].n)+' in the back room',btn(bulk?'Sell '+orderSize+' for '+fmt(bulk.amount):'Need '+(orderSize-s.stock[k].n)+' more','bulk-'+k,!bulk))
 }
 html+=title('Expand • '+l.rep+' shop rep')+'<p>Each checkout earns 1 shop reputation. A bulk order earns 3. Your shops share this score.</p>';
 stores.forEach((d,i)=>{if(!l.branches[i])html+=row(d.name,'Stores '+d.limit+' pouches • 14 × '+(9+3*Floor.included(i+1))+' floor tiles<br>Needs '+d.rep+' shop rep'+(state.district<i-1?' and '+districts[i-1][0]:''),btn('Buy '+fmt(d.price),'branch-'+i,state.district<i-1||state.cash<d.price||l.rep<d.rep))});
 html+=row('Retail manager','From level 15. Handles checkout and refills shelves at open shops. You still send deliveries.',btn(l.clerk?l.auto?'Pause':'Resume':'Hire $75k','clerk',!l.clerk&&(state.cash<75000||playerLevel()<15)))
 return html
}
// Shared storage is independent of the footprint of a specific farm.
const warehouseTiers=[
 {space:0},{space:250,level:5,price:1200},{space:1250,level:14,price:25000},
 {space:5250,level:26,price:300000},{space:21250,level:45,price:4000000},
 {space:85250,level:75,price:60000000}
];
const warehouseSpace=()=>warehouseTiers[state.supply?.warehouse||0].space;
const warehouseOffer=()=>warehouseTiers[(state.supply.warehouse||0)+1];
// Only sell packed Underground stock. Keep eight of each and move the cheapest first.
function surplusQuote(){
 let left=stock()-Math.floor(capacity()*.6),amount=0,n=0;
 const lines=[];
 if(left>0&&Empire.street()){
 const lots=state.stock.flatMap((count,id)=>count>8?[{id,count,unit:rate(id)*(state.co.quality[id]??1)}]:[]);
 for(const {id,count,unit} of lots.sort((a,b)=>a.unit-b.unit)){
 const qty=Math.min(left,count-8);
 lines.push({id,qty});amount+=Math.floor(qty*unit*.6);n+=qty;left-=qty;
 if(!left)break
 }
 }
 return {lines,n,amount}
}
function sellSurplus(auto=false){
 const {lines,n,amount}=surplusQuote();
 if(!n||!Number.isSafeInteger(amount)||amount<=0)return;
 for(const line of lines){
 state.stock[line.id]-=line.qty;recordStrain(line.id,line.qty)
 }
 state.supply.cleared=(state.supply.cleared||0)+n;
 state.sold+=n;Records.sale(amount);add(amount);
 if(!auto){sound('money');toast(n+' pouches sold • +'+fmt(amount))}
}
function storageOptions(){
 const next=warehouseOffer(),tier=state.supply.warehouse||0;
 let h=row('Warehouse • '+tier+' / 5',next?'Add '+(next.space-warehouseSpace()).toLocaleString('en-US')+' shared storage spaces • Level '+next.level:'Fully expanded',
 next?btn('Expand '+fmt(next.price),'warehouse',playerLevel()<next.level||state.cash<next.price):'Max');
 if(!Empire.street())return h;
 const {n,amount}=surplusQuote(),on=state.supply.pickup;
 h+=row('Underground surplus',n?'Sell '+n+' pouches • Cheapest first':'Available when Underground pouches fill over 60% of farm storage.',
 btn(n?'Sell for '+fmt(amount):'No surplus','surplus',!n));
 h+='<p>Get 60% of the normal price. Sales stop at 60% storage or 8 pouches per strain. Loose buds, tins and legal stock stay put.</p>';
 h+=row('Clerk pickup'+(on&&!employed('shop')?' • Paused':''),state.items.shop?'Every 30s your active clerk checks for 80% packed Underground stock and sells the surplus, even away.':'Hire a sales clerk for automatic surplus sales at 80%.',
 state.items.shop?btn(on?'Turn off':'Enable','pickup'):btn('View crew','crew'));
 return h
}
function legalAction(what,id,n){
 const l=state.legal;
 switch(what){
 case 'warehouse':{
 const offer=warehouseOffer();
 if(offer&&playerLevel()>=offer.level&&purchase(offer.price)){
 state.supply.warehouse=(state.supply.warehouse||0)+1;toast('Warehouse expanded • '+capacity()+' spaces')
 }
 break
 }
 case 'pickup':if(Empire.street()&&state.items.shop)state.supply.pickup=!state.supply.pickup;break;
 case 'surplus':if(modal==='stash')sellSurplus();break;
 case 'supplyto':delivery(state.site,n);break;
 case 'from':delivery(n,state.legal.last);break;
 case 'dest':branch=n;shipmentSize=1;break;
 case 'branch':openStore(n);break;
 case 'size':shipmentSize=id==='one'?1:id==='half'?Math.ceil(maxSend()/2):maxSend();break;
 case 'dispatch':sendStock();break;
 case 'retail':case 'bulk':retailSale(branch,n,what==='bulk');break;
 case 'clerk':if(l.clerk)l.auto=!l.auto;else if(playerLevel()>=15&&purchase(75000))l.clerk=true;break
 }
}


// A unit belongs to one location until checkout. Count flower separately from merchandise.
function stashLedger(){
 const l=state.legal,loose=state.loose.reduce((sum,b)=>sum+b.n,0);
 const trimmed=state.loose.reduce((sum,b)=>sum+(b.legal?b.n:0),0),farms=legalCount();
 let transit=l.shipments.reduce((s,b)=>s+b.n,0);
 let shelf=0,held=0,back=0;
 for(let i=0;i<l.branches.length;i++){
 const branch=l.branches[i];if(!branch)continue;
 back+=sumStock(branch.stock);
 const f=state.floorData[i+1];if(!f)continue;
 shelf+=f.stock.filter(p=>p.id<1000).length;
 held+=f.guests.reduce((n,g)=>n+Floor.basket(g).filter(p=>p.id<1000).length,0);
 if(f.trip?.pack.id<1000)transit++
 }
 const licensed=trimmed+farms+transit+back+shelf+held;
 const door=stock(),store=Floor.inStore(0),packed=door+farms;
 const street=loose-trimmed+door+store;
 const roomLoose=Empire.licensed()?trimmed:loose-trimmed,roomPacked=Empire.licensed()?farms:door;
 return {loose,packed,roomLoose,roomPacked,door,store,trimmed,farms,transit,shelf,held,back,licensed,street,total:street+licensed}
}
function stashPage(){
 const v=stashLedger();
 const taken=used(),limit=capacity();
 let h=spread('Farm storage',taken+' / '+limit+' used');
 h+='<div class="meter"><i style="width:'+Math.min(100,taken/limit*100)+'%;background:'+(taken>=limit*.85?'#ff9140':'#b0f256')+'"></i></div>';
 if(taken>=limit*.85)h+='<p>'+Math.max(0,limit-taken)+' spaces left. Expand storage, sell pouches or send packed legal stock to a store.</p>';
 h+='<p>Each loose bud or packed pouch takes 1 space. Sending pouches to a store frees up farm storage.</p>';
 for(const law of [false,true]){
 if(law?!Empire.legal():!Empire.street())continue;
 const n=law?v.trimmed:v.loose-v.trimmed;
 h+=row(law?'Legal':'Underground',n+' loose buds • '+pouchCount(law?v.farms:v.door),law===Empire.licensed()?btn('Pack','pack',!n):btn('Visit','lot-'+Empire.homeRoom(law)))
 }
 if(state.co.products.length)h+=row('Collector tins',state.co.products.length+' tins • 4 spaces each',4*state.co.products.length);
 h+=storageOptions();
 if(Empire.legal()){
 h+=title('Dispensaries');
 if(v.farms)h+=btn('Send stock • '+v.farms+' packed','from-'+state.site,false,'wide');
 for(const [label,key] of [['In transit','transit'],['Store back rooms','back'],['On display','shelf'],['Held by shoppers','held']])h+=row(label,'',v[key]);
 h+=btn('Manage dispensaries','go-legal',false,'wide')
 }
 return h+'<p>The leaf counter shows loose buds. Tap Pouches to return to this breakdown.</p>'
}
