'use strict';
const rarities=['Common','Uncommon','Rare','Epic','Legendary','Mythical'];
const editions=['Marigold','Solar Flare','Harvest Moon','Polar Star'];
const seasonalStart=262;
const extraSeeds=[
 // Name, rarity, unlock cost, game timer, yield and base price
 ['Lemon Static',0,0,110,3,10],['Blue Slush',0,0,240,5,13],['Cherry Cola',0,0,360,6,17],
 ['Toffee Twist',0,95,155,4,13],['Pink Soda',1,170,205,5,16],['Sea Glass',1,310,270,7,17],
 ['Dragonfruit',1,430,340,7,22],['Lava Cake',1,540,420,7,29],['Cloud Nine',2,690,305,6,28],
 ['Kiwi Kick',2,820,275,8,20],['Licorice Jet',2,1120,390,7,35],['Coral Crush',2,1550,510,9,36],
 ['Peach Circuit',2,1900,610,10,37],['Cotton Candy',3,2600,725,8,58],['Pistachio Pop',3,4100,480,6,53],
 ['Indigo Ink',3,5200,1080,10,72],['Jade Comet',3,6700,1320,9,96],['Ruby Riot',4,8700,1560,10,111],
 ['Honeycomb',4,10800,1930,8,168],['Ghost Orchid',4,14700,3000,10,210],['Blue Voltage',4,18300,2250,7,234],
 ['Plasma Plum',5,24500,3900,9,325],['Aurora Ice',5,32700,5400,10,431],['Blood Moon',5,51000,8100,10,652]
];
const shopSeeds=[],hybridIds=[];
function seedTitle(i){
 return '<span class="seedChip" style="background:'+Yard.seedColor(i)+'"></span>'+strains[i].name
}
function buildCollection(list){
 list.forEach((v,i)=>v.rarity=i);
 const prefix='Moon Desert Velvet Violet Crystal Hidden Electric Soda Cosmic Velvetine Amber Fable Candy Tiger Star Silver'.split(' ');
 const finish='Rush Biscuit Wave Fuel Bloom Mirage Rain Rose Peak Sky Aurora Dream Pop Crown Dusk Comet'.split(' ');
 for(let a=0;a<16;a++)for(let b=0;b<16;b++){
 const k=a*16+b,r=Math.min(5,Math.floor((a+b)/6));
 list.push({name:prefix[a]+' '+finish[b],rarity:r,qty:5+r,time:150+80*r+14*(k%17)+r*r*32,value:15+r*r*4+(k*13%12),hybrid:true})
 }
 // Append to preserve inventory and seasonal IDs in existing saves.
 editions.forEach((name,i)=>list.push({name,rarity:5,qty:10,time:1200+i*210,value:136+i*28,seasonal:true}));
 extraSeeds.forEach(([name,rarity,cost,time,qty,value],i)=>list.push({name,rarity,cost,time,qty,value,look:i+6}));
 const second='Arcade Arctic Bonfire Bramble Bubble Citrus Copper Disco Echo Emerald Frost Garden Meteor Prism Sunset Thunder'.split(' ');
 for(let a=0;a<16;a++)for(let b=0;b<16;b++){
 const k=a*16+b,r=(a+3*b)%6;
 list.push({name:second[a]+' '+finish[b],rarity:r,qty:4+r+k%2,time:125+105*r+18*(k%13)+r*r*42,value:12+6*r*r+k*7%15,hybrid:true})
 }
 list.forEach((s,i)=>{
 if(s.hybrid)hybridIds.push(i);
 else if(!s.seasonal)shopSeeds.push(i)
 });
 shopSeeds.sort((a,b)=>list[a].cost-list[b].cost)
}
const employees=['waterer','crew','packer','shop'];
const equipment=['speed','stash','yield'];
const businessEvents=[
 ['County fair','Extra reputation for each sale.'],
 ['Spring rain','Growth runs 25% faster.'],
 ['Brownout','Growth slows by 20%.'],
 ['Traffic jam','Visitors arrive half as often.']
];
const decor=[['Vintage',0,0xffffff],['Sunset lounge',650,0xffb379],['Ocean club',2400,0x64ecff],['Violet nights',5300,0xd58cff]];
function setupCompany(){
 state.co??={xp:0,rep:0,prestige:0,staff:[0,0,0,0],gear:[0,0,0],spares:[0,0,0],
 research:[],badges:[],theme:0,decor:[0],quality:{},discoveries:0,products:[],orders:0,
 mutations:0,manualTrims:0,event:-1,nextEvent:240,eventEnd:0,races:[],eventNumber:0,
 seasonClaimed:-1,spent:0};
 // Convert old saves once, preserving both the level and progress within it.
 const c=state.co;
 if(!c.levelCurve){
 const n=Math.floor(Math.sqrt(c.xp/18)),part=(c.xp-18*n*n)/(18*(2*n+1));
 c.xp=xpForLevel(n+1)+Math.floor(part*(xpForLevel(n+2)-xpForLevel(n+1))+.000001);
 c.levelCurve=2
 }
 while(state.visits.length<people.length)state.visits.push(0)
}
function xpForLevel(level){
 return 18*(level-1)**2+Math.round(.72*Math.max(0,level-10)**3)
}
function playerLevel(){
 const xp=state.co.xp;
 let lo=1,hi=Math.floor(Math.sqrt(xp/18))+2;
 while(hi-lo>1){
 const mid=Math.floor((lo+hi)/2);
 if(xpForLevel(mid)<=xp)lo=mid;else hi=mid
 }
 return lo
}
// Pay on the XP transaction itself. Loading, migrating and drawing a save never grant tickets.
function gainXP(amount){
 const level=playerLevel();
 state.co.xp+=amount;
 if(state.co.xp<xpForLevel(level+1))return;
 const earned=playerLevel()-level;
 state.league.tickets+=earned;
 Rewards.levelUp(earned)
}
function levelProgress(level){
 const start=xpForLevel(level),next=xpForLevel(level+1);
 return 100*(state.co.xp-start)/(next-start)
}
const brand=()=>Math.min(10,Math.floor(state.co.rep/15));
const tier=i=>state.co.gear[i];
const ability=i=>Math.min(5,Math.floor(Math.sqrt(state.co.staff[i]/16)));
const research=i=>state.co.research.includes(i);
const discovered=()=>state.owned.reduce((n,v)=>n+Number(v),0);
const eventActive=i=>state.co.event===i&&state.seconds<state.co.eventEnd;
const grade=p=>Math.min(100,(p.grade??70)+(p.rig?.quality??0)+(p.fed?10:0)+(research(0)?5:0));
const qualityValue=p=>(.65+grade(p)/200)*(p.mutant?2:1);
function newPlant(p){
 p.grade=65+Math.floor(Math.random()*21);
 p.mutant=state.tour>=7&&Math.random()<(research(2)?.08:.025);
 if(p.mutant)state.co.mutations++
}
function recordBatch(b){
 const q=state.co.quality,n=state.stock[b.seed];
 q[b.seed]=((q[b.seed]??1)*n+(b.quality??1)*b.n)/(n+b.n)
}
function tickBusiness(){
 const c=state.co;
 if(state.seconds>=c.nextEvent){
 c.event=(c.event+1+Math.floor(Math.random()*3))%4;c.eventNumber++;
 c.eventEnd=state.seconds+75;c.nextEvent=state.seconds+315+Math.floor(Math.random()*150)
 }
}
const levelGates=[1,2,5,10];
const prestigeBonus=()=>1+.25*state.co.prestige;
const labNodes=[
 ['Grading lens','+5 quality on every plant',[],3],
 ['Fast track','+15% growth speed',[0],6],
 ['Prism light','Raise mutation chance to 8%',[0],8],
 ['Studio tools','Collector tins sell for 2× instead of 1.5×',[1],14],
 ['Master breeder','Half-price discoveries',[1,2],20],
 ['Second shift','Offline production for up to 8 hours',[3,4],35]
];
const badges=[
 ['First deal',()=>state.sold>=1],['Ten trims',()=>state.picked>=10],['Rare find',()=>state.co.mutations>0],
 ['Full house',()=>totalPlots()>=148],['Local hero',()=>brand()>=2],['Breeder',()=>state.co.discoveries>=10],
 ['Staff party',()=>employees.every(id=>state.items[id])],['Cash mountain',()=>state.cash>=100000],
 ['Completionist',()=>discovered()>=250],['New dynasty',()=>state.co.prestige>0]
];
function title(text){return '<h3>'+text+'</h3>'}
function link(label,dest){return btn(label,'go-'+dest,false,'hubLink')}
const item=(label,desc,cmd,symbol)=>'<button class="businessItem" data-cmd="'+cmd+'">'+icon(symbol)+'<span>'+label+'<small>'+desc+'</small></span><b>›</b></button>';
function hq(){
 const s=state,c=s.co,l=playerLevel(),v=stashLedger();
 let h=spread('Level '+l,c.rep+' business rep')+'<div class="meter"><i style="width:'+levelProgress(l)+'%"></i></div><small>'+(xpForLevel(l+1)-c.xp).toLocaleString('en-US')+' XP to level '+(l+1)+'</small>';
 h+='<div class="tabs">'+['Today','Upgrades'].map((label,i)=>'<button class="tab '+(i===tab?'':'off')+'" data-cmd="tab-'+i+'">'+label+'</button>').join('')+'</div>';
 if(tab===0){
 h+=item('Story jobs',s.goal+' of '+goals.length+' complete • '+(goals[s.goal]?.[0]||'County legend'),'go-goals','target');
 h+=item('Print House',s.printHouse.job?.done?'Collect your stamps':'Timed jobs earn stamps for menu colours','go-print','leaf');
 if(eventActive(c.event))h+=row(...businessEvents[c.event],clockLabel(c.eventEnd-s.seconds));
 if(Empire.legal()){
 if(v.farms)h+=item('Send stock',v.farms+' packed at your farms','from-'+s.site,'bag');
 h+=item('My dispensaries',v.shelf+' on shelves • '+v.held+' with customers • '+v.transit+' in transit','go-legal','store')
 }else h+=item('Open a dispensary','The Green Door • '+Empire.requirement(),'go-cartel','store');
 if(Empire.street()){
 if(s.dual)h+=item(Empire.licensed()?'Underground grow room':'Legal grow room',Empire.licensed()?'Grow for door customers':'Grow for your dispensaries','lot-'+Empire.homeRoom(!Empire.licensed()),'house');
 h+=item('Customer orders',pouchCount(stock())+' ready for Underground orders','go-orders','bag')
 }
 h+=item('Statistics','Sales, customers and harvests','go-reports','cash');
 h+=item('Make products','Use pouches to make hash, gummies and more','go-workshop','gear');
 h+=item('Accessories','Buy bongs, pipes, grinders and papers to resell','go-accessories','store');
 if(Empire.street())h+=item('Collector tins','Turn four pouches into a premium tin','go-studio','leaf')
 }else if(tab===1){
 h+=item('Employees','Check staff bonuses or pause a worker','go-staff','house');
 h+=item('Merge equipment','Combine spare gear for stronger bonuses','go-gear','gear');
 h+=item('Research','Spend League stars on permanent upgrades','go-research','leaf');
 h+=item('Properties',Empire.propertyCount(s)+' owned • Visit or expand','places','house');
 h+=item('Room decor','Display cards and choose your lighting','go-decor','store');
 h+=item('Prestige','Reset for a permanent sales bonus at level 150','go-prestige','crown')
 }
 return h
}
function collection(){
 const s=state,l=playerLevel();
 let h=spread('Your collection',badgeCount()+' badges');
 h+=item('Trading cards',Object.keys(s.cards.owned).length+' / 30 • '+(s.cards.opening?'Resume opening':s.cards.packs+' sealed packs'),'go-cards','crown');
 h+=item('Strain badges',badgeCount()+' earned • Seed collection','go-book','leaf');
 h+=item('Mixing desk',l<8?'Unlocks at level 8':s.co.discoveries+' / 256 mixes • Improve your traits','go-genes','gear');
 h+=item('Achievements','Collect milestone rewards','go-badges','target');
 h+=item('Rivals','Compete with simulated businesses for tickets','go-rivals','cash');
 h+=item('League','Daily jobs and seasonal prizes','go-league','crown')
 return h
}
let parentA=0,parentB=1,page=0,category=-1,rankBy=0;
// Six times the two parent seed prices. Research halves the one-time discovery fee.
const discoveryFee=()=>6*(Empire.seedPrice(parentA)+Empire.seedPrice(parentB))*(research(4)?.5:1);
function genes(){return Empire.genes()}
function book(){
 const ids=strains.flatMap((s,i)=>state.owned[i]&&(category===-1||s.rarity===category)?[i]:[]);
 const pages=Math.max(1,Math.ceil(ids.length/8));page=Math.min(page,pages-1);
 let html=spread('Strain badges',badgeCount()+' earned')+'<p>Each completed harvest earns a badge and adds 5% to that strain’s price, up to level 5. Crew trims count too.</p><div class="filters">'+['All',...rarities].map((name,i)=>filterButton(name,'filter-'+i,category===i-1)).join('')+'</div>';
 for(const i of ids.slice(page*8,page*8+8)){
 const v=strains[i];
 const rank=mastery(i);
 html+=row(seedTitle(i)+' • Lv '+rank+'/5', (medals[rank-1]||'Awaiting first trim')+' • '+state.league.mastery[i]+' harvests • +'+5*priceRanks(i)+'%'+strainBadges(i),btn('Seed shop','go-shop'))
 }
 if(!ids.length)html+='<p>No discoveries in this tier yet.</p>';
 if(pages>1)html+='<div class="tabs">'+btn('Prev','prevpage',!page)+(page+1)+' / '+pages+btn('Next','nextpage',page+1>=pages)+'</div>';
 return html+link('Open mixing desk','genes')
}
function tinQuote(id){
 const raw=Math.round(rate(id)*4*(state.co.quality[id]??1));
 return {raw,price:Math.round(raw*(research(3)?2:1.5))}
}
function studio(){
 let html=spread('Collector tins',state.co.products.length+' ready')+'<p>Use 4 Underground pouches of one strain. Sell the finished tin to a door customer.</p>';
 for(let i=0;i<state.stock.length;i++)if(state.stock[i]>=4){
 const {raw,price}=tinQuote(i);
 html+=row(strains[i].name+' × 4','Pouches worth '+fmt(raw)+'. Sell the tin for '+fmt(price)+' to earn '+fmt(price-raw)+' more.',btn('Make tin','craft-'+i,playerLevel()<2))
 }
 if(playerLevel()<2)html+='<p>You can make tins at level 2.</p>';
 if(!state.stock.some(q=>q>=4))html+='<p>Pack four of one strain to start.</p>';
 for(const tin of state.co.products.slice(0,6))html+=row(strains[tin.seed].name+' tin','Ready for a visitor',fmt(tin.price));
 return html+link('Make products','workshop')+link('Sell at the door','sell')
}
function tinSale(index){
 if(!state.co.products.length||!state.queue.length)return;
 const tin=state.co.products.shift(),person=state.queue.splice(index,1)[0];
 const amount=CustomerRep.doorPrice(person,tin.seed,tin.price);
 Records.sale(amount);add(amount);state.visits[person]++;state.sold+=4;state.co.rep+=2;gainXP(12);visitor=0;
 return {person,n:4,amount,mood:CustomerRep.doorResult(person,tin.seed)}
}
function request(i){
 const vip=i===2,n=[4,8,16][i],seed=(state.co.orders+i)%3;
 const price=Math.round(n*rate(seed)*(state.co.quality[seed]??1)*(vip?2:1.4));
 return {vip,n,seed,price}
}
function orders(){
 let html=spread('Special orders',state.co.rep+' business rep')+'<p>Use Underground pouches to fill one order. You earn cash, 4 business reputation and 24 XP. All three offers then change.</p>';
 for(let i=0;i<3;i++){
 const {n,price,seed,vip}=request(i);
 html+=row((vip?'VIP • ':'')+people[(state.co.orders+i)%8][0],strains[seed].name+' • '+state.stock[seed]+' of '+pouchCount(n)+' ready',btn(vip&&brand()<2?'Need 30 rep':'Sell for '+fmt(price),'order-'+i,state.stock[seed]<n||vip&&brand()<2))
 }
 return html
}
function researchTree(){
 let html=spread('Research tree','★ '+state.league.stars)+'<p>Stars come from contracts and achievements. Research survives prestige.</p>';
 labNodes.forEach(([name,effect,req,cost],i)=>{
 const missing=req.filter(j=>!research(j));
 html+=row(name,effect+(missing.length?' • Needs '+missing.map(j=>labNodes[j][0]).join(' + '):''),btn(research(i)?'Researched':'Spend '+cost+' ★','tech-'+i,research(i)||missing.length>0||cost>state.league.stars))
 });
 return html
}
function spareOffer(i){
 const id=equipment[i],t=tier(i);
 if(!id||!state.items[id]||t>=4)return null;
 const level=upgrades[id][3]+[10,25,50,85][t],cost=upgrades[id][2]*[1,10,150,4000][t];
 return {level,cost,ready:playerLevel()>=level&&state.cash>=cost}
}
function gearPage(){
 let html=spread('Equipment',fmt(state.cash))+'<p>Buy equipment in Shop → Gear. Buy 2 spare parts here and merge them to improve that item by one tier.</p>';
 equipment.forEach((id,i)=>{
 const offer=spareOffer(i),held=state.co.spares[i],has=state.items[id];
 const effect=['+15% speed','+5 storage per spot','+1 bud per crop'][i];
 const detail=!has?'Shop → Gear • Level '+upgrades[id][3]:!offer?'Tier 5 • Fully upgraded':'Tier '+(tier(i)+1)+' • '+effect+' per merge • '+held+'/2 parts'+(held<2?' • Level '+offer.level:'');
 html+=row(upgrades[id][0],detail,
 !has?btn('View gear','shopgear'):!offer?btn('Max','none',true):held===2?btn('Merge','merge-'+i):btn('Buy part '+fmt(offer.cost),'spare-'+i,!offer.ready))
 });return html
}
function team(){
 let html=title('Staff bonuses')+'<p>Staff gain experience while working. Their bonuses improve automatically. Hire or promote them in Shop → Crew.</p>';
 employees.forEach((id,i)=>{
 const lvl=ability(i);
 html+=row(upgrades[id][0]+' • Skill '+lvl,['Faster growth','Improved quality','Bonus packed value','Higher tips'][i]+' +'+lvl*5+'%'+(lvl<5?' • '+state.co.staff[i]+' / '+16*(lvl+1)**2+' XP':' • Max'),
 state.items[id]?btn(state[id]?'Pause':'Resume','toggle-'+id):btn('View crew','crew'))
 });return html+btn('Hire or promote crew','crew',false,'wide')
}
const mats=[['Original','#7d7385'],['Lagoon','#167976'],['Orchid','#64348d'],['Cherry','#9b314c'],['Midnight','#223452']];
function decorations(){
 const r=Rig.get();
 let html=spread(Empire.siteName(state.site),fmt(state.cash))+Showcase.link()+title('Floor mat • This room');
 html+='<div class="swatches">'+mats.map(([name,color],i)=>'<button class="'+(i===(r.mat||0)?'chosen':'')+'" data-cmd="mat-'+i+'"><i style="background:'+color+'"></i>'+name+'</button>').join('')+'</div>'+title('Room lighting');
 decor.forEach(([name,cost,color],i)=>html+=row(name,'Applies to every room',btn(state.co.theme===i?'Active':state.co.decor.includes(i)?'Apply':'Buy '+fmt(cost),'theme-'+i,state.co.theme===i||!state.co.decor.includes(i)&&cost>state.cash)));
 return html
}
function awards(){
 let html=spread('Achievements',state.co.badges.length+' / '+badges.length);
 badges.forEach(([name,test],i)=>{
 const done=state.co.badges.includes(i);
 html+=row(name,['Sell once','Harvest 10 plants','Grow a mutation','Own all properties','Reach 30 rep','Discover 10 hybrids','Hire every employee','Hold $100,000','Collect 250 strains','Prestige once'][i],btn(done?'Claimed':'Claim 2 stars','award-'+i,done||!test()))
 });return html
}
function rankings(){
 const d=state.league.day+1,me=['You',state.cash,state.picked,discovered()];
 const rivals=[['Dust Devils',840*d,5*d,3+Math.floor(d/2)],['Cloud Co.',4500*d,28*d,10+d],['Vista Group',21500*d,120*d,19+2*d]];
 const rank=rankBy+1,board=[me,...rivals].sort((a,b)=>b[rank]-a[rank]);
 let html=title('Local leaderboard')+'<p>Fictional rivals build their businesses each real day. Take first place in each category to earn a ticket every week.</p><div class="tabs">'+['Wealth','Crops','Collection'].map((s,i)=>btn(s,'rank-'+i,i===rankBy)).join('')+'</div>';
 board.forEach((a,i)=>html+=row((i+1)+'. '+a[0],a===me?'Your business':'Simulated rival',rank===1?fmt(a[rank]):rank===3?Math.min(strains.length,a[rank]):a[rank]));
 const claimed=state.co.races[rankBy]===state.league.week;
 return html+btn(claimed?'Claimed':'Claim 1 ticket for first place','race',claimed||board[0]!==me,'wide')
}
function prestigePage(){
 return spread('Prestige '+state.co.prestige,'×'+prestigeBonus())+'<p>Reach level 150 and own all eight districts to restart with another permanent 25% sales bonus.</p><p>Starting over resets cash, stock, plants, properties, staff, levels, reputation and equipment. You keep your collection, league, research, achievements and mastery.</p>'+btn('Review reset','go-confirm',state.district<7||playerLevel()<150,'wide danger')
}
function doPrestige(){
 if(state.district<7||playerLevel()<150)return;
 const old=state;
 state=fresh();state.tour=7;state.cards=old.cards;state.printHouse=old.printHouse;state.mixRanks=old.mixRanks;state.owned=old.owned;state.league=old.league;
 if(!state.printHouse.job?.done)delete state.printHouse.job;
 state.sound=old.sound;state.still=old.still;state.quality=old.quality;prepare();
 state.roxy.muted=!!old.roxy?.muted;
 for(const k of ['research','badges','discoveries','seasonClaimed','races'])state.co[k]=old.co[k];
 state.co.prestige=old.co.prestige+1;
 for(const job of allJobs())job.start=(state[job.id]??state.league[job.id])-progressOfOld(job);
 function progressOfOld(job){return Math.min(job.n,(old[job.id]??old.league[job.id])-job.start)}
 selected=6;Yard.reset();closePanel();burst(50,true)
}
const enterprisePanels={collection:['Collection',collection],hq:['Business',hq],genes:['Mixing desk',genes],book:['Strain badges',book],orders:['Customer orders',orders],studio:['Collector tins',studio],research:['Research',researchTree],gear:['Merge gear',gearPage],staff:['Employees',team],decor:['Decor',decorations],badges:['Achievements',awards],rivals:['Rivals',rankings],prestige:['Prestige',prestigePage],confirm:['Confirm reset',()=>'<p>Reset the business and take the permanent sales bonus? This cannot be undone.</p>'+link('Keep playing','hq')+btn('Reset for +25% sales','restart',false,'danger')]};

