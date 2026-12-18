'use strict';
// Consecutive local calendar dates stay one apart even across daylight saving changes.
const Records=(()=>{
 const metrics=[
 ['buds','Buds harvested','#b4f649'],['income','Cash earned','#ffd523'],['customers','Customers','#4fe6db'],
 ['plants','Plants started','#88e858'],['sales','Sales revenue','#ffac51'],['spent','Cash spent','#ff7aa2']
 ];
 let index=0,span=7,focus=null,replayTime=null;
 function today(){
 const t=new Date(replayTime??Date.now());
 return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000
 }
 const dates=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const label=d=>dates.format(d*86400000);
 function setup(){
 replayTime=null;
 // Old 90-second buckets have no timestamps. Keep their totals without inventing dates.
 if(!state.records?.local)state.records={local:true,days:[],totals:state.records?.totals||{}};
 const now=today();
 state.records.days=state.records.days.filter(r=>r.day>now-30&&r.day<=now);
 focus=null
 }
 function track(key,n=1){
 if(!Number.isFinite(n)||n<=0)return;
 const {days,totals}=state.records,d=today();
 let bucket=days.at(-1);
 if(bucket?.day!==d){
 bucket=days.find(r=>r.day===d);
 if(!bucket){bucket={day:d};days.push(bucket);days.sort((a,b)=>a.day-b.day)}
 while(days[0].day<=days.at(-1).day-30)days.shift()
 }
 for(const r of [bucket,totals])r[key]=Math.min(Number.MAX_SAFE_INTEGER,(r[key]||0)+n)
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
 return title('All grow rooms now')+row(growing+' growing • '+dry+' dry',open+' pots available to plant',ready+' ready • '+yieldReady+' buds')
 }
 function panel(){
 const {days,totals}=state.records,now=today(),first=now-span+1;
 const rows=Array.from({length:now-first+1},(_,i)=>days.find(r=>r.day===first+i)||{day:first+i});
 const [key,name,color]=metrics[index],values=rows.map(r=>r[key]||0),max=Math.max(...values,1);
 const format=(key,v)=>['income','sales','spent'].includes(key)?fmt(v):v.toLocaleString('en-US');
 const sum=k=>rows.reduce((s,r)=>s+(r[k]||0),0);
 const chosen=rows.find(r=>r.day===focus)||rows.at(-1);
 let h='<div class="tabs">'+[['week',7],['month',30]].map(([id,n])=>'<button class="tab '+(n===span?'':'off')+'" data-cmd="report-'+id+'">Last '+n+' days</button>').join('')+'</div>';
 h+='<div class="kpis">'+metrics.map(([k,label,c],i)=>'<button style="--tone:'+c+'" class="'+(i===index?'chosen':'')+'" data-cmd="report-'+i+'">'+label+'<b>'+format(k,sum(k))+'</b></button>').join('')+'</div>';
 h+='<div class="chart" style="--tone:'+color+'">'+spread(name,label(chosen.day)+' • '+format(key,chosen[key]||0))+'<div class="bars">';
 rows.forEach(({day:d},i)=>{
 const hint=label(d)+' • '+format(key,values[i]);
 h+='<button aria-label="'+hint+'" title="'+hint+'" data-cmd="report-d'+d+'" class="'+(chosen.day===d?'chosen':'')+'"><i style="height:'+100*values[i]/max+'%"></i></button>'
 });
 h+='</div><div class="axis"><span>'+label(first)+'</span><span>Peak '+format(key,Math.max(...values))+'</span><span>Today • '+label(now)+'</span></div></div>';
 h+='<p>Days change at local midnight. Tap a total to switch graphs and a bar to inspect a date. Cash earned includes sales, rewards and district income.</p>';
 h+=spread(label(chosen.day)+' sales',fmt(chosen.sales||0))+'<div class="splitSales"><span>Legal <b>'+fmt(chosen.legal||0)+'</b></span><span>Underground <b>'+fmt(chosen.street||0)+'</b></span></div>';
 h+=btn('Customer loyalty • '+CustomerRep.count()+' loyal','go-loyalty',false,'wide');
 h+=growing();
 h+=title('Totals since your last reset');
 for(const [k,label] of metrics)h+=row(label,'',format(k,totals[k]||0));
 return h+row('Harvests','All farms',totals.harvests||0)+row('Net cash flow','Cash earned minus cash spent',fmt((totals.income||0)-(totals.spent||0)))+'<p>One customer per completed checkout or fulfilled order, including staff sales. Totals include older saves without calendar dates.</p>'+btn(Floor.active?'Store sales':'Back to Business',Floor.active?'go-flbook':'go-hq',false,'wide')
 }
 return {setup,track,sale,act,panel,today,label,time:()=>replayTime??Date.now(),replay(ms){replayTime=ms}}
})();
