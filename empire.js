'use strict';
const Empire=(()=>{
 const families=['Hybrid','Sativa','Indica'];
 const names=['OG Kush','Purple Haze','Northern Lights','Blue Dream','Durban Poison','Granddaddy Purple','White Widow','Jack Herer','Blueberry','Girl Scout Cookies','Super Lemon Haze','Bubba Kush','Gorilla Glue','Maui Wowie','Purple Kush','Wedding Cake','Strawberry Cough','Hindu Kush','Gelato','Acapulco Gold','Grape Ape','Pineapple Express','Super Silver Haze','Afghan Kush','Runtz','Amnesia Haze','Blackberry Kush','Chemdawg','Tangie','LA Confidential'];
 const costs=[0,18000,420000,7900000,145000000,2600000000,52000000000,1100000000000];
 const targets=[0,30,200,900,3600,13500,48000,160000];
 const levels=[1,6,14,25,40,65,100,150];
 let city=0,family=0,bulk=false,parents,orbit,choices;
 function init(){
 shopSeeds.forEach((id,k)=>{
 
 const s=strains[id];s.family=families[k%3];s.name=names[k];
 s.level=[1,1,1,1,2,3,4,5,6,7,9,11,13,15,18,21,24,28,32,36,40,46,52,59,66,75,85,95,110,125][k];
 s.value=Math.ceil(12*1.42**k);s.time=Math.round(180*1.18**k);s.qty=4+Math.floor(k/4.8);
 s.rarity=Math.floor(k/5)
 });
 
 [strains[1].name,strains[shopSeeds[1]].name]=[strains[shopSeeds[1]].name,strains[1].name];
 [strains[1].family,strains[shopSeeds[1]].family]=[strains[shopSeeds[1]].family,strains[1].family];
 hybridIds.length=256;
 parents=[[...shopSeeds.filter((_,k)=>k%2===0),finch],[...shopSeeds.filter((_,k)=>k%2===1),finch+1]];
 for(let k=0;k<256;k++){
 const s=strains[hybridIds[k]],a=strains[parents[0][k>>4]],b=strains[parents[1][k%16]];
 s.value=Math.round(Math.max(a.value,b.value)*1.48+55);s.time=Math.max(a.time,b.time)+90;s.family='Mix';s.qty=Math.max(a.qty,b.qty)+1
 }
 orbit=strains.length;
 ['Quasar Kush','Saturn Silk','Andromeda OG'].forEach((name,i)=>strains.push({name,look:33+i,time:1800*(i+1),value:5000000*(i+1),qty:12,rarity:5,family:'Cosmic'}));
 choices=[...shopSeeds,...hybridIds,...Array.from({length:10},(_,j)=>262+j).slice(0,4),...Array.from({length:9},(_,j)=>finch+j)];
 districts.push(['Orion Station',costs[7],'Star merchant']);
 districts.forEach((d,i)=>d[1]=costs[i]);
 const bases=sites.slice();
 sites[1].price=1800;sites[2].price=17000;sites[3].price=165000;
 // Keep prices increasing across district boundaries, even after a mega facility.
 const entry=[0,210000,600000,2600000,20000000,260000000,5200000000,110000000000];
 const multiples=[[1,1.3,1.7,2.2],[1,1.5,2.2,3.2],[1,2,4,6],[1,2,4,8]];
 for(let d=1;d<8;d++)bases.forEach((b,k)=>{
 const price=entry[d]*multiples[Math.min(3,d-1)][k];
 sites.push({...b,name:districts[d][0]+' • '+(d===7?['Pod','Moon bay','Star hangar','Orbital dome']:['Loft','Workshop','Hangar','Complex'])[k],price:Math.round(price),wings:[]})
 });
 sites.push({...bases[0],name:'Legal grow room'});
 // Each new district adds another full production wing per property. Existing
 // main rooms keep their IDs, grid coordinates, plants, equipment and furniture.
 for(let i=4;i<32;i++){
 const property=sites[i];
 for(let j=1;j<=Math.floor(i/4);j++){
 property.wings.push(sites.length);
 sites.push({...bases[3],parent:i,name:property.name+' • Wing '+j,price:0})
 }
 }
 for(let j=3;j<9;j++)stores.push({name:['Canyon Leaf','Redwood','The Mirage','Royal Gardens','Lunar Lounge','Orbit Exchange'][j-3],price:Math.ceil(costs[j-1]*.48),rep:25*j,limit:500*j,bonus:1.45+j*.2,color:'#75e9f2',line:'Regional dispensary • '+districts[j-1][0]})
 }
 const legal=()=>state.path==='legal'||state.dual,street=()=>state.path==='street'||state.dual;
 const licenseCost=5000,licenseLevel=5;
 const requirement=()=> 'Level '+licenseLevel+' • '+fmt(licenseCost);
 const canExpand=()=>!state.dual&&playerLevel()>=licenseLevel&&state.cash>=licenseCost;
 // Keep district property IDs 0–31 stable. Older legal starts retain their studio at 0.
 const second=32,licensed=(i=state.site)=>!!state.legal.licensed[i];
 const homeRoom=law=>law===(state.path==='legal')?0:second;
 const main=i=>sites[i].parent??i;
 const shell=i=>i>second?3:i%4;
 const homeCity=()=>state.site===second?0:Math.floor(main(state.site)/4);
 const propertyCount=s=>s.lots.slice(0,second+1).filter(Boolean).length;
 const roomIds=i=>[i,...(sites[i].wings||[])];
 const squares=i=>roomIds(i).reduce((n,j)=>n+(state.lots[j]?.length||sites[j].cols*sites[j].rows),0);
 function wings(i=main(state.site)){
 if(!sites[i].wings||!state.lots[i])return '';
 return '<div class="wingList">'+roomIds(i).map((j,k)=>{
 const lot=state.lots[j],ready=lot?.filter(p=>p.progress>=1).length;
 const label=k?'Wing '+k:'Main';
 return btn(label+'<small>'+(ready?ready+' ripe':(lot?Rig.fitted(Rig.get(j)):0)+' / '+sites[j].cols*sites[j].rows+' pots')+'</small>','lot-'+j,j===state.site,j===state.site?'currentWing':'')
 }).join('')+'</div>'
 }
 function visit(i){
 if(!sites[i]||!Number.isInteger(i)||(!state.dual&&i===second))return;
 const root=main(i);
 if(root!==second&&Math.floor(root/4)>state.district)return;
 if(!state.lots[i]){
 if(i===second)return;
 if(i!==root){
 if(!state.lots[root])return;
 state.legal.licensed[i]=licensed(root)
 }else{
 if(playerLevel()<gate(i)||!purchase(sites[i].price))return;
 state.legal.licensed[i]=licensed();burst(32,true)
 }
 state.lots[i]=newLot(i);state.rooms[i]=Rig.room(i)
 }
 enterFarm(i);closePanel();
 if(sites[root].wings&&i===root)toast('Tap Grow to visit your '+sites[root].wings.length+' extra wing'+(root>=8?'s':''))
 }
 const siteName=i=>i===0||i===second?licensed(i)?'Legal grow room':state.dual?'Underground':'Basement':sites[i].name;
 function setupRooms(){
 state.legal.licensed[0]=state.path==='legal';
 if(!state.dual)return;
 state.legal.licensed[second]=!licensed(0);
 state.lots[second]??=newLot(second);
 state.rooms[second]??=Rig.room(second,false,true)
 }
 function switchRoom(){
 if(!state.dual)return '';
 const i=homeRoom(!licensed());
 return row(siteName(i),licensed(i)?'Supply your dispensaries':'Supply door customers',btn('Visit','lot-'+i))
 }
 const gate=i=>Math.max(levels[Math.floor(i/4)],levelGates[i%4]);
 function setup(){
 const old=state.path===undefined;
 if(old)state.dual=state.legal.license;
 state.path??='street';
 if(!Number.isFinite(state.cash))state.cash=Number.isFinite(state.bank)?state.bank:0;
 if(!Number.isFinite(state.earned))state.earned=state.cash;
 state.supply??={seeds:{0:3},water:6,tiers:{},depots:0};
 state.supply.fertiliser??=0;
 if(old)for(const id of employees)if(state.items[id])state.supply.tiers[id]=4;
 while(state.lots.length<sites.length)state.lots.push(null);while(state.rooms.length<sites.length)state.rooms.push(null);
 for(let i=0;i<sites.length;i++){state.legal.farms[i]??={};state.legal.licensed[i]??=state.path==='legal'}
 while(state.legal.branches.length<stores.length)state.legal.branches.push(null);
 state.legal.last??=0;
 setupRooms();
 city=homeCity();family=0;bulk=false;
 refresh()
 }
 function refresh(){

 $('game').classList.toggle('lawful',!street());
 $('tradeName').textContent=street()?'Sell':'Stores';
 }
 const price=i=>Math.max(2,Math.ceil(strains[i].value*.48));
 const available=i=>state.supply.seeds[i]||0;
 const quota=k=>k<4?0:Math.ceil(8*1.26**(k-4)/4)*4;
 const soldBefore=k=>state.strainSales[shopSeeds[k-1]]||0;
 const canBuy=i=>{
 const k=shopSeeds.indexOf(i);
 return k<0?i>=orbit?state.district===7:state.owned[i]:state.owned[i]||playerLevel()>=strains[i].level&&soldBefore(k)>=quota(k)
 };
 function seedRequirement(id){
 const k=shopSeeds.indexOf(id);
 if(k<4)return '';
 return 'Reach level '+strains[id].level+' and sell '+quota(k)+' pouches of '+strains[shopSeeds[k-1]].name+'. Sold '+soldBefore(k)+' so far.'
 }
 function milestone(id){
 const k=shopSeeds.indexOf(id)+1,i=shopSeeds[k];
 if(k<4||i===undefined||state.owned[i])return '';
 return row('Next seed • '+strains[i].name,soldBefore(k)+' / '+quota(k)+' sold • Level '+strains[i].level,canBuy(i)?btn('Shop','go-shop'):'')
 }
 function recordSale(id,n){
 const k=shopSeeds.indexOf(id)+1;
 if(!k||k>=shopSeeds.length)return;
 const prior=soldBefore(k);
 state.strainSales[id]=prior+n;
 if(prior<quota(k)&&prior+n>=quota(k)&&!state.owned[shopSeeds[k]]){
 const next=strains[shopSeeds[k]];
 if(!simulatingAway)toast((canBuy(shopSeeds[k])?'Unlocked • ':'Sales goal met • ')+next.name);if(!document.hidden&&!simulatingAway)burst(12,true)
 }
 }
 const seedLabel=i=>seedTitle(i)+' • '+(strains[i].family||'Special')+(mastery(i)?' • Badge '+mastery(i):'');
 function supply(){
 const packs=(cmd,small,large,a,b)=>'<div class="supplyChoices">'+btn('Buy '+small+' for '+fmt(a),cmd[0],state.cash<a)+btn('Buy '+large+' for '+fmt(b),cmd[1],state.cash<b)+'</div>';
 let h='';
 h+=row('Water • '+state.supply.water+' left','Each plant needs 1 water. Linked pots share a tank.',packs(['waterbuy-10','waterbuy-100'],10,100,10,90));
 h+='<div class="feedShop">'+spread('Fertiliser',state.supply.fertiliser+' doses')+'<small>Drag Feed across growing plants. Each dose adds 2 buds and 10 quality.</small><div class="feedPacks">'+[1,10,50].map(n=>btn('Buy '+n+' for '+fmt(n*dosePrice),'fert-'+n,state.cash<n*dosePrice)).join('')+'</div></div>';
 h+=title('Buy seeds')+'<div class="filters">'+['All','Hybrid','Sativa','Indica','Special'].map((n,i)=>filterButton(n,'family-'+i,family===i)).join('')+'</div>';
 h+='<p>Each seed grows one plant. Times and harvests are estimates. Sell the listed strain to unlock more seeds.</p>';
 const ids=choices.filter(i=>family===4?!shopSeeds.includes(i)&&canBuy(i):shopSeeds.includes(i)&&(!family||strains[i].family===families[family-1]));
 for(const i of ids){
 const cost=price(i),ok=canBuy(i),k=shopSeeds.indexOf(i);
 const value=licensed()?Math.round(unitRetail(state.legal.last,i,1)):rate(i);
 const details=!ok&&k>=4?seedRequirement(i):available(i)+' in stock • Grows in '+durationLabel(duration(i))+'<br>'+qty(i)+' buds at about '+fmt(value)+' each';
 h+=row(seedLabel(i),details,ok?packs(['packseed-'+i,'tenseed-'+i],1,10,cost,10*cost):btn('Locked','none',true))
 }
 if(family===4&&!ids.length)h+='<p>Unlock special seeds through store sales, league and mixing desk.</p>';
 return h
 }
 function sowTargets(){
 if(bulk==='pair'){
 const a=Rig.rack(selected);return a?slots().slice(a.left,a.left+2):[]
 }
 return bulk?slots():[slots()[selected]]
 }
 function plantingGroup(i){
 const group=sowTargets().filter(p=>Rig.canPlace(p,state.site,i)).slice(0,available(i));
 return bulk&&group.length<2?[]:group
 }
 function sowMenu(){
 let h=spread(bulk==='pair'?'Linked pair':bulk?'Plant All':'Plant • Plot '+(selected+1),bulk===true?nugBalance():state.supply.water+' water');
 if(bulk===true)h+='<p>Spend 1 Golden Nug to plant the quantity shown in this room. Uses your seeds. Tap a single pot to plant for free.</p>';
 const licensed=state.legal.licensed[state.site],shop=state.legal.last;
 h+='<p>Estimated sale price per bud • '+(licensed?stores[shop].name:'Door customers')+'. Quality and bonuses affect the final sale.</p>';
 const ids=Object.keys(state.supply.seeds).map(Number).filter(available);
 for(const i of ids){
 const n=plantingGroup(i).length;
 const sale=licensed?Math.round(unitRetail(shop,i,1)):rate(i);
 const label=n?'Plant '+n+(bulk===true?' • 1 Golden Nug':''):bulk?available(i)<2?'Need 2 seeds':'Need 2 free pots':'Check linked pot';
 h+=row(seedLabel(i)+'<strong class="budQuote">'+fmt(sale)+' / bud</strong>',available(i)+' in stock • '+qty(i)+' buds per plant • Grows in '+durationLabel(duration(i)/Rig.profile(Rig.get()).speed),btn(label,'sow-'+i,!n||bulk===true&&!canSpendNug()))
 }
 if(!ids.length)h+='<p>No seeds in storage.</p>';
 return h+btn('Buy seeds & water','go-shop',false,'wide')
 }
 function choose(all=false){
 if(all===true&&!canSpendNug())return;
 bulk=all;openPanel('sow')
 }
 function sow(i){
 if(modal!=='sow'||!available(i)||bulk===true&&!canSpendNug())return;
 const p=slots()[selected];let planted=0;
 const group=plantingGroup(i);
 for(const target of group)if(place(target,state.site,i))planted++;
 if(!planted)return;
 if(bulk===true){state.league.goldenNugs--;toast('Planted '+planted+' • 1 Golden Nug spent')}
 group.forEach(Feedback.sprout);state.active=i;closePanel();sound('grow');checkGoals();
 if(!bulk&&!p.water&&!employed('waterer'))toast(Rig.rack(selected)?'Fill the tank':needsHold(p)?'Hold the plant to water':'Tap the plant to water')
 }
 function plot(){
 const r=Rig.get(),room=Rig.fitted(r)<Rig.coverage(r);
 return spread('Floor square '+(selected+1),fmt(state.cash))+row('Soil pot','One plant • reusable • '+(Rig.coverage(r)-Rig.fitted(r))+' lamp spaces free',btn('Buy pot $60','buyplot',!room||state.cash<60))+
 (!room?'<p>This room needs more lighting before another plot will work.</p>'+btn('Review lights and power','equip',false,'wide'):'')
 }
 function plant(){
 const p=slots()[selected];if(p.seed===null)return sowMenu();
 return spread(strains[p.seed].name,plotStatus(p))+row('Expected harvest',harvestSize(p)+' buds • '+grade(p)+'% quality',p.legal?'Licensed':'Underground')+
 (Rig.get().light>0?row('UV • '+Rig.profile(Rig.get()).name,'Bloom growth '+Math.floor((p.bloom||0)*100)+' / 75% for +1 bud',btn('Lights','equip')):'')+
 row('Strain level '+mastery(p.seed)+' / 5',strainBadges(p.seed,true),btn('Badges','go-book'))+
 feedPlant(p)+
 (Rig.rack(selected)?btn('Rack settings','hydro',false,'wide'):btn('Move to another pot','move',false,'wide'))+btn('Boosts','boosts',false,'wide')
 }
 const extensionCost=600;
 const canExtend=()=>[0,second].includes(state.site)&&slots().length===8;
 function expansion(){
 if(!canExtend())return '';
 return row('Add 4 growing squares','8 → 12 in this room. Front furniture moves forward. Pots ($60 each) and lighting sold separately.',btn('Expand '+fmt(extensionCost),'extend',state.cash<extensionCost))
 }
 function nextStep(){
 const lot=slots(),r=Rig.get(),v=stashLedger(),law=licensed();
 const tip=(text,label,cmd)=>'<div class="notice"><div>Roxy’s tip<small>'+text+'</small></div>'+btn(label,cmd)+'</div>';
 if(lot.some(p=>p.seed!==null&&!p.water)&&!state.supply.water)return tip('You’re out of water. Buy a refill before tending the blue drops.','Buy water','go-shop');
 if(v.roomLoose)return tip('Pack each loose bud into a pouch before selling it. Slide the handle right or hold it down.','Pack','pack');
 if(law&&v.farms)return tip('Choose a store, send your pouches, then use Inventory → Fill when they arrive.','Send stock','from-'+state.site);
 if(!law&&v.door&&state.queue.length)return tip('A buyer is at the door. Tap their portrait to see their order.','Sell','go-sell');
 const dry=lot.findIndex(p=>p.seed!==null&&!p.water);
 if(dry>=0)return Rig.rack(dry)?tip('Select the linked pots in Pots & hydro and refill their tank.','Check tank','dryplot-'+dry):tip('Blue drops mean a plant needs water. '+(state.items.tapWater?'Tap it to water.':'Hold the plant for one second to water it.'),'Find plant','dryplot-'+dry);
 if(lot.some(p=>p.progress>=1))return tip('Gold outlines mark ripe plants. Swipe across the buds to cut them.','Trim','nexttrim');
 if(!legal()&&canExpand())return tip('Open your first dispensary for '+fmt(licenseCost)+'. It includes a separate legal grow room.','View licence','go-cartel');
 if(lot.some((p,i)=>p.seed===null&&Rig.installed(i))&&Object.values(state.supply.seeds).some(Boolean))return tip('Choose a seed for an empty pot. Planting one at a time is free.','Choose seed','plantone');
 if(!Object.values(state.supply.seeds).some(Boolean))return tip('Buy seeds to keep planting. Selling a variety unlocks later seeds.','Seeds','go-shop');
 if(r.light<0)return tip('This room is empty. Install a starter lamp for $65, then buy your first pot for $60.','Add lighting','equip');
 if(state.cash<60&&lot.some(p=>p.seed!==null))return tip('Your plants are growing. When a plant turns gold, tap it to trim the buds.','View room','close');
 if(Rig.fitted(r)>=Rig.coverage(r)&&Rig.fitted(r)<lot.length)return tip('Add a UV rail to light four pots. Each cabinet gives the room three more power.','Lights','equip');
 if(Rig.fitted(r)===lot.length)return tip('All squares have pots. Open Properties to expand your business.','Properties','places');
 if(law&&!state.legal.revenue)return tip('Send pouches to a store. Visit it, choose Inventory → Fill and tap Open shop.','View stores','go-legal');
 return tip('Add a reusable pot for $60. Select a bare square in Pots & hydro to choose its position.','View pots','hydro')
 }
 function grow(){
 const r=Rig.get(),lot=slots(),free=lot.filter((p,i)=>p.seed===null&&Rig.installed(i)).length;
 const loose=stashLedger().roomLoose,ripe=lot.filter(p=>p.progress>=1).length;
 return spread(siteName(state.site),Rig.fitted(r)+' / '+lot.length+' pots')+wings()+nextStep()+
 '<p>Tap a square to tend it. + Plant • − Add pot<br>💧 Needs water • ✓ Ready to trim • H Linked pot</p>'+Rig.grid(true)+
 '<div class="tabs">'+btn('Power & lights','equip')+btn('Pots & hydro','hydro')+btn('Properties','places')+'</div>'+switchRoom()+expansion()+
 (!state.items.tapWater&&playerLevel()>=upgrades.tapWater[3]?row('Tap watering available','Switch from holding to tapping • '+fmt(upgrades.tapWater[2]),btn('Gear','shopgear')):'')+
 row('Plant one',free+(free===1?' empty pot • ':' empty pots • ')+state.supply.water+' water in storage',btn('Plant','plantone',!free))+
 row('Plant All • 1 Golden Nug',nugBalance()+' available. Plant 2 or more pots with the same strain.',canSpendNug()?btn('Choose seeds','fill',free<2):btn('Earn Golden Nugs','league'))+
 row('Ready to trim',ripe===1?'1 mature plant':ripe+' mature plants',btn('Trim','nexttrim',!ripe))+
 row('Pack harvest',loose+(loose===1?' loose bud':' loose buds')+' • '+pouchCount(pressSize())+' per pull',btn('Pack','pack',!loose))+

 (legal()&&legalCount()?row('Packed for stores',legalCount()+' ready across all farms',btn('Send stock','from-'+state.site)):'')+
 row('Lighting',Rig.fitted(r)+(Rig.fitted(r)===1?' pot lit • Room for ':' pots lit • Room for ')+(Rig.coverage(r)-Rig.fitted(r))+' more',btn('Manage lights','equip'))
 }
 function mixIndex(a,b){const x=parents[0].indexOf(a),y=parents[1].indexOf(b);if(x>=0&&y>=0)return hybridIds[16*x+y]}
 const trait=(id,k)=>state.mixRanks?.[id]?.[k]||0;
 const traitPoints=id=>1+mastery(id)-trait(id,0)-trait(id,1)-trait(id,2);
 const unseenPairings=exclude=>hybridIds.filter((i,j)=>i!==exclude&&!state.owned[i]&&state.owned[parents[0][j>>4]]&&state.owned[parents[1][j%16]]);
 function genes(){
 const level=playerLevel();
 let h=spread('Discovered mixes',state.co.discoveries+' / 256');
 if(level<8)return h+'<p>Reach level 8 to mix two seed cards. Buy varieties from the shop to build your parent collection.</p>'+link('Buy seeds','shop');
 const opts=parents.map(group=>group.filter(i=>state.owned[i]));
 if(!opts[0].includes(parentA))parentA=opts[0][0];
 if(!opts[1].includes(parentB))parentB=opts[1][0];
 h+='<p>Pair two strains you’ve collected. Discovering a new mix gives you 3 seeds and 1 point to improve it. You keep both parents.</p>';
 const select=(id,g,current)=>'<label>'+(id==='parentA'?'Base strain':'Accent strain')+'<select id="'+id+'">'+g.map(i=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+strains[i].name+'</option>').join('')+'</select></label>';
 if(parentA==null||parentB==null){
 const missing=opts.map((group,k)=>group.length?'':'Buy '+strains[parents[k][0]].name+' for your first '+(k?'accent':'base')+' strain.').filter(Boolean);
 return h+'<div class="notice">'+missing.join(' ')+'</div>'+link('Buy seeds','shop')
 }
 const i=mixIndex(parentA,parentB),s=strains[i];
 h+='<div class="cross">'+select('parentA',opts[0],parentA)+' + '+select('parentB',opts[1],parentB)+'</div>';
 const known=state.owned[i],points=traitPoints(i),ranks=[0,1,2].map(k=>trait(i,k));
 const value=licensed()?Math.round(unitRetail(state.legal.last,i,1)):rate(i);
 const card=(id,turn)=>'<svg viewBox="0 0 90 102"><g transform="rotate('+turn+' 45 51)"><rect x="10" y="5" width="70" height="92" rx="10" stroke="#112220" stroke-width="5" fill="'+Yard.seedColor(id)+'"/><rect x="15" y="10" width="60" height="82" rx="7" stroke="#fff0ae" stroke-width="2" fill="#151f2680"/><use href="#leaf" x="17" y="22" width="56" height="56"/></g></svg>';
 h+='<div class="mixPreview" style="--a:'+Yard.seedColor(parentA)+'77;--b:'+Yard.seedColor(parentB)+'99"><div class="parents">'+card(parentA,-8)+' + '+card(parentB,8)+'</div><h2>'+seedTitle(i)+'</h2><div class="mixStats"><span><b>'+qty(i)+'</b>buds</span><span><b>'+durationLabel(duration(i))+'</b>grow time</span><span><b>'+fmt(value)+'</b>per bud</span></div></div>';
 if(!known){
 const fee=discoveryFee();
 h+='<p>Pay once to unlock this strain. The price is '+(research(4)?3:6)+' times the two seed prices combined ('+fmt(price(parentA))+' + '+fmt(price(parentB))+').</p>'+btn('Unlock mix for '+fmt(fee),'mix',state.cash<fee,'wide')
 }
 else{
 h+=spread('Traits • '+mastery(i)+' / 5 trims',points+' to spend');
 h+='<p>Each of the first five trims earns a point. Spend up to three per trait. Reassign for free. Changes apply to this mix across all farms.</p>';
 ['Yield • +1 bud','Speed • +10%','Value • +12%'].forEach((name,k)=>h+=row(name,'●'.repeat(ranks[k])+'○'.repeat(3-ranks[k]),btn('Spend 1 point','trait-'+k,!points||ranks[k]===3)));
 h+=btn('Refund points','trait-reset',!ranks.some(Boolean))+' '+btn('Open Grow • '+available(i)+' seeds','work')
 }
 if(unseenPairings(i).length)h+=btn('Find an undiscovered pair','shuffle',false,'wide');
 else if(known)h+='<p>'+(state.co.discoveries===256?'Every pairing discovered!':'All your current pairings are known. Collect a new parent to find more mixes.')+'</p>';
 const mine=hybridIds.filter(id=>state.owned[id]);
 if(mine.length)h+='<details><summary>My mixes • '+mine.length+'</summary>'+mine.map(id=>row(seedTitle(id),traitPoints(id)+' unspent points',btn('View','recipe-'+id))).join('')+'</details>';
 return h+
 '<p>Available parents • '+opts[0].length+' / 16 bases and '+opts[1].length+' / 16 accents. Unlock more through shop purchases and Rae’s second visit.</p>'+
 parents.map((g,k)=>row(k?'Missing accents':'Missing bases',g.filter(i=>!state.owned[i]).map(i=>strains[i].name).join(', ')||'Complete','')).join('')+link('Seed shop','shop')
 }

 function unlockable(){
 return state.district<7&&state.sold>=targets[state.district+1]&&playerLevel()>=levels[state.district+1]&&state.lots.slice(state.district*4,state.district*4+4).some(Boolean)
 }
 function map(){
 const d=state.district,n=d+1,other=street()?'The Green Door':'Underground';
 let h=spread('Empire • '+(d+1)+' / 8',fmt(state.cash))+countyMap(d);
 h+=row(state.dual?'Both businesses':street()?'Underground':'Legal retail','Door sales +'+d*20+'% • '+fmt(income())+'/s',btn('Properties','places'));
 if(!state.dual)h+=row(other,(street()?'Legal grow room + 4 free pouches':'Unlock door customers')+' • Level '+licenseLevel,btn('Open '+fmt(licenseCost),'dual',!canExpand()));
 else h+=switchRoom()+row('Dispensaries','Send pouches from your legal grow room.',btn('My stores','go-legal'));
 if(n<8){
 h+=title('Next • '+districts[n][0])+row('District requirements','Level '+playerLevel()+' / '+levels[n]+' • '+state.sold+' / '+targets[n]+' items sold • own a property in '+districts[d][0],btn('Claim '+fmt(costs[n]),'claim',!unlockable()||state.cash<costs[n]))
 }else h+='<p>Orion Station • stock cosmic seeds under Shop → Seeds → Special. Offworld visitors now shop at your counters.</p>';
 districts.forEach(([name],i)=>{if(i<=d)h+=row(name,state.lots.slice(4*i,i*4+4).filter(Boolean).length+' / 4 properties',btn('Properties','city-'+i))});
 const dep=state.supply.depots,price=5000*2**dep;
 return h+row('Distribution network • '+dep,'Each upgrade adds 5% to door pouch prices.',btn(dep>=30?'Max':'Upgrade '+fmt(price),'network',dep>=30||state.cash<price))
 }
 let districtDetails=false;
 function places(){
 let h=spread(districts[city][0],fmt(state.cash))+'<div class="filters">'+districts.slice(0,state.district+1).map(([name],i)=>filterButton(name,'city-'+i,city===i)).join('')+'</div>';
 if(districtDetails)h+=row(districts[city][0]+' • District '+(city+1),state.lots.slice(city*4,city*4+4).filter(Boolean).length+' of 4 properties owned. '+(state.district<7?'Next district • '+districts[state.district+1][0]+' at level '+levels[state.district+1]+' and '+targets[state.district+1]+' sales.':'All districts unlocked.'),btn('Map','go-cartel'));
 if(state.dual)h+=switchRoom()+(state.site!==homeRoom(licensed())?row(siteName(homeRoom(licensed())),'Home grow room',btn('Visit','lot-'+homeRoom(licensed()))):'')+'<p>New properties permanently join your current '+(licensed()?'legal':'underground')+' operation.</p>';
 for(let i=city*4;i<city*4+4;i++){
 if(state.dual&&i===0&&state.site!==0)continue;
 const s=sites[i],lot=state.lots[i];
 const here=i===main(state.site),fitted=roomIds(i).reduce((n,j)=>n+(Rig.get(j)?Rig.fitted(Rig.get(j)):0),0);
 const rooms=s.wings?' • '+s.rows*s.cols+' main + '+s.wings.length+' × 80 in wings':'';
 h+=row(siteName(i)+(lot&&i&&state.dual?licensed(i)?' • Legal':' • Underground':''),squares(i)+' growing squares'+rooms+' • '+(lot?fitted+(fitted===1?' pot installed':' pots installed'):'Empty room. Budget another $125 for a lamp and pot.'),btn(here?'Here':lot?'Visit':playerLevel()<gate(i)?'Level '+gate(i):'Buy '+fmt(s.price),'lot-'+i,here||!lot&&(playerLevel()<gate(i)||state.cash<s.price)));
 if(here)h+=wings(i)
 }
 if(city===homeCity())h+=expansion();
 return h+btn('District map','go-cartel',false,'wide')
 }
 const tier=id=>state.items[id]?state.supply.tiers[id]||1:0;
 const shifts=[Infinity,26,14,6,2];
 const interval=id=>shifts[tier(id)];
 function promotion(id){
 const t=tier(id);
 if(!employees.includes(id)||t>=4||id==='shop'&&!street())return null;
 const level=upgrades[id][3]+[0,12,38,78][t],cost=upgrades[id][2]*[1,20,500,15000][t];
 return {level,cost,ready:playerLevel()>=level&&state.cash>=cost}
 }
 const shift=id=>Math.floor(state.seconds/interval(id))>Math.floor(previous/interval(id));
 let previous=0,jobs=[];
 function crew(){
 let h=spread('Crew shifts',fmt(state.cash));
 for(const id of [...employees].sort((a,b)=>upgrades[a][3]-upgrades[b][3])){
 if(id==='shop'&&!street())continue;
 const t=tier(id),[name,desc]=upgrades[id],next=promotion(id);
 h+=row(name+(t?' • Rank '+t+' / 4':''),desc+(t?' Every '+interval(id)+'s.':''),t?btn(state[id]?'Pause':'Resume','toggle-'+id):'');
 if(next)h+=row((t?'Upgrade':'Hire')+' • Level '+next.level,'Every '+shifts[t+1]+'s'+(t===1&&id==='crew'?' • Adds automatic replanting':''),btn((t?'Promote ':'Hire ')+fmt(next.cost),'promote-'+id,!next.ready))
 }
 return h+'<p>Each worker serves one plot at a time across all properties. Keep seeds and water in stock. At rank 2 the trimmer also replants harvested plots.</p>'
 }
 function work(id,site,index){
 if(site===state.site&&!document.hidden&&!state.still){
 jobs.push({id,site,index,time:state.seconds});if(jobs.length>10)jobs.shift()
 }
 }
 function animate(){return jobs.filter(j=>j.site===state.site&&state.seconds-j.time<4&&state.seconds>=j.time)}
 function team(prev){
 previous=prev;
 for(const role of ['waterer','crew','packer']){
 if(!employed(role)||!shift(role))continue;
 if(role==='packer'){
 const b=state.loose[0];if(b&&!Bench.packing){packLoad(pressSize(),true);work(role,b.farm??0,0)}
 continue
 }
 const u=state.supply;
 u.cursor??={};
 const n=state.lots.length*80;
 let free;
 for(let k=0;k<n;k++){
 const key=((u.cursor[role]||0)+k)%n,s=Math.floor(key/80),i=key%80;
 const lot=state.lots[s];
 if(!lot){k+=79-i;continue}
 const crop=lot[i];
 if(!crop||crop.seed===null||crop===Bench.target)continue;
 if(role==='waterer'?crop.water||crop.rig?.mode!=null||!u.water:crop.progress<1||harvestSize(crop)>(free??=capacity()-used()))continue;
 u.cursor[role]=(key+1)%n;
 const p=lot[i];
 if(role==='waterer'){water(p);state.co.staff[0]++}
 else{trim(p,true);if(p.seed!==null)work('plant',s,i)}
 work(role,s,i);break
 }
 }
 }
 function command(what,id,n){
 const u=state.supply;
 switch(what){
 case 'network':if(u.depots<30&&purchase(5000*2**u.depots))u.depots++;break;
 case 'dual':if(canExpand()&&purchase(licenseCost)){state.dual=true;state.legal.license=true;if(!state.legal.branches[0])openStore(0);setupRooms();refresh();sound('win');burst(24,true);if(modal==='cartel'&&!licensed())openPanel('legal')}break;
 case 'city':if(n>=0&&n<=state.district){
 if(modal==='places')districtDetails=n===city&&!districtDetails;
 else openPanel('places');
 city=n;drawPanel()
 }break;
 case 'extend':{
 if(!canExtend()||state.cash<extensionCost||Floor.active||Build.active)return;
 if(!Build.extendHome()){toast('Move furniture clear of the front row in Build');return}
 purchase(extensionCost);
 for(let j=0;j<4;j++){slots().push(slot());Rig.get().pots.push(false)}
 selected=8;Yard.reset();closePanel();toast('4 growing squares added • tap one to fit a pot');break
 }
 case 'promote':{
 const next=promotion(id);if(!next?.ready||!purchase(next.cost))break;
 u.tiers[id]=tier(id)+1;state.items[id]=state[id]=true;
 toast(upgrades[id][0]+' • Every '+interval(id)+'s');break
 }
 case 'shuffle':case 'recipe':{
 if(playerLevel()<8)break;
 const pool=unseenPairings(mixIndex(parentA,parentB));
 const i=what==='recipe'&&state.owned[n]?n:pool[Math.floor(Math.random()*pool.length)],j=hybridIds.indexOf(i);
 if(j<0)break;
 parentA=parents[0][j>>4];parentB=parents[1][j%16];$('content').scrollTop=0;break
 }
 case 'trait':{
 const i=mixIndex(parentA,parentB);
 if(modal!=='genes'||playerLevel()<8||i==null||!state.owned[i])break;
 state.mixRanks??={};
 if(id==='reset'){delete state.mixRanks[i];break}
 if(![0,1,2].includes(n)||trait(i,n)>=3||traitPoints(i)<=0)break;
 (state.mixRanks[i]??=[0,0,0])[n]++;sound('grow');break
 }
 case 'mix':{
 const i=mixIndex(parentA,parentB);
 if(i==null||playerLevel()<8||!state.owned[parentA]||!state.owned[parentB]||state.owned[i]||!purchase(discoveryFee()))break;
 u.seeds[i]=available(i)+3;state.owned[i]=true;state.co.discoveries++;state.co.xp+=30;burst(18,true);break
 }
 case 'family':family=n;break;
 case 'fert':
 if([1,10,50].includes(n)&&purchase(n*dosePrice))u.fertiliser+=n;
 break;
 case 'waterbuy':if([10,100].includes(n)&&purchase(n===10?10:90))u.water+=n;break;
 case 'packseed':case 'tenseed':{
 const num=what==='tenseed'?10:1;
 if(choices.includes(n)&&canBuy(n)&&purchase(price(n)*num)){u.seeds[n]=available(n)+num;state.owned[n]=true}
 break
 }
 case 'buyplot':Rig.change('pot');if(Rig.installed(selected)){closePanel();toast('Pot installed • tap to plant')}break;
 case 'sow':sow(n);break;
 case 'dryplot':if(slots()[n]){selected=n;closePanel();Yard.skipFlight();Yard.focusPot(n);if(Rig.rack(n)){openPanel('rig');command('tab-1')}else update()}break;
 case 'plantone':{
 const index=slots().findIndex((p,i)=>p.seed===null&&Rig.installed(i));
 if(index>=0){selected=index;choose()}
 break
 }
 case 'nexttrim':selected=slots().findIndex(p=>p.progress>=1);if(selected<0)selected=0;else{closePanel();action(true)}break
 }
 }
 return {seedPrice:price,visit,shell,squares,propertyCount,trait,nextStep,expansion,seedRequirement,milestone,recordSale,canBuy,init,setup,refresh,requirement,siteName,licensed,homeRoom,second,legal,street,gate,crew,choose,sowMenu,plant,plot,grow,places,genes,map,unlockable,supply,available,tier,promotion,team,shift,animate,command,get orbit(){return orbit},get count(){return choices.length},home(){city=homeCity();districtDetails=false}}
})();
