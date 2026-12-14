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
 function begin(f,n){
 const w=ensure(f),id=w.seed,card=recipes[n];
 if(!card||w.job||!w.tools[n]||supply(f,id)<card[1])return;
 const [,units,outputs,seconds,mult]=card;
 const base=f.id?unitRetail(f.id-1,id,takeRetail(state.legal.branches[f.id-1].stock,id,units)):rate(id)*(state.co.quality[id]??1);
 if(!f.id)state.stock[id]-=units;
 w.job={seed:id,type:n,units,outputs,seconds,money:Math.round(base*mult*units/outputs),due:state.seconds+seconds,stage:0};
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
 h+='<div class="tabs">'+['Make','Wholesale','Inventory'].map((v,i)=>'<button class="tab '+(tab===i?'':'off')+'" data-cmd="tab-'+i+'">'+v+'</button>').join('')+'</div>';
 if(tab===2){
 h+='<p>Finished stock • '+amount(shop)+' items. '+(shop.id?'Stock this shop’s display.':'Sell to door customers.')+'</p>';
 for(const id of list(shop))h+=row(titleFor(id),count(shop,id)+' ready',fmt(w.products[id].price)+' each');
 return h+display
 }
 if(tab===1){
 h+='<p>Buy accessories for this shop. Prices are fixed. Customers pick one item per visit.</p>';
 goods.forEach(([name,price,value],i)=>{h+=row(name,fmt(value)+' retail • '+count(shop,5000+i*1000)+' ready',btn('Buy '+fmt(price),'mk-buy'+i,state.cash<price))});
 return h+display
 }
 if(j){
 const rec=recipes[j.type],remaining=Math.max(0,j.due-state.seconds);
 h+='<div class="machine"><strong>'+rec[0]+'</strong><div class="units">'+Array.from({length:j.outputs},()=>'<i class="t'+j.type+'"></i>').join('')+'</div>'+strains[j.seed].name+' × '+j.units+' → '+j.outputs+' items • '+fmt(j.money)+' each</div>';
 if(remaining>0)h+='<div class="meter"><i style="width:'+Math.floor(100*(1-remaining/j.seconds))+'%"></i></div>'+row(rec[5],w.auto?'Auto packaging on':'Return to shape and wrap',clockLabel(remaining));
 else if(j.stage===0)h+=btn(rec[7],'mk-shape',false,'wide');
 else h+='<p>Stop the slider in the green zone for a 20% premium wrap. A miss still finishes the batch.</p><div id="wrapping"><b></b></div>'+btn('Seal batch','mk-seal',false,'wide');
 }else{
 const ids=shop.id?Object.keys(state.legal.branches[shop.id-1].stock).map(Number):state.stock.flatMap((n,i)=>n?[i]:[]);
 if(!ids.includes(w.seed))w.seed=ids[0]??0;
 h+='<p>Choose a strain from '+(shop.id?'this store’s deliveries':'packed stock')+'. Start a batch, shape it and time the wrapper for a bonus.</p>';
 if(ids.length)h+='<select id="makeSeed" aria-label="Workshop strain">'+ids.map(i=>'<option value="'+i+'" '+(w.seed===i?'selected':'')+'>'+strains[i].name+' × '+supply(shop,i)+'</option>').join('')+'</select>';
 else h+='<div class="notice">'+(shop.id?'Send a delivery to this branch.':'Pack a harvest to start.')+'</div>';
 recipes.forEach(([name,units,outputs,secs,mult,tool,cost],i)=>{
 h+=row(name+' × '+outputs,units+' pouches • '+secs+'s • '+mult+'× batch value'+(w.tools[i]?'':'<br>'+tool),w.tools[i]?btn('Start','mk-start'+i,supply(shop,w.seed)<units):btn('Buy '+fmt(cost),'mk-tool'+i,state.cash<cost))
 })
 }
 return h+row('Wrapper • Bea','Shapes and seals finished batches at base price.',btn(w.hired?w.auto?'On':'Off':'Hire $390','mk-auto',!w.hired&&state.cash<390))+display
 }
 function act(key){
 const shop=f(),w=ensure(shop),n=Number(key.slice(-1));
 if(key==='floor'){if(Floor.active)openPanel('flstock');else openPanel('sell');return}
 if(key==='door'){if(Floor.active)Floor.hide();openPanel('sell');return}
 if(key.startsWith('tool')&&recipes[n]&&!w.tools[n]&&purchase(recipes[n][6]))w.tools[n]=true;
 if(key.startsWith('buy')&&goods[n]&&purchase(goods[n][1])){
 put(shop,5000+1000*n,1,goods[n][2]);if(!shop.id&&!state.queue.length)arrive()
 }
 if(key.startsWith('start'))begin(shop,n);
 if(key==='auto'){if(!w.hired&&purchase(390))w.hired=true;if(w.hired)w.auto=!w.auto}
 if(key==='shape'&&w.job&&w.job.due<=state.seconds)w.job.stage=1;
 if(key==='seal'&&w.job?.stage===1&&w.job.due<=state.seconds){
 const r=$('wrapping'),bounds=r.getBoundingClientRect(),x=r.firstChild.getBoundingClientRect();
 const perfect=Math.abs((x.left+x.width/2-bounds.left)/bounds.width-.5)<=.16;
 finish(shop,perfect);sound('win');toast(perfect?'Premium wrap • +20%':'Batch ready');tab=2
 }
 }
 function sale(index,id){
 const shop=state.floorData[0],person=state.queue[index];if(person===undefined||!count(shop,id))return;
 const amount=take(shop,id);
 Records.sale(amount);add(amount);state.queue.splice(index,1);visitor=0;state.sold++;state.visits[person]++;state.co.rep++;state.co.xp+=8;
 return {amount,n:1,person,item:titleFor(id)}
 }
 return {ensure,kind,titleFor,count,amount,list,take,put,panel,act,sale,tick}
})();