function businessAction(what,id,n){
 if(what==='go'&&id==='floor'){Floor.show();return}
 const c=state.co,l=state.league;
 switch(what){
 case 'go':openPanel(id);if(modal==='shop'&&id==='shop')drawPanel();return;
 case 'filter':category=n-1;page=0;break;
 case 'nextpage':page++;break;
 case 'prevpage':page=Math.max(0,page-1);break;
 case 'craft':
 if(playerLevel()>=2&&state.stock[n]>=4){
 c.products.push({seed:n,price:tinQuote(n).price});
 state.stock[n]-=4;gainXP(4);sound('cut')
 }break;
 case 'tin':
 showReceipt(tinSale(visitor));break;
 case 'order':{
 const req=request(n);
 if(state.stock[req.seed]<req.n||req.vip&&brand()<2)return;
 recordStrain(req.seed,req.n);state.stock[req.seed]-=req.n;state.sold+=req.n;c.orders++;c.rep+=4;gainXP(24);Records.sale(req.price);add(req.price);
 menuSale(req.price,'order-'+n);break
 }
 case 'tech':{
 const [,,deps,cost]=labNodes[n];
 if(!research(n)&&deps.every(research)&&cost<=l.stars){l.stars-=cost;c.research.push(n);sound('win')}break
 }
 case 'merge':
 if(c.spares[n]===2&&tier(n)<4){c.gear[n]++;c.spares[n]=0;sound('win')}break;
 case 'spare':{
 const offer=spareOffer(n);
 if(c.spares[n]<2&&offer?.ready&&purchase(offer.cost))c.spares[n]++;break
 }
 case 'mat':if(mats[n])Rig.get().mat=n;break;
 case 'theme':
 if(!c.decor.includes(n)&&purchase(decor[n][1]))c.decor.push(n);
 if(c.decor.includes(n))c.theme=n;break;
 case 'award':
 if(!c.badges.includes(n)&&badges[n][1]()){c.badges.push(n);l.total+=2;l.stars+=2;l.seasonStars+=2;sound('win')}break;
 case 'rank':rankBy=n;break;
 case 'race':
 if(c.races[rankBy]!==l.week&&!rankings().includes('data-cmd="race" disabled')){c.races[rankBy]=l.week;l.tickets++;sound('win')}break;
 case 'edition':
 if(l.seasonStars>=30&&c.seasonClaimed!==Math.floor(l.week/13)){
 c.seasonClaimed=Math.floor(l.week/13);state.active=seasonalStart+c.seasonClaimed%4;state.owned[state.active]=true;l.tickets+=3;sound('win')
 }break;
 case 'restart':doPrestige();break
 }
}

