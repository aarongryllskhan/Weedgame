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
 for(let d=1;d<8;d++)bases.forEach((b,k)=>{
 sites.push({...b,name:districts[d][0]+' • '+(d===7?['Pod','Moon bay','Star hangar','Orbital dome']:['Loft','Workshop','Hangar','Complex'])[k],price:Math.ceil(costs[d]*[.055,.16,.63,1.7][k])})
 });
 sites.push({...bases[0],name:'Legal grow room'});
 for(let j=3;j<9;j++)stores.push({name:['Canyon Leaf','Redwood','The Mirage','Royal Gardens','Lunar Lounge','Orbit Exchange'][j-3],price:Math.ceil(costs[j-1]*.48),rep:25*j,limit:500*j,bonus:1.45+j*.2,color:'#75e9f2',line:'Regional dispensary • '+districts[j-1][0]})
 }
 const legal=()=>state.path==='legal'||state.dual,street=()=>state.path==='street'||state.dual;
 const licenseCost=5000,licenseLevel=5;
 const requirement=()=> 'Level '+licenseLevel+' • '+fmt(licenseCost);
 const canExpand=()=>!state.dual&&playerLevel()>=licenseLevel&&state.cash>=licenseCost;
 // Keep district property IDs 0–31 stable. Older legal starts retain their studio at 0.
 const second=32,licensed=(i=state.site)=>!!state.legal.licensed[i];
 const homeRoom=law=>law===(state.path==='legal')?0:second;
 const homeCity=()=>state.site===second?0:Math.floor(state.site/4);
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
 const seedLabel=i=>seedTitle(i)+' • '+(strains[i].family||'Special')+(mastery(i)?' • Lv '+mastery(i):'');
 function supply(){
 let h='';
 h+=row('Water • '+state.supply.water+' left','One unit per pot or rack charge.',btn('10 • $10','waterbuy-10',state.cash<10)+btn('100 • $90','waterbuy-100',state.cash<90));
 h+='<div class="filters">'+['All','Hybrid','Sativa','Indica','Special'].map((n,i)=>filterButton(n,'family-'+i,family===i)).join('')+'</div>';
 h+='<p>Start with four varieties. Sell baggies of the previous strain and reach the listed level to unlock each new seed.</p>';
 const ids=choices.filter(i=>family===4?!shopSeeds.includes(i)&&canBuy(i):shopSeeds.includes(i)&&(!family||strains[i].family===families[family-1]));
 for(const i of ids){
 const s=strains[i],cost=price(i),ok=canBuy(i),k=shopSeeds.indexOf(i);
 h+=row(seedLabel(i),!ok&&k>=4?'Sell '+strains[shopSeeds[k-1]].name+' • '+soldBefore(k)+' / '+quota(k)+' baggies':available(i)+' owned • '+clockLabel(duration(i))+' • '+qty(i)+' buds • '+fmt(rate(i))+' each',ok?btn(fmt(cost),'packseed-'+i,state.cash<cost)+btn('10 • '+fmt(cost*10),'tenseed-'+i,state.cash<10*cost):btn(playerLevel()<s.level?'Lv '+s.level:'Locked','none',true))
 }
 if(family===4&&!ids.length)h+='<p>Unlock special seeds through the journal, league and mixing desk.</p>';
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
 const label=n?'Plant '+n+(bulk===true?' • 1 Golden Nug':''):bulk?'Need 2+':'Incompatible';
 h+=row(seedLabel(i)+'<strong class="budQuote">'+fmt(sale)+' / bud</strong>',available(i)+' seeds • '+qty(i)+' buds • '+clockLabel(duration(i)/Rig.profile(Rig.get()).speed),btn(label,'sow-'+i,!n||bulk===true&&!canSpendNug()))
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
 state.active=i;closePanel();checkGoals();
 if(!bulk&&!p.water&&!employed('waterer'))toast(Rig.rack(selected)?'Fill the tank':needsHold(p)?'Hold the plant to water':'Tap the plant to water')
 }
 function plot(){
 const r=Rig.get(),room=Rig.fitted(r)<Rig.coverage(r);
 return spread('Plot '+(selected+1),fmt(state.cash))+row('Soil pot','One plant • reusable • '+(Rig.coverage(r)-Rig.fitted(r))+' lamp spaces free',btn('Buy $60','buyplot',!room||state.cash<60))+
 (!room?'<p>This room needs more lighting before another plot will work.</p>'+btn('Review lights and power','equip',false,'wide'):'')
 }
 function plant(){
 const p=slots()[selected];if(p.seed===null)return sowMenu();
 return spread(strains[p.seed].name,plotStatus(p))+row('Expected harvest',harvestSize(p)+' buds • '+grade(p)+'% quality',p.legal?'Licensed':'Underground')+
 (Rig.get().light>0?row('UV • '+Rig.profile(Rig.get()).name,'Bloom growth '+Math.floor((p.bloom||0)*100)+' / 75% for +1 bud',btn('Lights','equip')):'')+
 row('Strain level '+mastery(p.seed)+' / 5',strainBadges(p.seed,true),btn('Badges','go-book'))+
 row('Fertiliser',p.fed?'Already applied to this crop.':'Adds 2 buds and 10 quality to this plant.',btn(p.fed?'Applied':'Use $8','feed-one',p.fed||state.cash<8||p.progress>=1))+
 (Rig.rack(selected)?btn('Rack settings','hydro',false,'wide'):btn('Move to another pot','move',false,'wide'))+btn('Boosts','boosts',false,'wide')
 }
 function grow(){
 const r=Rig.get(),lot=slots(),free=lot.filter((p,i)=>p.seed===null&&Rig.installed(i)).length;
 const loose=stashLedger().roomLoose;
 return spread(siteName(state.site),Rig.fitted(r)+' pots')+switchRoom()+
 '<p>Tap a pot here to tend it. + Plant • ! Water • ✓ Trim</p>'+Rig.grid(true)+
 (!state.items.tapWater&&playerLevel()>=upgrades.tapWater[3]?row('Tap watering available','Switch from holding to tapping • '+fmt(upgrades.tapWater[2]),btn('Gear','shopgear')):'')+
 row('Plant one',free+' empty pots • '+state.supply.water+' water in storage',btn('Plant','plantone',!free))+
 row('Plant All • 1 Golden Nug',nugBalance()+' • One use in this room',canSpendNug()?btn('Choose seeds','fill',free<2):btn('Earn Golden Nugs','league'))+
 row('Ready to trim',lot.filter(p=>p.progress>=1).length+' mature plants',btn('Trim','nexttrim',!lot.some(p=>p.progress>=1)))+
 row('Pack harvest',loose+' loose buds • '+pressSize()+' per pull',btn('Pack','pack',!loose))+

 (legal()&&legalCount()?row('Packed for stores',legalCount()+' ready across all farms',btn('Send stock','from-'+state.site)):'')+
 row('UV coverage',Rig.fitted(r)+' / '+Rig.coverage(r)+' lamp spaces used',btn('Equip','equip'))
 }
 function mixIndex(a,b){return hybridIds[16*parents[0].indexOf(a)+parents[1].indexOf(b)]}
 function genes(){
 const price=discoveryFee(),level=playerLevel();
 let h=spread('Mixing desk',state.co.discoveries+' / 256');
 if(level<8)return h+'<p>Reach level 8 to mix two seed cards. Buy varieties from the shop to build your parent collection.</p>'+link('Buy seeds','shop');
 const opts=parents.map(group=>group.filter(i=>state.owned[i]));
 if(!opts[0].includes(parentA))parentA=opts[0][0];
 if(!opts[1].includes(parentB))parentB=opts[1][0];
 h+='<p>Each pair has one permanent result. Your seed cards stay yours. A new mix includes three seeds.</p>';
 const select=(id,g,current)=>'<select aria-label="'+id+'" id="'+id+'">'+g.map(i=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+strains[i].name+'</option>').join('')+'</select>';
 if(parentA==null||parentB==null)return h+link('Buy seeds','shop');
 const i=mixIndex(parentA,parentB),s=strains[i];
 h+='<div class="cross">'+select('parentA',opts[0],parentA)+' + '+select('parentB',opts[1],parentB)+'</div>';
 return h+row(seedTitle(i),s.qty+' buds • '+clockLabel(s.time)+' • '+fmt(rate(i))+' each',btn(state.owned[i]?'Discovered':fmt(price),'mix',state.owned[i]||state.cash<price))+
 '<p>Available parents • '+opts[0].length+' / 16 bases and '+opts[1].length+' / 16 accents. Unlock more through shop purchases and Rae’s second visit.</p>'+
 parents.map((g,k)=>row(k?'Accent cards':'Base cards',g.filter(i=>!state.owned[i]).map(i=>strains[i].name).join(', ')||'Complete','')).join('')+link('Seed shop','shop')
 }

 function unlockable(){
 return state.district<7&&state.sold>=targets[state.district+1]&&playerLevel()>=levels[state.district+1]&&state.lots.slice(state.district*4,state.district*4+4).some(Boolean)
 }
 function map(){
 const d=state.district,n=d+1,other=street()?'The Green Door':'Underground';
 let h=spread('Empire • '+(d+1)+' / 8',fmt(state.cash))+countyMap(d);
 h+=row(state.dual?'Both routes':street()?'Underground':'Legal retail','Sales bonus +'+d*20+'% • '+fmt(income())+'/s',btn('Properties','places'));
 if(!state.dual)h+=row(other,(street()?'First dispensary':'Door sales')+' • Level '+licenseLevel,btn('Open '+fmt(licenseCost),'dual',!canExpand()));
 else h+=switchRoom()+row('Dispensaries','Send baggies from your legal grow room.',btn('My stores','go-legal'));
 if(n<8){
 h+=title('Next • '+districts[n][0])+row('District requirements','Level '+playerLevel()+' / '+levels[n]+' • '+state.sold+' / '+targets[n]+' items sold • own a property in '+districts[d][0],btn(fmt(costs[n]),'claim',!unlockable()||state.cash<costs[n]))
 }else h+='<p>Orion Station • stock cosmic seeds under Supplies → Special. Offworld visitors now shop at your counters.</p>';
 districts.forEach(([name],i)=>{if(i<=d)h+=row(name,state.lots.slice(4*i,i*4+4).filter(Boolean).length+' / 4 properties',btn('Visit','city-'+i))});
 const dep=state.supply.depots,price=5000*2**dep;
 return h+row('Distribution network • '+dep,'Permanent +5% sales per upgrade',btn(dep>=30?'Max':fmt(price),'network',dep>=30||state.cash<price))
 }
 function places(){
 let h=spread(districts[city][0],fmt(state.cash))+'<div class="filters">'+districts.slice(0,state.district+1).map(([name],i)=>filterButton(name,'city-'+i,city===i)).join('')+'</div>';
 if(state.dual)h+=switchRoom()+(state.site!==homeRoom(licensed())?row(siteName(homeRoom(licensed())),'Home grow room',btn('Visit','lot-'+homeRoom(licensed()))):'')+'<p>New properties permanently join your current '+(licensed()?'legal':'underground')+' operation.</p>';
 for(let i=city*4;i<city*4+4;i++){
 if(state.dual&&i===0&&state.site!==0)continue;
 const s=sites[i],lot=state.lots[i];
 h+=row(siteName(i)+(lot&&i&&state.dual?licensed(i)?' • Legal':' • Underground':''),s.rows*s.cols+' sockets • '+(lot?Rig.fitted(Rig.get(i))+' equipped':'Bare room • lamp + pot $125'),btn(i===state.site?'Here':lot?'Visit':playerLevel()<gate(i)?'Lv '+gate(i):fmt(s.price),'lot-'+i,i===state.site||!lot&&(playerLevel()<gate(i)||state.cash<s.price)))
 }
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
 let h=spread('Team',fmt(state.cash));
 for(const id of [...employees].sort((a,b)=>upgrades[a][3]-upgrades[b][3])){
 if(id==='shop'&&!street())continue;
 const t=tier(id),[name,desc]=upgrades[id],next=promotion(id);
 h+=row(name+' • '+t+' / 4',desc+(t?' Every '+interval(id)+'s.':''),t?btn(state[id]?'On':'Off','toggle-'+id):'');
 if(next)h+=row((t?'Upgrade':'Hire')+' • Level '+next.level,'Every '+shifts[t+1]+'s'+(t===1&&id==='crew'?' • Adds automatic replanting':''),btn(fmt(next.cost),'promote-'+id,!next.ready))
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
 const lot=state.lots[s],crop=lot?.[i];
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
 case 'dual':if(canExpand()&&purchase(licenseCost)){state.dual=true;state.legal.license=true;if(!state.legal.branches[0])openStore(0);setupRooms();refresh();sound('win');burst(24,true)}break;
 case 'city':if(n<=state.district){openPanel('places');city=n;drawPanel()}break;
 case 'promote':{
 const next=promotion(id);if(!next?.ready||!purchase(next.cost))break;
 u.tiers[id]=tier(id)+1;state.items[id]=state[id]=true;
 toast(upgrades[id][0]+' • Every '+interval(id)+'s');break
 }
 case 'mix':{
 const i=mixIndex(parentA,parentB);
 if(i==null||playerLevel()<8||!state.owned[parentA]||!state.owned[parentB]||state.owned[i]||!purchase(discoveryFee()))break;
 u.seeds[i]=3;state.owned[i]=true;state.co.discoveries++;state.co.xp+=30;burst(18,true);break
 }
 case 'family':family=n;break;
 case 'waterbuy':if([10,100].includes(n)&&purchase(n===10?10:90))u.water+=n;break;
 case 'packseed':case 'tenseed':{
 const num=what==='tenseed'?10:1;
 if(choices.includes(n)&&canBuy(n)&&purchase(price(n)*num)){u.seeds[n]=available(n)+num;state.owned[n]=true}
 break
 }
 case 'buyplot':Rig.change('pot');if(Rig.installed(selected)){closePanel();toast('Pot installed • tap to plant')}break;
 case 'sow':sow(n);break;
 case 'plantone':{
 const index=slots().findIndex((p,i)=>p.seed===null&&Rig.installed(i));
 if(index>=0){selected=index;choose()}
 break
 }
 case 'nexttrim':selected=slots().findIndex(p=>p.progress>=1);if(selected<0)selected=0;else{closePanel();action(true)}break
 }
 }
 return {milestone,recordSale,canBuy,init,setup,refresh,requirement,siteName,licensed,homeRoom,second,legal,street,gate,crew,choose,sowMenu,plant,plot,grow,places,genes,map,unlockable,supply,available,tier,promotion,team,shift,animate,command,get orbit(){return orbit},get count(){return choices.length},home(){city=homeCity()}}
})();
