'use strict';
// Eight story chapters. Each step has a live counter and a destination.
const Story=(()=>{
 const chapters=[
 ['First roots','Roxy','We’ve got one lamp and a handful of seeds. Let’s make enough to light the rest of this room.'],
 ['The shop key','Jo','I’ve found a corner unit in Dusty Acres. I’ll take the till if you can keep the shelves full.'],
 ['Two towns','Kit','Sunset wants a second shop. Let’s get a refill route working before we promise anything.'],
 ['The night shift','Rae','I’m putting together a Rustwater show. Can you handle the crowd while I spin records?'],
 ['Lights on the Strip','Mika','I want a window full of colours for opening night. Give me something nobody else sells.'],
 ['Red rock express','Sol','The canyon road is open. I can cover more ground if your crew can keep up.'],
 ['Crown invitation','Lux','They say you can see the launch pad from Crown Capital. Let’s earn a spot on the next flight.'],
 ['Beyond the county','Vega','The station is taking deliveries. There’s a place for us here if we can win over the locals.']
 ];
 const pots=()=>Rig.total(),press=()=>pressSize(),level=()=>playerLevel(),sold=s=>s.sold;
 const shops=s=>s.legal.branches.filter(Boolean).length,rep=s=>s.legal.rep;
 const mix=s=>s.co.discoveries,badges=()=>badgeCount(),region=s=>s.district;
 const floors=s=>Object.values(s.floorData).filter(f=>f.id>0);
 const checkouts=s=>floors(s).reduce((n,f)=>n+f.sales,0);
 const fitted=i=>s=>+floors(s).some(f=>f.kit[i]);
 const hire=id=>s=>+!!s.items[id],sitesOwned=s=>Empire.propertyCount(s);
 const display=s=>Math.max(0,...floors(s).map(f=>Floor.size(f)));
 const goals=[
 ['First roots','Plant a seed',s=>s.planted,1,25,'work','Choose Plant one in Grow, then pick a seed. The first pot is free.'],
 ['Fresh start','Water a plant',s=>s.watered,1,25,'work','Hold the plant with a blue drop for one second. You can also hold the water button.'],
 ['Snip snip','Trim a plant',s=>s.picked,1,35,'work','When a plant turns gold, choose Trim. Swipe over each bud to cut it.'],
 ['Payday','Serve a customer',sold,1,60,'work','Pack the harvest. Sell at the door or send it to a store for checkout.'],
 ['Green thumb','Plant six times',s=>s.planted,6,90,'work','Buy more seeds and water in Shop. Reuse pots after every trim.'],
 ['New flavour','Own Purple Haze',s=>+s.owned[1],1,90,'go-shop',()=>Empire.canBuy(1)?'Buy a Purple Haze seed to add it to your collection.':Empire.seedRequirement(1)+' Then buy a Purple Haze seed.'],
 ['Two of a kind','Fit two pots',pots,2,110,'hydro','Choose a bare square marked −, then buy a pot for $60. Your starter lamp covers two pots.'],
 ['Light it up','Fit a UV rail',s=>+s.rooms.some(r=>r?.light>0),1,150,'equip','Upgrade a starter lamp to cover four pots.'],


 ['Double time','Upgrade to 2 per pull',press,2,180,'shopgear','At level 3 buy the first packing press upgrade.'],
 ['A full row','Install four pots',pots,4,220,'equip','Fit pots one at a time or use Fit all.'],
 ['House blend','Earn five badges',badges,5,250,'go-book','The first five trims of each variety improve its price.'],
 ['Keys, please','Reach level 5',level,5,400,'work','Plant, trim, pack and sell for XP. Save $5,000 for your licence.'],
 ['Open for business','Own a dispensary',shops,1,300,'go-cartel','Open The Green Door in Empire. Its legal grow room comes with a pot.'],
 ['Stock the shop','Supply a store',s=>+(s.legal.history.length>0||s.legal.revenue>0||floors(s).some(f=>f.stock.some(p=>p.id<1000))),1,300,'go-legal',()=>state.legal.branches[0]?.openingGift?'Visit The Green Door. Open Inventory and tap Stock 1 to put a free pouch on the shelf.':'Grow and pack in a legal room. Choose Send stock, then wait ten seconds.'],
 ['Ring it up','Finish a checkout',checkouts,1,300,'go-legal','Visit a shop and choose Inventory → Fill. Tap Open shop, then tap a customer at the till.'],
 ['Window shopping','Have 4 shelf slots',display,4,400,'go-legal','Visit a store. Choose Build shelves → Sales shelf → Save.'],

 ['Room to grow','Own two properties',sitesOwned,2,150,'places','Buy a property or open a second operation.',7],
 ['Turf war','Claim Cactus Bend',region,1,125,'go-cartel','Meet the sales and level targets in Empire, then claim the district.',8],
 ['Meet the locals','Earn 8 shop rep',rep,8,500,'go-legal','Each checkout earns one reputation. Bulk orders earn three.'],
 ['Sunset run','Own two shops',shops,2,600,'go-legal','Open a second branch under Expand. Tap a shop name to switch stores.'],
 ['Hands free','Buy tap watering',hire('tapWater'),1,750,'shopgear','Buy Tap watering at level 8. One tap waters a dry soil pot.'],
 ['New label','Discover a mix',mix,1,900,'go-genes','Pair two owned seed cards at the mixing desk.'],
 ['Big business','Sell 100 items',sold,100,300,'go-legal','Keep shelves full and serve your regulars.',9],
 ['On the move','Hire Kit to restock',fitted(1),1,1100,'go-legal','Visit a store and hire Kit in Manage. In Inventory, tap Auto refill beside an item.'],

 ['Pack leader','Hire a packer',hire('packer'),1,1500,'crew','A packer seals one load per shift from level 10.'],
 ['Double act','Link two pots',s=>+s.rooms.some(r=>r?.racks.length),1,1800,'hydro','At level 11, select an empty pot next to another empty pot. Leave 2 power free and choose Link.'],
 ['Market day','Sell 200 items',sold,200,2500,'go-legal','Use bulk orders alongside retail sales.'],
 ['Rustwater','Claim Rustwater',region,2,3000,'go-cartel','Own property in Cactus Bend before you claim the next district.'],
 ['The third key','Own three stores',shops,3,3500,'go-legal','Cloud Nine can take 480 flower pouches. Supply it in batches.'],
 ['Sweet tooth','Finish one batch',s=>Object.values(s.floorData).reduce((n,f)=>n+(f.work?.completed||0),0),1,4000,'go-workshop','Choose a strain and make a batch with at least 2 pouches. When the timer ends, shape and wrap your product.'],
 ['Sound check','Fit a second till',fitted(2),1,4500,'go-legal','Buy a second till under Manage. Hire Nia to open the lane.'],
 ['Perfect pair','Sell 3 multi-item baskets',s=>floors(s).reduce((n,f)=>n+f.bundles,0),3,5000,'go-legal','Visit a store. Fill a shelf, then buy extras under Inventory → Accessories. Regulars add their favourites and leave a tip.'],
 ['Bigger batches','Upgrade to 8 per pull',press,8,6500,'shopgear','Upgrade the press in Gear. Crew use the same press.'],
 ['Water works','Hire a waterer',hire('waterer'),1,7000,'crew','Stock up on water. Your watering hand tends all properties.'],
 ['Boss moves','Hire a trimmer',hire('crew'),1,450,'crew','A level 19 trimmer cuts ripe plants when storage is free.',10],
 ['Midnight crew','Hire a sales clerk',hire('shop'),1,600,'crew','Open Underground in Empire if needed. Door clerks and retail managers work separately.',11],
 ['Colour chart','Discover 4 mixes',mix,4,14000,'go-genes','Try new pairings. Each discovery gives three seeds.'],
 ['Neon nights','Claim Sunset Strip',region,3,20000,'go-cartel','Sell 900 items and own property in Rustwater.'],
 ['Showcase','Have 12 shelf slots',display,12,22000,'go-legal','Use Build shelves for a case rack. Four racks can hold a whole branch delivery.'],
 ['Full house','Own four shops',shops,4,25000,'go-legal','Open another branch. Each store keeps its own staff and fittings.'],

 ['New roads','Own six properties',sitesOwned,6,40000,'places','Use the district buttons to find a cheaper room.'],
 ['The big floor','Install 40 pots',pots,40,50000,'equip','Combine pots across rooms. Fit all includes lights and cabinets.'],
 ['Quality mark','Earn 25 badges',badges,25,60000,'go-book','Harvest several varieties. Each can earn five badges.'],
 ['Back in stock','Promote the trimmer',()=>Empire.tier('crew'),2,80000,'crew','At rank two your trimmer can replant with spare seeds.'],
 ['Long haul','Upgrade to 16 per pull',press,16,100000,'shopgear','Buy the 16-pouch press from level 36.'],
 ['Red horizon','Claim Red Rock City',region,4,180000,'go-cartel','Own a property on Sunset Strip and reach 3,600 sales.'],
 ['Across the map','Own five shops',shops,5,240000,'go-legal','Open a fifth shop and plan your deliveries.'],
 ['Local favourite','Earn 150 shop rep',rep,150,300000,'go-legal','Try bulk orders to increase reputation faster.'],

 ['New signatures','Discover 8 mixes',mix,8,450000,'go-genes','Buy more parent varieties to widen the selection.'],
 ['Full spectrum','Earn 50 badges',badges,50,500000,'go-book','Switch varieties after five trims to earn more badges.'],
 ['Beyond the pass','Claim The Badlands',region,5,750000,'go-cartel','Claim the sixth district at level 65.'],
 ['Roadside stop','Own six shops',shops,6,1000000,'go-legal','Expand to six locations. Managers handle checkouts while you travel.'],
 ['Factory line','Upgrade to 32 per pull',press,32,2000000,'shopgear','The final press upgrade unlocks at level 75.'],
 ['Hundred club','Fit 100 pots',pots,100,3000000,'places','Buy a large property and use Power & lights → Fit all to equip its empty squares.'],
 ['The invitation','Claim Crown Capital',region,6,5000000,'go-cartel','Reach level 100 and sell 48,000 items.'],
 ['Royal warrant','Own seven shops',shops,7,8000000,'go-legal','Add another branch before the launch.'],

 ['Launch team','Max the packer',()=>Empire.tier('packer'),4,10000000,'crew','Promote your packer to rank four for two-second shifts.'],
 ['Flight plan','Own eight shops',shops,8,20000000,'go-legal','Open Lunar Lounge from the dispensary list.'],
 ['Mission control','Fit 160 pots',pots,160,30000000,'places','Use multiple facilities and keep shared storage clear.'],
 ['Take the county','Claim Orion Station',region,7,5000,'go-cartel','Reach level 150, own property in Crown Capital and sell 160,000 items.',12],
 ['First contact','Buy a cosmic seed',s=>+s.owned.slice(Empire.orbit,Empire.orbit+3).some(Boolean),1,60000000,'go-shop','Choose Special in the seed shop for cosmic varieties.'],
 ['Lunar landing','Own a station lot',s=>+s.lots.slice(28,32).some(Boolean),1,80000000,'city-7','Buy any property in Orion Station.'],
 ['Orbit exchange','Own all nine shops',shops,9,100000000,'go-legal','Open the final dispensary and send stock.'],
 ['County legend','Serve 10 in orbit',s=>s.floorData[9]?.sales||0,10,250000000,'go-legal','Finish ten checkouts in Orbit Exchange. Your story ends here. The county stays open.']
 ];
 function setup(){
 if(state.storyVersion)return;
 state.legacyJobs=state.goal;state.goal=Math.min(6,state.goal);state.storyVersion=1
 }
 function paid(g){return !!g[7]&&g[7]<=state.legacyJobs}
 function panel(){
 const i=state.goal,g=goals[i],chapter=Math.min(7,i>>3),[name,person,line]=chapters[chapter];
 let h=spread('Chapter '+(chapter+1)+' • '+name,i+' / '+goals.length);
 h+='<div class="meeting">'+portrait([8,4,6,0,2,1,4,5][chapter])+'<div><h3>'+person+'</h3>“'+line+'”</div></div>';
 if(g){
 const progress=Math.min(g[3],g[2](state));
 const destinations={work:'Open Grow','go-shop':'Open seed shop',hydro:'View pots & hydro',equip:'View power & lights',shopgear:'View gear','go-book':'View strain badges','go-cartel':'View Empire map','go-legal':'View dispensaries',places:'View properties','go-genes':'Open mixing desk',crew:'View crew','go-workshop':'Make products','city-7':'View Orion Station properties'};
 const hint=typeof g[6]==='function'?g[6]():g[6];
 h+='<div class="questCard">'+spread(g[0],'Reward '+fmt(g[4]))+'<p>'+hint+'</p>'+spread(g[1],progress+' / '+g[3])+'<div class="meter"><i style="width:'+100*progress/g[3]+'%"></i></div>'+btn(destinations[g[5]]||'Open '+g[0],g[5],false,'wide')+'</div>';
 h+='<p>Story jobs never expire. Rewards arrive automatically. Every eight jobs earns two boost tickets.</p>'
 }else h+=title('County legend • All jobs complete');
 const job=state.printHouse.job;
 const status=!job?'Timed jobs & styles':job.done?'Collect stamps':job.end>Date.now()?clockLabel((job.end-Date.now())/1000)+' left':'Time up';
 h+=btn('Print House • '+status,'go-print',false,'wide')+btn('Daily jobs • '+resetClock()+' left','league',false,'wide');
 h+=title('Chapter guide');
 chapters.forEach(([name],j)=>{
 const n=Math.min(8,Math.max(0,i-j*8));
 h+='<details '+(j===chapter?'open':'')+'><summary>'+(j+1)+' • '+name+' <b>'+n+' / 8</b></summary>';
 for(let k=j*8;k<(j+1)*8;k++){
 const [name,text,,,cost]=goals[k];
 h+=row(name,text,k<i?'✓':k===i?'Now':fmt(cost))
 }
 h+='</details>'
 });
 return h+btn('Roxy’s guide','go-help',false,'wide')
 }
 return {goals,setup,paid,panel}
})();
// Commissions use elapsed real time. Stamps and styles carry across prestige.
const PrintHouse=(()=>{
 const jobs=[['Water 3 plants','watered',3,20,1],['Pack 12 pouches','packedTotal',12,45,2],['Sell 30 items','sold',30,120,3]];
 const styles=[['Night bloom','#241f37','#cca8ff'],['Purple haze','#312345','#f7adff'],['Sunset club','#392034','#ffaf99'],['Ice mint','#123344','#72fbea']];
 const data=()=>state.printHouse;
 function setup(){
 state.printHouse??={stamps:0,styles:[0],active:0};
 apply()
 }
 function apply(){
 const [,bg,accent]=styles[data().active]||styles[0];
 document.body.style.setProperty('--pine',bg);document.body.style.setProperty('--accent',accent)
 }
 function tick(){
 const d=data(),j=d.job;
 if(!j||j.done)return;
 const [,key,n]=jobs[j.id];
 if(Records.time()<=j.end&&state[key]-j.start>=n)j.done=true
 }
 function act(id){
 const d=data(),j=d.job;
 tick();
 if(id==='claim'&&j?.done){
 d.stamps+=jobs[j.id][4];d.completed=(d.completed||0)+1;delete d.job;sound('win');burst(12,true)
 }else if(id==='cancel'&&j&&!j.done)delete d.job;
 else if(id.startsWith('take')&&!j&&playerLevel()>=3){
 const i=+id.slice(4),job=jobs[i];if(!job)return;
 d.job={id:i,start:state[job[1]],end:Date.now()+job[3]*60000}
 }else if(id.startsWith('style')){
 const i=+id.slice(5);if(!styles[i])return;
 if(!d.styles.includes(i)){if(d.stamps<3)return;d.stamps-=3;d.styles.push(i)}
 d.active=i;apply()
 }else if(id==='sponsor')sponsor()
 }
 const sponsored=()=>typeof window.showCosmeticAd==='function'&&data().adDay!==dateIndex();
 async function sponsor(){
 if(adBusy||!sponsored())return;
 const d=data();adBusy=true;
 try{
 if(await window.showCosmeticAd()===true&&d===data()&&sponsored()){d.adDay=dateIndex();d.stamps++;save()}
 }catch{toast('Video unavailable')}finally{adBusy=false;if(modal==='print')drawPanel()}
 }
 function panel(){
 const d=data(),j=d.job;
 let h=spread('Timed jobs',d.stamps+' stamps')+'<p>At level 3, start a timed job to earn stamps for menu colours. Time runs even while you’re away. Claim completed jobs here or retry for free.</p>';
 if(!j)jobs.forEach(([name,,n,m,reward],i)=>h+=row(name,m+' min • Earn '+reward+' stamp'+(reward===1?'':'s'),btn(playerLevel()<3?'Level 3':'Start timer','print-take'+i,playerLevel()<3)));
 else{
 const [name,key,n,,reward]=jobs[j.id],left=j.end-Date.now();
 h+=row(name,j.done?'Complete • +'+reward+' stamps':left<=0?'Time up • Try again':Math.min(n,state[key]-j.start)+' / '+n+' • '+clockLabel(left/1000)+' left',btn(j.done?'Claim stamps':left<=0?'Pick new job':'Cancel job',j.done?'print-claim':'print-cancel'));
 h+=btn('Grow room','work',false,'wide')
 }
 h+=title('Menu colours • Cosmetic only');
 styles.forEach(([name,bg,accent],i)=>{
 const owned=d.styles.includes(i);
 h+=row('<span class="seedChip" style="background:'+accent+';border-color:'+bg+'"></span>'+name,owned?'Unlocked permanently':'Spend stamps to unlock this colour',btn(i===d.active?'Active':owned?'Apply':'Buy for 3 stamps','print-style'+i,i===d.active||!owned&&d.stamps<3))
 });
 if(sponsored())h+=btn('Optional video • 1 stamp per day','print-sponsor',adBusy,'wide');
 return h+btn('Story jobs','go-goals',false,'wide')
 }
 return {setup,tick,panel,act}
})();
