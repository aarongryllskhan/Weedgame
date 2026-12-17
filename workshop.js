'use strict';
const Workshop=(()=>{
 // Fictional production cards. Each shop has a separate input inventory and work order.
 const recipes=[
 ['Sunset hash',2,1,15,1.6,'Hash press',110,'Press into stars','hash block'],
 ['Cloud gummies',2,3,23,1.8,'Candy machine',160,'Shape into bears','gummies'],
 ['Galaxy brownies',3,2,30,2,'Bakery station',280,'Cut into squares','brownies'],
 ['Comet chocolate',4,3,45,2.2,'Chocolate line',460,'Shape into bars','chocolate bars']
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
 return regulars[next][0]+' wants '+goods[i][0]+' • '+(count(shop,5000+1000*i)?'+'+percent[i]+'% tip':'Restock accessories')
 }
 function accessories(){
 const shop=f();
 let h=spread(shop.id?stores[shop.id-1].name:'Underground',fmt(state.cash));
 if(shop.id){
 h+=tabs('accessories')+'<p>Buy accessories for the counter. Regulars add a favourite to their basket and tip on the shelf items. Use Shelves to sell accessories on their own.</p>';
 h+='<div class="notice">'+nextRequest(shop)+'</div>';
 }else h+='<p>Buy accessories to resell at the door. Use Inventory → Accessories inside a shop to stock its counter.</p>';
 for(const i of [3,2,1,0]){
 const [name,cost,value]=goods[i],n=count(shop,5000+i*1000);
 const fans=regulars.filter((_,j)=>preference(j)===i).map(a=>a[0]).join(', ');
 h+=row(name+' • '+n+' in stock','Sell for '+fmt(value)+' each • '+fmt(value-cost)+' profit'+(shop.id?'<br>+'+percent[i]+'% tip • '+fans:''),'<div class="buyGoods">'+btn('Buy 1 for '+fmt(cost),'mk-buy'+i,state.cash<cost)+btn('Buy 5 for '+fmt(5*cost),'mk-case'+i,state.cash<5*cost)+'</div>')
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
 const pouches=n=>n===1?'1 pouch':n+' pouches';
 function recipeCard(shop,i,available){
 const [name,units,outputs,secs,,tool,cost,,product]=recipes[i],w=ensure(shop);
 const own=w.tools[i],short=units-available,result=outputs+' '+product;
 const q=available?quote(shop,i):null;
 let h='<section class="recipe">'+spread(name,secs+' sec');
 if(q){
 const line=(label,value)=>'<div class="saleLine"><span>'+label+'</span><b>'+value+'</b></div>';
 h+=line('Use '+units+' '+strains[w.seed].name+' pouches','Worth '+fmt(q.raw));
 h+=line(result+(outputs>1?' at '+fmt(q.each)+' each':''),'Sell for '+fmt(q.total));
 h+='<div class="batchGain">Earn '+fmt(q.gain)+' more'+(q.fee?' after '+fmt(q.fee)+' rent':'')+'</div>'
 }else h+='<div class="saleLine">'+pouches(units)+' make '+result+'</div>';
 if(own)h+='<div class="toolReady">You have a '+tool.toLowerCase()+'. No rent to pay.</div>';
 const start=short>0?'Need '+short+' more '+(short===1?'pouch':'pouches'):(own?'Make ':'Rent & make ')+result;
 h+=btn(start,'mk-start'+i,short>0,'startBatch');
 if(!own){
 const saving=q?.fee?'Save '+fmt(q.fee)+' per batch':'No more rent here';
 h+=btn('<span>Buy '+tool.toLowerCase()+' for '+fmt(cost)+'</span><small>'+saving+'</small>','mk-tool'+i,state.cash<cost,'buyTool')
 }
 return h+'</section>'
 }
 function panel(){
 const shop=f(),w=ensure(shop),j=w.job;
 let h=spread(shop.id?stores[shop.id-1].name:'Underground',fmt(state.cash));
 const display=shop.id?btn('Stock shelves','mk-floor',false,'wide'):btn('Sell at the door','mk-door',false,'wide');
 if(shop.id)h+=tabs('workshop');
 if(!j&&list(shop).some(id=>id>=1000&&id<5000))h+='<div class="notice">'+(shop.id?'Your products are ready. Put them on shelves to sell them.':'Your products are ready to sell at the door.')+'</div>';
 if(j){
 const rec=recipes[j.type],remaining=Math.max(0,j.due-state.seconds);
 h+='<div class="machine"><strong>'+rec[0]+'</strong><div class="units">'+Array.from({length:j.outputs},()=>'<i class="t'+j.type+'"></i>').join('')+'</div>'+j.outputs+' '+rec[8]+' made from '+pouches(j.units)+' of '+strains[j.seed].name+'<br>Sale value before wrapping bonus: '+fmt(j.money*j.outputs)+'</div>';
 if(remaining>0)h+='<div class="meter"><i style="width:'+Math.floor(100*(1-remaining/j.seconds))+'%"></i></div>'+row(rec[5],w.auto?'Bea will wrap this batch when it’s ready.':'Come back when the timer ends to shape and wrap your batch.',clockLabel(remaining));
 else if(j.stage===0)h+=btn(rec[7],'mk-shape',false,'wide');
 else h+='<p>Tap Wrap when the white line is in the green zone to sell for 20% more. If you miss, you still get the usual price.</p><div id="wrapping"><b></b></div>'+btn('Wrap','mk-seal',false,'wide');
 }else{
 const ids=shop.id?Object.keys(state.legal.branches[shop.id-1].stock).map(Number):state.stock.flatMap((n,i)=>n?[i]:[]);
 if(!ids.includes(w.seed))w.seed=ids[0]??0;
 if(ids.length)h+='<label for="makeSeed">Choose a strain</label><select id="makeSeed">'+ids.map(i=>'<option value="'+i+'" '+(w.seed===i?'selected':'')+'>'+strains[i].name+' • '+pouches(supply(shop,i))+' in stock</option>').join('')+'</select>';
 else h+='<div class="notice">'+(shop.id?'Send pouches to this shop before making products.':'Pack your harvest into pouches before making products.')+'</div>';
 if(recipes.some((_,i)=>!w.tools[i]))h+='<p>Rent a machine for one batch with no upfront cost. Buy it once to stop paying rent here.</p>';
 recipes.forEach((_,i)=>{h+=recipeCard(shop,i,supply(shop,w.seed)||0)})
 }
 return h+row('Automatic wrapping','Bea finishes each batch for you. Wrap it yourself for a chance to earn 20% more.',btn(w.hired?w.auto?'Turn off':'Turn on':'Hire Bea $390','mk-auto',!w.hired&&state.cash<390))+display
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
 const amount=CustomerRep.doorPrice(person,id,take(shop,id));
 Records.sale(amount);add(amount);state.queue.splice(index,1);visitor=0;state.sold++;state.visits[person]++;state.co.rep++;state.co.xp+=8;
 return {amount,n:1,person,item:titleFor(id),mood:CustomerRep.doorResult(person,id)}
 }
 return {quote,tabs,nextRequest,accessories,addOn,ensure,kind,titleFor,count,amount,list,take,put,panel,act,sale,tick}
})();
