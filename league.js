'use strict';
// Real calendar goals are independent of the short in-game price cycle.
const dateIndex=()=>Math.floor(Date.now()/86400000);
const programs=[
 ['Grow lights','+3% growth speed per level'],
 ['Storefront','+4% on every sale per level'],
 ['Genetics','+1 bud per harvest every two levels']
];
function newLeague(){
 return {start:dateIndex(),day:-1,week:-1,stars:0,total:0,seasonStars:0,tickets:2,goldenNugs:0,
 speed:0,double:0,levels:[0,0,0],mastery:[0,0,0],contracts:[],manual:0,favourites:0,applied:0,trophies:[]}
}
function calendar(){
 const l=state.league;
 l.goldenNugs??=0;
 const day=Math.max(0,dateIndex()-l.start,l.day),week=Math.floor(day/7);
 if(day===l.day)return;
 const pool=[
 ['Trim crops','picked',3],['Sell buds','sold',12],['Fill favourite orders','favourites',2],
 ['Water plants','watered',4],['Plant seeds','planted',4],['Use fertiliser','applied',2],
 ['Finish hands-on tasks','manual',3]
 ];
 const count=id=>state[id]??l[id];
 const make=([label,id,base],scale,prize)=>({label,id,start:count(id),n:base*scale,prize,claimed:false});
 const daily=[0,1,2].map((k)=>make(pool[(day*3+k)%pool.length],1+Math.min(2,Math.floor(week/4)),2));
 if(l.week!==week){
 const task=pool[[1,0,2,4,3,5,6][week%7]];
 l.weekly=make(task,6+Math.min(12,week),10);
 if(Math.floor(week/13)>Math.floor(l.week/13)){
 if(l.week>=0)l.trophies.push(l.seasonStars);
 l.seasonStars=0
 }
 l.week=week
 }
 l.contracts=daily;l.day=day
}
function progressOf(job){return Math.min(job.n,(state[job.id]??state.league[job.id])-job.start)}
function allJobs(){return [...state.league.contracts,state.league.weekly]}
const nugBalance=()=>state.league.goldenNugs+' Golden Nug'+(state.league.goldenNugs===1?'':'s');
const canSpendNug=()=>Number.isSafeInteger(state.league.goldenNugs)&&state.league.goldenNugs>0;
function claimJob(i){
 const job=allJobs()[i],l=state.league;
 if(!job||job.claimed||progressOf(job)<job.n)return;
 job.claimed=true;l.stars+=job.prize;l.total+=job.prize;l.seasonStars+=job.prize;
 if(i===3||l.contracts.every(j=>j.claimed)){l.goldenNugs++;toast('+1 Golden Nug')}
 l.tickets+=i===3?3:1;burst(24,true);sound('win')
}
function labUpgrade(i){
 const l=state.league,cost=(1+l.levels[i])*2;
 if(l.levels[i]>=12||l.stars<cost)return;
 l.stars-=cost;l.levels[i]++;sound('money')
}
const boosted=k=>state.league[k]>state.seconds;
const remaining=k=>Math.max(0,state.league[k]-state.seconds);
function startBoost(k){
 state.league[k]=state.seconds+(k==='speed'?600:300);
 sound('win');save();update();if(modal)drawPanel()
}
function useTicket(k){
 if(boosted(k)||!state.league.tickets||adBusy)return;
 state.league.tickets--;startBoost(k)
}
function boostOptions(){
 let html=spread('Power-ups',state.league.tickets+' tickets');
 html+=row('Plant All • 1 Golden Nug',nugBalance()+' • Fill this room once with one variety.',btn('Grow','work'));
 html+='<p>Earn tickets from contracts or every six hands-on tasks. Use one ticket or finish an optional video. The timer runs while you’re away.</p>';
 for(const [k,name,description] of [['speed','Time warp','2× growth for 10 minutes'],['double','Bumper crop','2× yield on harvests for 5 minutes']]){
 const on=boosted(k);
 html+=row(name,description,on?'<b class="green">'+clockLabel(remaining(k))+'</b>':btn('1 ticket','use-'+k,!state.league.tickets||adBusy)+btn('Video','ad-'+k,!hasAd()||adBusy))
 }
 if(!hasAd())html+='<p>Videos coming later. You can earn tickets now.</p>';
 return html
}
function leaguePanel(){
 const l=state.league;
 const week=l.week%13+1,season=Math.floor(l.week/13)+1;
 let html=spread('Season '+season+' • Week '+week+' / 13','★ '+l.stars);
 html+='<div class="tabs">'+['Contracts','Lab','Boosts'].map((v,i)=>'<button class="tab '+(i===tab?'':'off')+'" data-cmd="tab-'+i+'">'+v+'</button>').join('')+'</div>';
 if(tab===2)return html+boostOptions();
 const won=state.co.seasonClaimed===season-1;
 if(tab===0)html+=row(editions[(season-1)%4]+' • Limited edition','30 season stars unlock the strain and three tickets',btn(won?'Collected':'Claim','edition',won||l.seasonStars<30));
 if(tab===1){
 html+='<p>Spend stars on permanent upgrades. You keep them across all seasons.</p>';
 programs.forEach(([title,sub],i)=>{
 const k=l.levels[i],cost=2*(1+k);
 html+=row(title+' • '+k+'/12',sub,btn(k===12?'Max':'★ '+cost,'lab-'+i,k===12||l.stars<cost))
 });
 html+='<h3>Strain mastery</h3><p>Every new rank adds 5% to that strain’s price.</p>';
 strains.forEach((s,i)=>{
 if(!state.owned[i])return;
 const rank=mastery(i);
 html+=row(s.name+' • Rank '+rank,l.mastery[i]+' harvests',rank===10?'Max':'Next at '+milestones[rank])
 });
 return html
 }
 html+=row('Premium • '+nugBalance(),'Claim all three daily jobs for 1 Golden Nug. Claim the weekly contract for another.',btn('Boosts','tab-2'));
 html+='<p>Daily jobs refresh at midnight UTC. Claim stars for the lab and a boost ticket for each job. Weekly jobs pay three tickets.</p>';
 allJobs().forEach((j,i)=>{
 if(i===3)html+='<h3>Weekly contract • '+(7-l.day%7)+' days left</h3>';
 const n=progressOf(j);html+=row(j.label,n+' / '+j.n,btn(j.claimed?'Claimed':n===j.n?'Claim ★ '+j.prize:'★ '+j.prize,'job-'+i,j.claimed||n<j.n))
 });
 const title=l.seasonStars>=500?'Diamond':l.seasonStars>=300?'Gold':l.seasonStars>=120?'Silver':'Bronze';
 html+='<div class="notice">'+title+' • '+l.seasonStars+' season stars <span>'+l.total+' all-time</span></div><p>Earn 120 for Silver, 300 for Gold or 500 for Diamond. Every 13 weeks your season score is archived. Your business and rewards carry over.</p>';
 l.trophies.forEach((score,i)=>html+=row('Season '+(i+1),'Final score','★ '+score));
 return html
}
const milestones=[5,20,75,200,500,1500,5000,15000,40000,100000];
function mastery(i){return milestones.filter(n=>state.league.mastery[i]>=n).length}
function feed(all){
 const batch=all?slots():[slots()[selected]];
 let n=0;
 for(const p of batch)if(p.seed!==null&&!p.fed&&p.progress<1&&state.cash>=8){
 Records.track("spent",8);state.cash-=8;p.fed=true;n++;state.league.applied++
 }
 if(n){sound('grow');if(modal)drawPanel()}
}
function feedOptions(){
 const count=slots().filter(p=>p.seed!==null&&!p.fed&&p.progress<1).length;
 const p=slots()[selected],available=p.seed!==null&&!p.fed&&p.progress<1;
 return row('Fertiliser','+2 buds on this crop',btn(p.fed?'Applied':'$8','feed-one',!available||state.cash<8))+
 row('Feed room',count+' eligible • one dose per crop',btn(fmt(8*count),'feed-all',count===0||state.cash<8*count))
}
