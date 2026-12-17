'use strict';
const Cards=(()=>{
 const names=['Mint Riot','Orange Peel','Lemon Halo','Purple Rush','Ice Pop','Velvet Vine','Sugar Pine','Cherry Bomb','Night Shift','Sky High','Blue Dream','Sour Star','Silver Mist','Green Machine','King Cola','Lava Cake','Neon Queen','Sun King','Violet Void','Solar Flare','Moon Dust','Alien Mint','Black Hole','Supernova','Backdoor OG','Night Courier','Velvet Rope','Secret Garden','Mothership','County Crown'];
 const levels=['Common','Uncommon','Rare','Epic','Super Rare'],colors=['#ffecc7','#affd52','#53deff','#ea8fff','#ffd338'];
 const tier=i=>i<8?0:i<14?1:i<19?2:i<22?3:i<24?4:[1,1,2,2,3,4][i-24];
 const ids=names.map((_,i)=>i);
 const odds=[55,30,10,4.25,.75],foilCost=24,crown=29;
 const crownReady=()=>state.cards.opened>=100||!!state.cards.owned[crown];
 const pools=levels.map((_,t)=>ids.filter(i=>tier(i)===t));
 const lore=[
 'The first voice on pirate radio. Still louder than the sirens.',
 'That hiss in the citrus grove? It’s getting closer.',
 'One sour miracle above the county line.',
 'The only car that ever outran the sunset.',
 'Sold from a truck that only stops during heat waves.',
 'This one bites back. Just ask the last florist.',
 'Somewhere under the snow, a candy shop is still open.',
 'Two cherries. One fuse. A very short lunch break.',
 'The rooftops have eyes, and they keep the books.',
 'Every Sunday, the pilot draws a heart above the farms.',
 'The whole block falls asleep when the moon turns blue.',
 'The county fair’s undefeated sour candy champion.',
 'A howl rolls downhill. The mist starts running.',
 'Built from an old tractor and three broken arcade cabinets.',
 'The palace smells like harvest day all year.',
 'Every slice comes with its own evacuation route.',
 'She owns every sign that lights up Sunset Strip.',
 'When he roars, the streetlights switch off.',
 'Stare too long and it starts collecting you.',
 'The last bird anyone saw before the solar storm.',
 'One small sprout. One very long way home.',
 'The first offworld customer ordered a mint shake.',
 'Everything goes in. Only the receipts come out.',
 'For one second, every window in the county turned pink.',
 'Knock twice. He knows who you are.',
 'Rain or shine, the last delivery lands before dawn.',
 'Everyone knows the club. Nobody knows the password.',
 'The key was buried beneath the first pot.',
 'Crop circles were just the parking spaces.',
 'Eight districts. One crown. Nobody wears it twice.'
 ];
 let reveal=[],detail=null,returnTab=1,albumScroll=0;
 function setup(){
 state.cards??={packs:0,owned:{},foil:0};
 // Older albums retain every copy, including duplicates already traded for foil.
 state.cards.opened??=Math.floor(Object.values(state.cards.owned).reduce((n,q)=>n+q,0)/3);
 delete state.cards.guest;delete state.cards.deals;
 reveal=[];detail=null
 }
 function award(i){
 const c=state.cards;
 if(c.owned[i])c.foil+=tier(i)+1;
 c.owned[i]=(c.owned[i]||0)+1
 }
 // Before pack 101 there are only two eligible Super Rares. Reroll an exhausted
 // tier among the remaining tiers without ever repeating a print.
 function draw(excluded){
 const choices=pools.map(pool=>pool.filter(i=>!excluded.includes(i)&&(i!==crown||crownReady())));
 let roll=Math.random()*odds.reduce((n,w,i)=>n+(choices[i].length?w:0),0);
 const pool=choices.find((a,i)=>a.length&&(roll-=odds[i])<0);
 return pool[Math.floor(Math.random()*pool.length)]
 }
 // Consume and award in the same save at the seam. Reloading can only replay the reveal.
 function rip(){
 const c=state.cards;
 if(c.opening||!c.packs)return false;
 const pulls=[];
 while(pulls.length<3)pulls.push(draw(pulls));
 c.packs--;c.opened++;
 c.opening={pulls,shown:0,bonus:pulls.map(i=>c.owned[i]?tier(i)+1:0)};
 pulls.forEach(award);save();
 return true
 }
 function collect(){
 if(!state.cards.opening)return;
 reveal=state.cards.opening.pulls;
 delete state.cards.opening;tab=0;save();drawPanel();
 $('content').scrollTop=0
 }
 function act(k){
 const c=state.cards,i=+k.slice(1);
 if(k==='shop'){if(!Floor.active)Floor.show();if(Floor.active)openPanel('flstock');return}
 if(k==='buy'||k==='box'){
 const n=k==='box'?5:1;
 if(!purchase(n*125))return;
 c.packs+=n;reveal=[]
 }else if(k==='open'){
 if(!c.packs&&!c.opening)return;
 tab=4;$('content').scrollTop=0
 }else if(k==='foil'){
 if(c.foil<foilCost)return;
 c.foil-=foilCost;c.packs++;reveal=[];sound('win')
 }else if(k[0]==='i'){
 if(tab!==3){returnTab=tab;albumScroll=$('content').scrollTop}
 detail=i;tab=3;$('content').scrollTop=0
 }else if(k==='return'){
 tab=returnTab;
 requestAnimationFrame(()=>{if(modal==='cards')$('content').scrollTop=albumScroll})
 }
 }
 // The six-by-five sheet follows the same stable IDs used by existing saves.
 function print(i){
 return '<span class="illustration" style="background-position:'+i%6*20+'% '+Math.floor(i/6)*25+'%"></span>'
 }
 function tile(i,preview=false){
 const n=state.cards.owned[i]||0,t=tier(i);
 const attr=preview?'div'+(t>=2?' tabindex="0" aria-label="'+names[i]+', holographic. Drag or use arrow keys to tilt."':''):'button data-cmd="card-i'+i+'"';
 return '<'+attr+' class="print rarity'+t+(preview||n?(t>=2?' holo':''):' unknown')+'" style="--tone:'+colors[t]+'"><span class="number">#'+String(i+1).padStart(2,'0')+' • '+levels[t]+'</span><span class="artWindow">'+print(i)+'</span><b>'+names[i]+'</b><small>'+(n?'Owned × '+n:'Uncollected')+'</small></'+(preview?'div':'button')+'>'
 }
 function panel(){
 if(tab===4)return '<section id="unseal" aria-label="Open booster"></section>';
 const c=state.cards;
 let h=spread(Object.keys(c.owned).length+' / 30 cards',c.foil+' foil'+(tab===3?'':' • '+fmt(state.cash)));
 h+='<div class="tabs">'+['Packs','Album'].map((x,i)=>'<button class="tab '+(tab===i||(i===1&&tab===3)?'':'off')+'" data-cmd="tab-'+i+'">'+x+'</button>').join('')+'</div>';
 if(tab===1)return h+btn('Hang cards in this '+(Floor.active?'shop':'farm'),'go-display',false,'wide')+'<div class="collect">'+ids.map(i=>tile(i)).join('')+'</div>';
 if(tab===3){
 h+='<div class="cardViewer">'+btn('‹','card-i'+((detail+29)%30))+tile(detail,true)+btn('›','card-i'+((detail+1)%30))+'</div>';
 if(tier(detail)>=2)h+=Booster.tiltHint();
 h+='<p class="lore">“'+lore[detail]+'”</p><p>'+(detail===crown&&!crownReady()?'County Crown enters the draw from pack 101.':'Booster odds • '+levels[tier(detail)]+' cards have a '+odds[tier(detail)]+'% chance per draw.')+'</p>';
 return h+btn(returnTab?'Back to album':'Back to packs','card-return',false,'wide')
 }
 h+=row('Sealed boosters × '+c.packs,'Opening a pack adds 3 different cards to your album.',btn(c.opening?'Resume '+c.opening.shown+'/3':'Open 1 pack','card-open',!c.packs&&!c.opening));
 if(reveal.length)h+='<div class="collect reveal">'+reveal.map(i=>tile(i)).join('')+'</div>';
 h+=row('Buy boosters',Empire.legal()?'Open a pack or sell it sealed for $195 in a store.':'Open packs to collect cards.','<div class="supplyChoices">'+btn('Buy 1 for $125','card-buy',state.cash<125)+btn('Buy 5 for $625','card-box',state.cash<625)+'</div>');
 h+=row('Trade foil for a booster','Duplicates earn 1–5 foil by rarity',btn('Trade '+foilCost+' foil','card-foil',c.foil<foilCost));
 h+=row('County Crown',crownReady()?'In the Super Rare pool':'Joins the Super Rare pool from pack 101',c.opened+(crownReady()?'':' / 100')+' opened');
 return h+(Empire.legal()?btn('Open store inventory','card-shop',false,'wide'):'')+'<p>Base odds per draw • '+odds.map((v,i)=>v+'% '+levels[i]).join(', ')+'. No repeats within a pack. The 3 Super Rares share the gold tier.</p>'
 }
 return {setup,act,panel,rip,collect,tile,print,tier,names,levels,colors}
})();
