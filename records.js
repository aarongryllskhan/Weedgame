'use strict';
// In-game dates keep live play and offline simulation on the same clock.
const Records=(()=>{
 const metrics=[
 ['buds','Buds harvested','#b4f649'],['income','Cash earned','#ffd523'],['customers','Customers','#4fe6db'],
 ['plants','Plants started','#88e858'],['sales','Sales revenue','#ffac51'],['spent','Cash spent','#ff7aa2']
 ];
 let index=0,span=7,focus=null;
 function setup(){
 state.records??={start:1+Math.floor(state.seconds/90),days:[],totals:{}};
 focus=null
 }
 function track(key,n=1){
 if(!Number.isFinite(n)||n<=0)return;
 const {days,totals}=state.records,d=day();
 if(days.at(-1)?.day!==d){
 days.push({day:d});
 while(days[0].day<=d-30)days.shift()
 }
 for(const r of [days.at(-1),totals])r[key]=Math.min(Number.MAX_SAFE_INTEGER,(r[key]||0)+n)
 }
 function sale(n,legal=false){
 track('customers');track('sales',n);track(legal?'legal':'street',n)
 }
 function act(key){
 if(key==='week'||key==='month')span=key==='week'?7:30;
 else if(key[0]==='d'){focus=+key.slice(1);return}
 else if(metrics[+key])index=+key;
 focus=null
 }
 function growing(){
 let dry=0,ready=0,growing=0,yieldReady=0;
 for(const lot of state.lots)if(lot)for(const p of lot){
 if(p.seed===null)continue;
 if(!p.water)dry++;
 else if(p.progress<1)growing++;
 else{ready++;yieldReady+=harvestSize(p)}
 }
 const open=totalPlots()-growing-dry-ready;
 return title('Live • All farms')+row(growing+' growing • '+dry+' dry',open+' empty equipped plots',ready+' ready • '+yieldReady+' buds')
 }
 function panel(){
 const {days,totals,start}=state.records,now=day(),first=Math.max(start,now-span+1);
 const rows=Array.from({length:now-first+1},(_,i)=>days.find(r=>r.day===first+i)||{day:first+i});
 const [key,name,color]=metrics[index],values=rows.map(r=>r[key]||0),max=Math.max(...values,1);
 const format=(key,v)=>['income','sales','spent'].includes(key)?fmt(v):v.toLocaleString('en-US');
 const sum=k=>rows.reduce((s,r)=>s+(r[k]||0),0);
 const chosen=rows.find(r=>r.day===focus)||rows.at(-1);
 let h='<div class="tabs">'+[['week',7],['month',30]].map(([id,n])=>'<button class="tab '+(n===span?'':'off')+'" data-cmd="report-'+id+'">Last '+n+' days</button>').join('')+'</div>';
 h+='<div class="kpis">'+metrics.map(([k,label,c],i)=>'<button style="--tone:'+c+'" class="'+(i===index?'chosen':'')+'" data-cmd="report-'+i+'">'+label+'<b>'+format(k,sum(k))+'</b></button>').join('')+'</div>';
 h+='<div class="chart" style="--tone:'+color+'">'+spread(name,'Day '+chosen.day+' • '+format(key,chosen[key]||0))+'<div class="bars">';
 rows.forEach(({day:d},i)=>{
 const label='Day '+d+' • '+format(key,values[i]);
 h+='<button aria-label="'+label+'" title="'+label+'" data-cmd="report-d'+d+'" class="'+(chosen.day===d?'chosen':'')+'"><i style="height:'+100*values[i]/max+'%"></i></button>'
 });
 h+='</div><div class="axis"><span>Day '+first+'</span><span>Peak '+format(key,Math.max(...values))+'</span><span>Today • '+now+'</span></div></div>';
 h+='<p>Tap a total to switch graphs and a bar to inspect a day. Cash earned includes sales, rewards and district income.</p>';
 h+=spread('Day '+chosen.day+' sales',fmt(chosen.sales||0))+'<div class="splitSales"><span>Legal <b>'+fmt(chosen.legal||0)+'</b></span><span>Underground <b>'+fmt(chosen.street||0)+'</b></span></div>';
 h+=growing();
 h+=title('Since day '+start+' • This run');
 for(const [k,label] of metrics)h+=row(label,'',format(k,totals[k]||0));
 return h+row('Harvests','All farms',totals.harvests||0)+row('Net cash flow','Income less spending',fmt((totals.income||0)-(totals.spent||0)))+'<p>One customer per completed checkout or fulfilled order, including staff sales. Each game day lasts 90 seconds.</p>'+btn(Floor.active?'Shop journal':'Back to Business',Floor.active?'go-flbook':'go-hq',false,'wide')
 }
 return {setup,track,sale,act,panel}
})();
