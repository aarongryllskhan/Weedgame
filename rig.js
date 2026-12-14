'use strict';
const Rig=(()=>{
 const modes=[['Flow',2,1,1,0],['Sprint',3,1.55,0,0],['Heavy',3,.86,3,0],['Prism',3,1,0,25]];
 const runs=[['Quick',1,1],['Extended',5,2],['Overnight',24,4]];
 function room(i,legacy=false,first=false){
 const n=sites[i].cols*sites[i].rows;
 return {pots:Array.from({length:n},(_,j)=>legacy||first&&j===6),light:legacy?Math.ceil(n/4):first?0:-1,
 boxes:legacy?Math.ceil(n/4)-1:0,racks:[],run:0,spot:-1,ownsSpot:false}
 }
 function setup(){
 if(!state.rooms)state.rooms=state.lots.map((lot,i)=>lot?room(i,true):null);
 state.lots.forEach((lot,i)=>{if(lot&&!state.rooms[i])state.rooms[i]=room(i)})
 }
 const get=(site=state.site)=>state.rooms[site];
 const installed=(i,site=state.site)=>!!get(site)?.pots[i];
 const rack=(i,site=state.site)=>get(site)?.racks.find(a=>a.left===i||a.left+1===i);
 const fitted=r=>r.pots.filter(Boolean).length;
 const coverage=r=>r.light<0?0:r.light===0?2:r.light*4;
 const power=r=>3+3*r.boxes+(r.layout?3*Build.extras('power',r.layout).length:0);
 const load=r=>(r.light<0?0:r.light===0?1:3*r.light)+(r.spot>=0?1:0)+r.racks.reduce((v,a)=>v+modes[a.mode][1]+Number(a.pump),0);
 const total=()=>state.rooms.reduce((n,r)=>n+(r?fitted(r):0),0);
 function effect(r,a,i){
 const [,draw,speed,bonus,quality]=modes[a?.mode||0],run=runs[r.run];
 return {speed:(a?speed:1)/run[1],bonus:a?bonus:0,mult:run[2],quality:quality+(r.spot===i?15:0),run:r.run,mode:a?.mode}
 }
 function plan(i,site,p,repeat){
 const r=get(site),a=rack(i,site);
 p.rig=effect(r,a,i);
 if(a){
 p.repeat=a.repeat&&!repeat;
 if(a.pump&&state.supply.water>0||a.tank>0){
 if(a.tank)a.tank--;else state.supply.water--;p.water=true;state.watered++
 }else if(!a.due&&!a.pump&&employed('waterer')&&state.supply.water>=4){state.supply.water-=4;a.due=state.seconds+5}
 }
 }
 function refill(){
 for(let site=0;site<state.rooms.length;site++){
 const r=get(site);if(!r)continue;
 for(const a of r.racks){
 if(a.due&&state.seconds>=a.due){a.tank=4;a.due=0}
 for(const i of [a.left,a.left+1]){
 const p=state.lots[site][i];
 if(p.seed===null||p.water)continue;
 if(a.tank){a.tank--;water(p,true)}else if(a.pump&&state.supply.water)water(p)
 else if(!a.due&&!a.pump&&employed('waterer')&&state.supply.water>=4){state.supply.water-=4;a.due=state.seconds+5;state.co.staff[0]++}
 }
 }
 }
 }
 function canPlace(p,site,seed){
 const i=state.lots[site].indexOf(p);
 if(!installed(i,site)||p.seed!==null)return false;
 const a=rack(i,site);
 if(!a)return true;
 const other=state.lots[site][i===a.left?i+1:i-1];
 return other.seed===null||other.seed===seed
 }
 function pair(i){
 const r=get(),cols=sites[state.site].cols;
 for(const left of [i,i-1])if(left>=0&&left+1<r.pots.length&&left%cols!==cols-1&&Build.linked(left)&&[left,left+1].every(j=>installed(j)&&!rack(j)&&slots()[j].seed===null))return left;
 return -1
 }
 function quote(r){
 const n=r.pots.length-fitted(r),light=Math.ceil(r.pots.length/4);
 const boxes=Math.ceil(Math.max(0,load({...r,light})-power(r))/3);
 const rails=Math.max(0,light-Math.max(r.light,0));
 return {n,light,boxes,rails,cost:n*60+rails*120+boxes*260}
 }
 function cost(r,i){
 if(r.pots[i])return 0;
 if(fitted(r)>=coverage(r)||r.light<0)return -1;
 return 60
 }
 function grid(){
 return '<div class="floorplan" style="--cols:'+sites[state.site].cols+'">'+slots().map((p,i)=>{
 const a=rack(i);
 return '<button data-cmd="spot-'+i+'" class="'+(i===selected?'chosen ':'')+(!installed(i)?'socket':a?'hydro':p.seed===null?'vacant':!p.water?'dry':p.progress>=1?'ripe':'growing')+'" title="Spot '+(i+1)+' • '+(!installed(i)?'No pot':plotStatus(p))+'">'+(!installed(i)?'–':p.seed===null?a?'H':'+':!p.water?'!':p.progress>=1?'✓':Math.floor(p.progress*100))+'</button>'
 }).join('')+'</div>'
 }
 function needs(r,n){return load(r)+n>power(r)}
 function nextRail(r){return r.light<0?1:r.light===0?2:3}
 function info(){
 const r=get(),i=selected,a=rack(i),p=slots()[i],left=pair(i),q=quote(r);
 const plant=strains[state.active],v=effect(r,a,i);
 const button=(name,key,price,off=false)=>btn(name+(price?' '+fmt(price):''),'rig-'+key,off||state.cash<price);
 const draw=load(r),budget=power(r);
 let h=spread(Empire.siteName(state.site),fmt(state.cash))+'<div class="notice">'+fitted(r)+' plots • '+coverage(r)+' lit spaces<span>Power '+draw+' / '+budget+'</span></div>'+grid();
 h+=row('Socket '+(i+1)+' • '+(a?'Hydro '+(a.left+1)+' + '+(a.left+2):installed(i)?'Soil pot':'Bare floor'),!installed(i)?'Needs a pot and lamp coverage':plotStatus(p),installed(i)?btn('Grow','work'):cost(r,i)<0?btn('Light first','rig-light',true):button('Pot','pot',60));
 const lightCost=r.light<0?65:120;
 if(coverage(r)<r.pots.length)h+=row(r.light<0?'Starter lamp':r.light===0?'Wide rail':'Extra rail',(r.light<0?'Lights two spaces':r.light===0?'Replace starter • lights four':'+4 lit spaces')+' • +'+nextRail(r)+' power',button(needs(r,nextRail(r))?'Power first':'Buy','light',lightCost,needs(r,nextRail(r))));
 h+=row('Power cabinet','+3 power for this room • '+(budget-draw)+' spare',button('Add','box',260));
 if(a){
 const current=modes[a.mode];
 h+=title('Hydroponics • linked pair');
 h+=row(current[0]+' • '+current[1]+' power',a.pump?'Water left • '+state.supply.water:a.due?'Filling • '+clockLabel(a.due-state.seconds):a.tank+' / 4 charges • 1 per plant',a.pump?'Online':button('Refill','water',0,!!a.due||a.tank===4||state.supply.water<4-a.tank));
 h+='<div class="filters">'+modes.map(([label,power],j)=>filterButton(label,'rig-mode'+j,a.mode===j,needs(r,power-current[1]))).join('')+'</div><p>Flow adds 1 bud. Sprint gives +55% speed. Heavy adds 3 buds at −14% speed. Prism gives +25 quality. Advanced modes use 3 power.</p>';
 h+=row('One repeat','Auto-trim and restart once per manual planting. Trimmer repeats indefinitely.',button(a.repeat?'On':'Off','repeat',0));
 if(!a.pump)h+=row('Continuous pump','Draws from purchased water • +1 power',button(needs(r,1)?'Power first':'Install','pump',340,needs(r,1)));
 h+=row('Start linked pair','Same strain • uses two seeds',button('Choose seeds','pair',0,[a.left,a.left+1].some(j=>slots()[j].seed!==null)));
 }else{
 h+=row('Hydroponic rack',left<0?'Use two empty neighbours. In Build, tap a pot and Align to restore spacing.':('Connect '+(left+1)+' + '+(left+2)+' • 2 power • 4 charges'),button(needs(r,2)?'Power first':'Link','rack',900,left<0||needs(r,2)));
 h+='<p>Linked pots share a strain, a tank and a growth mode. Refill takes 12s. A watering hand refills an empty rack in 5s.</p>'
 }
 h+=row('Spotlight • +15 quality',r.spot>=0?'On socket '+(r.spot+1)+' • tap again to store':'One socket • +1 power',button(r.spot===i?'Store':r.ownsSpot?'Assign':'Buy','spot',r.ownsSpot?0:120,!installed(i)||r.spot<0&&needs(r,1)));
 h+=title('Next cycle • '+plant.name);
 h+='<div class="filters">'+runs.map(([label],j)=>filterButton(label,'rig-run'+j,r.run===j)).join('')+'</div>';
 h+=row(clockLabel(duration(state.active)/v.speed)+' • '+((qty(state.active)+v.bonus+Math.floor(state.league.levels[2]/2))*v.mult*(boosted('double')?2:1))+' buds','Per plant before feed • '+(capacity()-used())+' storage free',v.quality?'+'+v.quality+' quality':'');
 h+='<p>Room schedule, mode and spotlight apply to the next planting. Active plants keep their settings. Extended takes 5× as long for 2× yield. Overnight takes 24× for 4× yield.</p>';
 if(q.n)h+=row('Fit remaining sockets',q.n+' pots • '+q.rails+' wide rails • '+q.boxes+' power cabinets',button('Fit all','fit',q.cost));
 return h
 }
 function change(key){
 const r=get(),i=selected,a=rack(i),left=pair(i);
 const free=n=>!needs(r,n);
 switch(key){
 case 'pot':if(cost(r,i)!==60||!purchase(60))return;r.pots[i]=true;break;
 case 'box':if(!purchase(260))return;r.boxes++;break;
 case 'light':if(coverage(r)>=r.pots.length||!free(nextRail(r))||!purchase(r.light<0?65:120))return;r.light++;break;
 case 'spot':if(!installed(i)||r.spot<0&&!free(1)||!r.ownsSpot&&!purchase(120))return;r.ownsSpot=true;r.spot=r.spot===i?-1:i;break;
 case 'rack':if(left<0||!free(2)||!purchase(900))return;r.racks.push({left,repeat:true,pump:false,tank:4,mode:0,due:0});break;
 case 'water':if(!a||a.due||a.pump||a.tank===4||state.supply.water<4-a.tank)return;state.supply.water-=4-a.tank;a.due=state.seconds+12;break;
 case 'repeat':if(!a)return;a.repeat=!a.repeat;break;
 case 'pump':if(!a||a.pump||!free(1)||!purchase(340))return;a.pump=true;a.due=0;break;
 case 'pair':if(!a||[a.left,a.left+1].some(j=>slots()[j].seed!==null))return;Empire.choose('pair');break;
 case 'fit':{
 const q=quote(r);if(!q.n||!purchase(q.cost))return;
 r.pots.fill(true);r.light=q.light;r.boxes+=q.boxes;break
 }
 default:{
 const n=Number(key.slice(-1));
 if(key.startsWith('mode')&&a&&modes[n]&&free(modes[n][1]-modes[a.mode][1]))a.mode=n;
 if(key.startsWith('run')&&runs[n])r.run=n
 }
 }
 sound('grow')
 }
 return {room,setup,get,total,installed,rack,fitted,effect,load,power,coverage,canPlace,plan,refill,info,change,grid,quote,modes,runs}
})();
