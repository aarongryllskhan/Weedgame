'use strict';
const Workshop=(()=>{
 // Fictional production cards. Each shop has a separate input inventory and work order.
 const recipes=[
 ['Sunset hash',2,1,15,1.6,'Hash press',110,'Press stars'],
 ['Cloud gummies',2,3,23,1.8,'Candy machine',160,'Stamp bears'],
 ['Galaxy brownies',3,2,30,2,'Bakery station',280,'Cut squares'],
 ['Comet chocolate',4,3,45,2.2,'Chocolate line',460,'Stamp bars']
 ];
 const goods=[['Glass bong',48,82],['Swirl pipe',18,32],['Pocket grinder',14,24],['Rolling papers',4,8]];
 // Each regular consistently asks for one accessory. IDs match old merchandise.
 const preferences=[3,3,0,2,1,0,3,1,2,3,0,1],percent=[25,15,12,8];
 const preference=who=>preferences[who]??3;
 function addOn(f,who){
 const i=preference(who),id=5000+1000*i;
 if(!count(f,id))return;
 return {id,goods:take(f,id),percent:percent[i],no:++f.serial}
 }
 function tabs(page){
 return '<div class="tabs inventoryTabs">'+[['Shelves','flstock'],['Accessories','accessories'],['Make products','workshop']].map(([label,id])=>btn(label,'go-'+id,page===id,page===id?'selected':'')).join('')+'</div>'
 }
 function nextRequest(shop){
 const {who:next}=CustomerRep.preview(shop);
 const i=preference(next);
 return regulars[next][0]+' wants '+goods[i][0]+' • '+(count(shop,5000+1000*i)?'+'+percent[i]+'% tip':'Buy in Accessories')
 }
 function accessories(){
 const shop=f();
 let h=spread(shop.id?stores[shop.id-1].name:'Underground',fmt(state.cash));
 if(shop.id){
 h+=tabs('accessories')+'<p>Stock the counter without using shelf space. Regulars add their favourite to a shelf purchase and tip on its value. Move one to Shelves to sell it on its own instead.</p>';
 h+='<div class="notice">'+nextRequest(shop)+'</div>';
 }else h+='<p>Sell accessories individually at the door. Store counters also earn pairing tips.</p>';
 for(const i of [3,2,1,0]){
 const [name,cost,value]=goods[i],n=count(shop,5000+i*1000);
 const fans=regulars.filter((_,j)=>preference(j)===i).map(a=>a[0]).join(', ');
 h+=row(name+' × '+n,fmt(value)+' retail • '+fmt(value-cost)+' profit'+(shop.id?'<br>+'+percent[i]+'% tip • '+fans:''),'<div class="buyGoods">'+btn('Buy '+fmt(cost),'mk-buy'+i,state.cash<cost)+btn('5 • '+fmt(5*cost),'mk-case'+i,state.cash<5*cost)+'</div>')
 }
 return h+(shop.id?'<p>Serve ten multi-item baskets here to unlock Halo Mint. '+shop.bundles+' / 10 paid.</p>':btn('Sell at the door','mk-door',false,'wide'))
 }
 const kind=id=>Math.floor(+id/1000)-1;
 const titleFor=id=>+id===9000?'County Cards • Booster':id<1000?strains[id].name:kind(id)<4?recipes[kind(id)][0]+' • '+strains[id%1000].name:goods[kind(id)-4][0];
 const f=()=>state.floorData[Floor.index];
 const ensure=f=>f.work??={products:{},tools:[],seed:0,job:null,auto:false,hired:false,completed:0};
 const supply=(f,id)=>f.id?state.legal.branches[f.id-1].stock[id]?.n||0:state.stock[id];
 const count=(f,id)=>f.work?.products[id]?.n||0;
 const list=f=>Object.keys(f.work?.products||{}).map(Number);
 const amount=f=>list(f).reduce((n,i)=>n+count(f,i),0);
 function put(f,id,n,price){
 const w=ensure(f),old=w.products[id]??{price:0,n:0};
 w.products[id]={n:old.n+n,price:Math.round((old.price*old.n+price*n)/(old.n+n))}
 }
 function take(f,id){
 const item=f.work?.products[id];if(!item?.n)return;
 if(!--item.n)delete f.work.products[id];return item.price
 }
 // Quote and start use the same quality, branch speciality and unit rounding.
 function quote(f,n){
 const w=ensure(f),id=w.seed,[,units,outputs,,mult]=recipes[n];
 const price=f.id?unitRetail(f.id-1,id,state.legal.branches[f.id-1].stock[id]?.q??1):rate(id)*(state.co.quality[id]??1);
 const raw=f.id?Math.round(price)*units:Math.round(price*units);
 const owned=Math.max(Math.floor(raw/outputs)+1,Math.round(raw*mult/outputs));
 // Hire takes about a third of the extra value, rounded to whole dollars per item.
 const fee=w.tools[n]?0:Math.floor((owned*outputs-raw)/(3*outputs));
 const each=owned-fee,total=each*outputs;
 return {raw,each,total,fee:fee*outputs,gain:total-raw}
 }
 function begin(f,n){
 const w=ensure(f),id=w.seed,card=recipes[n];
 if(!card||w.job||supply(f,id)<card[1])return;
 const [,units,outputs,seconds]=card;
 const q=quote(f,n);
 if(f.id){if(takeRetail(state.legal.branches[f.id-1].stock,id,units)==null)return}
 else state.stock[id]-=units;
 w.job={seed:id,type:n,units,outputs,seconds,money:q.each,due:state.seconds+seconds,stage:0};
 sound('grow')
 }
 function finish(f,bonus=false){
 const w=ensure(f),j=w.job;if(!j||j.due>state.seconds)return;
 put(f,(j.type+1)*1000+j.seed,j.outputs,Math.round(j.money*(bonus?1.2:1)));
 w.completed++;state.co.xp+=12;w.job=null;
 if(!f.id&&!state.queue.length)arrive()
 }
 function tick(){
 for(const s of Object.values(state.floorData)){
 const w=s.work;
 if(w?.auto&&w.hired&&w.job&&state.seconds>=w.job.due)finish(s)
 }
 }
 function panel(){
 const shop=f(),w=ensure(shop),j=w.job;
 let h=spread(shop.id?stores[shop.id-1].name:'Underground',fmt(state.cash));
 const display=shop.id?btn('Stock the display','mk-floor',false,'wide'):btn('Sell at the door','mk-door',false,'wide');
 h+=shop.id?tabs('workshop'):btn('Buy accessories','go-accessories',false,'wide');
 if(!j&&w.completed)h+='<div class="notice">'+w.completed+' batches finished • '+(shop.id?'See back stock under Shelves':'Offer products to door customers')+'</div>';
 if(j){
 const rec=recipes[j.type],remaining=Math.max(0,j.due-state.seconds);
 h+='<div class="machine"><strong>'+rec[0]+'</strong><div class="units">'+Array.from({length:j.outputs},()=>'<i class="t'+j.type+'"></i>').join('')+'</div>'+strains[j.seed].name+' × '+j.units+' → '+j.outputs+' items • '+fmt(j.money)+' each</div>';
 if(remaining>0)h+='<div class="meter"><i style="width:'+Math.floor(100*(1-remaining/j.seconds))+'%"></i></div>'+row(rec[5],w.auto?'Auto packaging on':'Return to shape and wrap',clockLabel(remaining));
 else if(j.stage===0)h+=btn(rec[7],'mk-shape',false,'wide');
 else h+='<p>Stop the slider in the green zone for a 20% premium wrap. A miss still finishes the batch.</p><div id="wrapping"><b></b></div>'+btn('Seal batch','mk-seal',false,'wide');
 }else{
 const ids=shop.id?Object.keys(state.legal.branches[shop.id-1].stock).map(Number):state.stock.flatMap((n,i)=>n?[i]:[]);
 if(!ids.includes(w.seed))w.seed=ids[0]??0;
 h+='<p>Choose your flower. Hire comes out of the finished value. Buy a machine once to keep the full amount. A perfect wrap adds 20%.</p>';
 if(ids.length)h+='<select id="makeSeed" aria-label="Product strain">'+ids.map(i=>'<option value="'+i+'" '+(w.seed===i?'selected':'')+'>'+strains[i].name+' × '+supply(shop,i)+'</option>').join('')+'</select>';
 else h+='<div class="notice">'+(shop.id?'Send a delivery to this branch.':'Pack a harvest to start.')+'</div>';
 recipes.forEach(([name,units,outputs,secs,mult,tool,cost],i)=>{
 const own=w.tools[i],short=units-supply(shop,w.seed);
 h+='<section class="recipe">'+spread(name+' × '+outputs,secs+'s')+'<small>'+tool+' • '+units+' pouches'+(own?' • Owned':'')+'</small>';
 if(ids.length){
 const q=quote(shop,i);
 h+='<div class="costs"><span>Flower<strong>'+fmt(q.raw)+'</strong></span><span>Batch sale<strong>'+fmt(q.total)+'</strong></span><span>Extra value<strong>+'+fmt(q.gain)+'</strong></span></div>';
 h+='<small>'+fmt(q.each)+' per item'+(!own?' • '+fmt(q.fee)+' hire deducted':' • No hire cost')+'</small>'
 }
 h+='<div class="tabs">'+btn(short>0?'Need '+short+' more':own?'Start batch':'Hire & start','mk-start'+i,short>0)+(own?'':btn('Own • '+fmt(cost),'mk-tool'+i,state.cash<cost))+'</div></section>'
 })
 }
 return h+row('Wrapper • Bea','Shapes and seals finished batches at base price.',btn(w.hired?w.auto?'On':'Off':'Hire $390','mk-auto',!w.hired&&state.cash<390))+display
 }
 function act(key){
 const shop=f(),w=ensure(shop),n=Number(key.slice(-1));
 if(key==='floor'){if(Floor.active)openPanel('flstock');else openPanel('sell');return}
 if(key==='door'){if(Floor.active)Floor.hide();openPanel('sell');return}
 if(key.startsWith('tool')&&recipes[n]&&!w.tools[n]&&purchase(recipes[n][6]))w.tools[n]=true;
 const qty=key.startsWith('case')?5:1;
 if((key.startsWith('buy')||qty===5)&&goods[n]&&purchase(qty*goods[n][1])){
 put(shop,5000+1000*n,qty,goods[n][2]);if(!shop.id&&!state.queue.length)arrive()
 }
 if(key.startsWith('start'))begin(shop,n);
 if(key==='auto'){if(!w.hired&&purchase(390))w.hired=true;if(w.hired)w.auto=!w.auto}
 if(key==='shape'&&w.job&&w.job.due<=state.seconds)w.job.stage=1;
 if(key==='seal'&&w.job?.stage===1&&w.job.due<=state.seconds){
 const r=$('wrapping'),bounds=r.getBoundingClientRect(),x=r.firstChild.getBoundingClientRect();
 const perfect=Math.abs((x.left+x.width/2-bounds.left)/bounds.width-.5)<=.16;
 finish(shop,perfect);sound('win');toast(perfect?'Premium wrap • +20%':'Batch ready')
 }
 }
 function sale(index,id){
 const shop=state.floorData[0],person=state.queue[index];if(person===undefined||!count(shop,id))return;
 const amount=take(shop,id);
 Records.sale(amount);add(amount);state.queue.splice(index,1);visitor=0;state.sold++;state.visits[person]++;state.co.rep++;state.co.xp+=8;
 return {amount,n:1,person,item:titleFor(id),mood:CustomerRep.doorResult(person)}
 }
 return {quote,tabs,nextRequest,accessories,addOn,ensure,kind,titleFor,count,amount,list,take,put,panel,act,sale,tick}
})();
