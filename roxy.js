'use strict';
// Roxy observes live actions. She never calls a purchase, shipment, planting or checkout.
const Roxy=(()=>{
 const topics={
  storage:[2,'Storage','Running out of room? Lockers give you more space for every harvest.','gear','buy-stash'],
  tins:[2,'Collector tins','Turn 4 pouches of the same strain into a tin for a door customer.','hq','go-studio','studio'],
  print:[3,'Timed jobs','Earn stamps for menu colours. Choose a job when you’re ready to start its timer.','hq','go-print','print'],
  press:[3,'Packing press','Pack more pouches per pull. Your packer uses the same press.','gear','press'],
  radio:[4,'Jukebox','Bring twice as many customers to your Underground door.','gear','buy-radio'],
  licence:[5,'First dispensary','The Green Door comes with its own legal grow room. Open Empire to see the licence.','cartel','dual'],
  bloom:[6,'Bloom lighting','Bloom trades a little speed for an extra bud. Open Grow to see the lighting controls.','work','equip'],
  mix:[8,'Mixing desk','Pair two strains to discover a new one. You keep both parents.','collection','go-genes','genes'],
  water:[8,'Tap watering','This upgrade lets you water soil pots with one tap. You’ll still need water.','gear','buy-tapWater'],
  crew:[10,'Hire a packer','Your packer turns loose buds into pouches while you work elsewhere.','crew','promote-packer'],
  hydro:[11,'Linked pots','Two neighbouring pots can share a water tank. Open Grow to set it up.','work','hydro'],
  lights:[12,'Turbo lights','Speed up growth across your properties by 50%.','gear','buy-speed'],
  watering:[14,'Watering hand','Hire someone to water dry plants and refill tanks from your supplies.','crew','promote-waterer'],
  manager:[15,'Retail manager','A manager handles the till and refills shelves in open stores. You still send stock.','legal','clerk'],
  pump:[17,'Continuous pumps','A pump draws water from your supplies for a linked pair of pots.','work','hydro'],
  soil:[18,'Super soil','Get two extra buds from every harvest.','gear','buy-yield'],
  trim:[19,'Trimmer','A trimmer harvests ripe plants. Promote them later to replant too.','crew','promote-crew'],
  clerk:[23,'Sales clerk','Hire a clerk to sell to door customers while you’re away.','crew','promote-shop']
 };
 const data=()=>state.roxy;
 const cmd=id=>'[data-cmd="'+id+'"]';
 const step=(target,text,done=false)=>({target,text,done});
 const final=(target,text)=>step(target,text,true);
 const firstShop=()=>!!state.legal.branches[0];
 const eligible=id=>id==='licence'?!firstShop():id==='manager'?firstShop():!['tins','clerk','radio'].includes(id)||Empire.street();
 let active='',target=null,anchor='',card,arrow,completed=false;
 function setup(){
 const d=state.roxy??={level:playerLevel(),pending:[],done:{}};
 // Existing businesses do not have to replay the opening or every earlier level.
 if((state.floorData[1]?.sales||state.legal.revenue)&&!d.replay)d.done.shop=true;
 active='';anchor='';
 if(card)hide()
 }
 function introduced(level){return !data().muted&&Object.values(topics).some(t=>t[0]===level)}
 function unlock(level){
 const d=data();
 if(level<=d.level)return;
 // Keep the latest unlocks first after time away. The Guide lists all unlocked lessons.
 const fresh=Object.keys(topics).filter(id=>topics[id][0]>d.level&&topics[id][0]<=level&&eligible(id)&&!d.done[id]);
 d.level=level;
 if(!d.muted&&fresh.length){
 const latest=Math.max(...fresh.map(id=>topics[id][0]));
 d.pending.unshift(...fresh.filter(id=>topics[id][0]===latest))
 }
 }
 function setting(){
 return row('Roxy’s walkthroughs','Highlight the next button when a feature unlocks. Replay lessons in Guide.',btn(data().muted?'Turn on':'Turn off','lesson-toggle'))
 }
 function menu(){
 let h=setting()+'<p>Pick a lesson to follow the highlights. You control every purchase. Skip a lesson whenever you like.</p>';
 if(firstShop())h+=row('Your first shop','Build a shelf, stock it and serve a customer at The Green Door.',btn('Show me','lesson-shop'));
 for(const [id,[level,name,desc]] of Object.entries(topics)){
 if(!eligible(id))continue;
 h+=row(name,desc,btn(level>playerLevel()?'Level '+level:'Show me','lesson-'+id,level>playerLevel()))
 }
 return h+btn('Back to Guide','go-help',false,'wide')
 }
 function choose(id){
 const d=data();
 if(id==='toggle'){
 d.muted=!d.muted;d.pending=[];delete d.replay;
 if(d.muted&&firstShop())d.done.shop=true;
 hide();save();drawPanel();return
 }
 if(id==='shop'?!firstShop():!topics[id]||!eligible(id)||topics[id][0]>playerLevel())return;
 d.replay=id;
 if(id==='shop'){
 delete d.free;d.startSales=state.floorData[1]?.sales||0;
 Floor.show(1)
 }else closePanel();
 hide();save();sync()
 }
 function finish(id){
 const d=data();
 d.done[id]=true;d.pending=d.pending.filter(k=>k!==id);
 if(d.replay===id)delete d.replay;
 hide();save()
 }
 function lesson(id){
 const [,name,desc,route,button,page]=topics[id];
 const shopping=route==='crew'||route==='gear';
 const root=shopping?'shop':route;
 if(Build.active||Floor.active)return;
 if(!modal||modal==='menu'){
 const link=root==='hq'?'#hq':root==='collection'?'#collection':root==='legal'?'#hq':'nav [data-open="'+root+'"]';
 const where=shopping?'Shop':root==='hq'||root==='legal'?'Business':root==='collection'?'Collection':null;
 if(link==='#hq'||link==='#collection'){
 if(!modal)return step('#menuButton',desc+' Open Menu for '+where+'.')
 }else if(modal)return;
 return step(link,desc+(where?' Tap '+where+'.':''))
 }
 if(root==='legal'&&modal==='hq')return step(cmd(tab?'tab-0':'go-legal'),'Choose My dispensaries under Today to see your retail manager.')
 if(page&&modal===page){
 if(page==='print'){
 const job=state.printHouse.job;
 if(job)return job.done?final(cmd('print-claim'),'Your job is finished! Claim your stamps here.'):final(cmd('work'),'You have a timed job. Return here to claim stamps or retry if time runs out.');
 return final('[data-cmd^="print-take"]:enabled','Pick one job. Time runs even while you’re away. Come back here to claim your stamps.')
 }
 if(page==='studio')return final(document.querySelector('[data-cmd^="craft-"]:enabled')?'[data-cmd^="craft-"]:enabled':null,'Make a tin here, then sell it at the door. You need 4 packed pouches of one strain.');
 return final(document.querySelector('#parentA')?'#parentA':cmd('go-shop'),'Choose a base and an accent. Unlocking a mix gives 3 seeds and a trait point. Buy missing strains in Shop.')
 }
 if(route==='work'&&modal==='rig'){
 if(id==='bloom'){
 if(tab!==0)return step(cmd('tab-0'),'Open Power to see the lighting modes.');
 if(Rig.get().light<1)return final(cmd('rig-light'),'You need a UV rail before switching to Bloom. A starter lamp alone can’t switch modes.');
 return final(cmd('rig-uv3'),'Bloom needs 5 power per rail. Keep it on for at least 75% of a plant’s growth to get an extra bud.')
 }
 if(tab!==1)return step(cmd('tab-1'),'Choose Pots & hydro to manage linked pots.');
 const pump=id==='pump',action=pump?'rig-pump':'rig-rack';
 const square=pump?'.floorplan .hydro':'.floorplan .vacant';
 const control=document.querySelector(cmd(action))?cmd(action):document.querySelector(square)?square:null;
 return final(control,pump?'Select a linked pair. A pump uses 1 extra power and water from your supplies.':'Select an empty pot next to another empty pot. Link uses 2 power. Both pots grow the same strain.')
 }
 if(modal!==root)return;
 if(shopping&&tab!==(route==='gear'?1:2))return step(cmd(route==='gear'?'tab-1':'tab-2'),desc+' Choose '+(route==='gear'?'Gear.':'Crew.'));
 if(route==='hq'&&tab)return step(cmd('tab-0'),'Switch to Today to find '+name+'.');
 if(id==='licence')return state.cash<5000?final(cmd('dual'),'Save $5,000 for the licence. You can keep selling at the door. I’ll bring your first 4 pouches.'):step(cmd('dual'),'Open The Green Door for $5,000. You get a legal grow room and I’ll bring 4 free pouches.');
 if(id==='bloom')return step(cmd(button),'Tap Power & lights to see the modes available for your UV rails.');
 if(page||route==='work')return step(cmd(button),route==='work'?'Choose Pots & hydro to see how linked pots work.':id==='print'?'Open Print House for timed jobs and new menu colours.':'Choose '+name+' to see how it works.');
 const option=document.querySelector(cmd(button));
 if(!option||option.textContent==='Owned'||(route==='crew'&&state.items[button.slice(8)])||(id==='manager'&&state.legal.clerk)||(id==='press'&&pressSize()>1))return final(null,name+' is already part of your business.');
 return final(cmd(button),desc+(option.disabled?' Save up for the price shown.':' Buy it when you’re ready.'))
 }

 function farmStep(){
 const home=Empire.homeRoom(true);
 if(!Empire.licensed()){
 if(modal==='work'||modal==='places'||modal==='cartel')return step(cmd('lot-'+home),'Visit your legal grow room. Underground pouches stay with your door customers.');
 if(!modal)return step('nav [data-open="work"]','Open Grow to switch to the legal room that supplies The Green Door.');
 return
 }
 const ready=slots().some(p=>p.progress>=1),dry=slots().some(p=>p.seed!==null&&!p.water);
 const loose=stashLedger().roomLoose,needSeeds=!Object.values(state.supply.seeds).some(Boolean);
 if(modal==='sow')return needSeeds?step(cmd('go-shop'),'Buy a seed, then return to plant it here.'):step('[data-cmd^="sow-"]:enabled','Choose a strain for the shop. Rae loves Copper Finch, but you can start with any strain.');
 if(modal==='shop'&&tab===0&&(dry&&!state.supply.water||needSeeds)){
 return step(dry&&!state.supply.water?cmd('waterbuy-10'):'[data-cmd^="packseed-"]:enabled','Buy the supplies you need, then return to your legal grow room.')
 }
 if(modal==='work'||modal==='stash'){
 if(loose)return step(cmd('pack'),'Pack the loose buds here. Only sealed pouches can travel to a shop.');
 if(modal==='stash')return;
 if(ready)return step(cmd('nexttrim'),'Trim the ripe plant, then pack the buds into pouches.');
 if(dry)return step('[data-cmd^="dryplot-"], [data-cmd="go-shop"]','Find the thirsty plant. You need water to start it growing.');
 return step(needSeeds?cmd('go-shop'):cmd('plantone'),'Plant a legal crop here to supply The Green Door.')
 }
 if(modal)return;
 if(loose)return step('[data-supply="stash"]','Tap Pouches, then Pack to seal your legal harvest for delivery.');
 const p=slots()[selected];
 if(ready)return p.progress>=1?step('#action','Tap Trim and cut the gold buds for your first delivery.'):step('#findRipe','Tap the scissors to find a ripe plant.');
 if(dry){
 if(!state.supply.water)return step('[data-supply="shop"]','Buy water before watering this crop.');
 if(p.seed===null||p.water)return step('#findDry','Tap the drop to find a dry plant.');
 return step('#action',Rig.rack(selected)?'Open the tank controls to water the linked pair.':needsHold(p)?'Hold the water button for one second to start this crop.':'Tap Water to start this crop.')
 }
 if(slots().some(p=>p.seed!==null))return step(null,'Your legal crop is growing. You can leave the room. I’ll help you pack when it’s ready.');
 if(needSeeds)return step('nav [data-open="shop"]','Buy a seed in Shop to grow your first legal crop.');
 return step(Rig.installed(selected)?'#action':'nav [data-open="work"]','Tap Plant in an empty legal pot. Your underground stock stays separate.')
 }
 function shopStep(){
 const d=data(),f=state.floorData[1],store=state.legal.branches[0],here=Floor.active&&Floor.index===1;
 const stored=sumStock(store.stock),incoming=inbound(0),onShelf=f?.stock.length||0;
 const busy=f?.guests.some(g=>g.phase!=='leave'),packed=legalCount();
 const requests=openingRequests(f);
 const gift=requests.length&&stored;
 const nextGift=f&&onShelf+(f.trip?1:0)<Floor.size(f)?requests.findIndex(r=>r.matches&&!r.stocked&&store.stock[r.id]):-1;
 const freeShelf=f&&Floor.size(f)===2&&!f.open&&!busy&&!onShelf;
 const affordable=state.cash>=Build.shelfCost||f?.layout?.items.some(p=>p.stored&&p.type==='display');
 if(Build.active){
 if(!here||!freeShelf)return;
 if(!Build.valid)return step('[data-build="undo"]:enabled','Red means the layout needs work. Move the item clear of the aisle or undo your last move.');
 if(Floor.size(f,Build.plan)>Floor.size(f))return step('#applyBuild','Drag the shelf to move it, or tap Save to keep it and pay the amount shown.');
 if(!document.querySelector('[data-build="add:display"]'))return step('[data-build="cat:Shop"]','Choose Shop to see the sales shelves.');
 if(document.querySelector('[data-build="add:display"]:disabled'))return step('[data-build="cancel"]','You can cancel and use your free shelf. A new sales shelf costs '+fmt(Build.shelfCost)+'.');
 return step('[data-build="add:display"]','Tap Sales shelf to preview two extra slots. You only pay for new furniture when you save.')
 }
 if(modal==='legal'||modal==='branches'){
 if(modal==='legal'&&branch!==0)return step(cmd('dest-0'),'Select The Green Door to set up your first shop.');
 return step(cmd('flvisit-1'),gift?'Your first 4 pouches are on me! Tap Visit The Green Door and let’s stock the shelf.':'Visit The Green Door. It comes with two shelf slots and a separate legal grow room.')
 }
 if(modal==='delivery'){
 if(incoming||stored)return step(Floor.active?cmd('go-flstock'):cmd('flvisit-1'),incoming?'Delivery takes 10 seconds. Head back to the shop while the pouches travel.':'Delivery received! Return to the shop to stock the shelf.');
 if(!packed)return step('#close','You need packed stock from your legal grow room. Close this panel to get started.');
 if(branch!==0)return step(cmd('dest-0'),'Choose The Green Door as your destination.');
 if(!maxSend())return step('#shipFrom','Select a legal grow room with packed pouches.');
 return step(cmd('dispatch'),'Choose how many pouches to send, then tap Send. One pouch is enough to open.')
 }
 if(!here){
 if(Floor.active)return !modal?step('#switchStore','Tap the store name to switch back to The Green Door.'):null;
 if(!d.visited||stored||onShelf||busy||incoming||f?.trip){
 if(modal==='menu')return step('#hq','Open Business to find The Green Door.');
 if(!modal)return step(document.querySelector('[data-shop="1"]')?'[data-shop="1"]':'#menuButton',incoming?'Your delivery is travelling. Visit The Green Door to stock it when it arrives.':'Visit The Green Door to set up your shop.');
 if(modal==='hq')return step(cmd(tab?'tab-0':'go-legal'),'Open My dispensaries under Today to find The Green Door.');
 return
 }
 if(packed){
 if(modal==='stash'||modal==='work'||modal==='hq')return step('[data-cmd^="from-"]','Choose Send stock to deliver your packed pouches.');
 if(!modal)return step('[data-supply="stash"]','Your legal pouches are packed. Tap Pouches to send them to the shop.');
 return
 }
 return farmStep()
 }
 d.visited=true;
 if(!$('fitPreview').hidden)return;
 if(modal==='flstock'){
 if(nextGift>=0){
 const {id,name}=requests[nextGift];
 const want=name+' wants '+strains[id].name+'. ';
 return nextGift===0?step(cmd('flstock-'+id),want+'Tap Stock 1 to put one pouch on the shelf.'):step(cmd('flfill-'+id),want+'Tap Fill to stock the remaining slots.')
 }
 if(onShelf||busy)return step('#close','Your display is stocked. Close Inventory to run the shop.');
 if(stored||Workshop.amount(f)||state.cards.packs){
 const wanted=CustomerRep.preview(f).want;
 const fill=document.querySelector(cmd('flfill-'+wanted)+':enabled')||document.querySelector('[data-cmd^="flfill-"]:enabled:not([data-cmd="flfill-9000"])')||document.querySelector(cmd('flfill-9000')+':enabled');
 if(fill)return step(cmd(fill.dataset.cmd),'Tap Fill to move these items from the back room onto the shelf. Customers shop from the display.')
 }
 if(incoming||f.trip)return step(null,'The stock is on its way. I’ll point out Fill as soon as it arrives.');
 if(packed)return step(cmd('supplyto-0'),'Choose Send stock to bring pouches here from a legal grow room.');
 return step(cmd('flsupply'),'Tap Legal grow room. Grow and pack a harvest there before sending it here.')
 }
 if(modal)return;
 if(f.guests.some(g=>g.phase==='pay'))return step('#scanItem','Tap Scan for each item to finish faster, or let the till finish automatically.');
 if(f.guests.some(g=>g.phase==='ready'))return step('.serveNow:not([hidden]), #floorHint:not([hidden])','Tap the waiting customer to start checkout.');
 if(busy)return step(null,'Let the shopper pick their items. I’ll show you where to tap when they reach the till.');
 if(onShelf&&nextGift>=0)return step('#restock','Tap Inventory again to add the other strain for your first two customers.');
 if(onShelf)return f.open?step(null,'You’re open! Your first customer will walk to the shelf, then to the till.'):step('#door','Your shelf is stocked. Tap Open shop to welcome your first customer.');
 if(freeShelf&&affordable&&!d.free)return {...step('#buildShop',gift?'I brought 4 pouches. Tap Build shelves to display all 4, or use your free shelf for 2.':'Tap Build shelves to add two more slots, or start selling with the two free slots.'),offer:true};
 const starter=freeShelf&&!d.free?'Your first two shelf slots are free. ':'';
 if(nextGift>=0)return step('#restock','I left 4 free pouches in the back room. Tap Inventory to put them on display.');
 if(stored||incoming||packed||f.trip||Workshop.amount(f)||state.cards.packs)return step('#restock',starter+'Tap Inventory to get stock onto your shelf.');
 return step('#floorBack',starter+'Tap Grow room to grow and pack legal stock for this shop.')
 }

 function clearTarget(){
 if(target){
 target.classList.remove('roxyAim');
 target.removeAttribute('aria-describedby');
 target=null
 }
 arrow.hidden=true
 }
 function hide(){
 if(!card)return;
 if(!card.hidden){card.hidden=true;clearTarget()}
 active='';anchor=''
 }
 function paint(id,hint){
 if(!hint)return hide();
 const next=hint.target?document.querySelector(hint.target):null;
 if(hint.target&&(!next||!next.getClientRects().length))return hide();
 const key=id+'|'+modal+'|'+hint.target;
 const change=key!==anchor;
 if(target!==next)clearTarget();
 anchor=key;active=id;completed=hint.done;
 const parent=modal?$('panel'):document.body;
 if(card.parentElement!==parent)parent.insertBefore(card,modal?$('content'):null);
 card.hidden=false;
 card.className=modal?'inMenu':Build.active?'inBuild':Floor.active?'inStore':'inRoom';
 put('coachTitle','Roxy • '+(id==='shop'?'The Green Door':topics[id][1]));
 put('coachText',hint.text);
 put('coachSkip',hint.done?'Got it':'Skip');
 $('coachFree').hidden=!hint.offer;
 if(!next){arrow.hidden=true;return}
 if(target!==next){
 target=next;target.classList.add('roxyAim');
 target.setAttribute('aria-describedby','coachText')
 }
 const scroller=next.closest('#content,#buildList');
 let r=next.getBoundingClientRect();
 if(scroller){
 const bounds=scroller.getBoundingClientRect();
 const top=bounds.top+(scroller.querySelector('.inventoryTabs')?.offsetHeight||0);
 if(change&&(r.top<top+6||r.bottom>bounds.bottom-6||r.left<bounds.left||r.right>bounds.right)){
 next.scrollIntoView({block:'center',inline:'center',behavior:'instant'});r=next.getBoundingClientRect()
 }
 if(r.bottom<top||r.top>bounds.bottom||r.right<bounds.left||r.left>bounds.right){arrow.hidden=true;return}
 }
 if(!modal){
 const c=card.getBoundingClientRect();
 if(r.bottom>c.top-6&&r.top<c.bottom+6)card.classList.add('lower')
 }
 const above=r.top>40&&(!modal||r.top>$('content').getBoundingClientRect().top+22);
 arrow.hidden=false;
 arrow.className=above?'':'below';
 arrow.style.left=(r.left+r.width/2)+'px';
 arrow.style.top=(above?r.top-8:r.bottom+8)+'px'
 }
 function sync(){
 const d=data();
 if(!card||(!modal&&Rewards.busy)||state.tour!==7||Bench.active||viewing||Care.active||moving>=0||d.muted&&!d.replay)return hide();
 if(firstShop()){
 if(d.replay==='licence')d.replay='shop';
 if(!d.done.licence){d.done.licence=true;d.pending=d.pending.filter(id=>id!=='licence')}
 }
 const id=d.replay||(firstShop()&&!d.done.shop?'shop':d.pending[0]);
 if(!id)return hide();
 if(id==='shop'){
 const f=state.floorData[1];
 if(!firstShop())return finish(id);
 if(f?.sales&&!d.replay){
 if(Floor.index===1&&!modal&&!Build.active)return paint(id,final('#shopSales','First sale! Tap your balance for the receipt. For more stock, pack a legal harvest and choose Storage → Send stock.'));
 return finish(id)
 }
 if(d.replay&&f?.sales>(d.startSales||0)){
 if(Floor.index!==1||modal||Build.active)return finish(id);
 return paint(id,final('#shopSales','Sale complete! Tap your balance for the receipt. Upgrade checkout speed in Manage.'))
 }
 return paint(id,shopStep())
 }
 if(!topics[id]||!eligible(id))return finish(id);
 paint(id,lesson(id))
 }
 function bind(){
 card=$('coach');arrow=$('coachPoint');
 $('coachFace').innerHTML=portrait(8);
 $('coachSkip').onclick=()=>{if(active)finish(active)};
 $('coachFree').onclick=()=>{data().free=true;save();sync()};
 // Complete optional lessons on the actual highlighted action, including keyboard activation.
 document.addEventListener('click',e=>{
 if(active&&target?.contains(e.target)&&!target.disabled&&completed)finish(active)
 },true)
 }
 return {setup,bind,menu,setting,unlock,introduced,choose,sync}
})();
