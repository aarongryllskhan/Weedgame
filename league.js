'use strict';
// Real calendar goals are independent of the short in-game price cycle.
const dateIndex=()=>Math.floor(Date.now()/86400000);
const programs=[
 ['Grow lights','+3% growth speed per level'],
 ['Storefront','+4% on every sale per level'],
 ['Genetics','+1 bud per harvest every two levels']
];
function resetClock(){
 const minutes=Math.ceil((86400000-Date.now()%86400000)/60000);
 return Math.floor(minutes/60)+'h '+minutes%60+'m'
}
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
 l.fullDays=0;l.nugClaimed=false;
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
 if(i<3&&l.contracts.every(j=>j.claimed))l.fullDays=(l.fullDays||0)+1;
 if(l.weekly.claimed&&l.fullDays>=5&&!l.nugClaimed){l.nugClaimed=true;l.goldenNugs++;toast('+1 Golden Nug')}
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
function tasksToTicket(){
 const n=state.league.manual;
 for(const target of [6,18,42,90])if(n<target)return target-n;
 return 60-(n-90)%60
}
function boostOptions(){
 let html=spread('Power-ups',state.league.tickets+' tickets');
 html+=row('Plant All • 1 Golden Nug',nugBalance()+' • Fill this room once with one variety.',btn('Grow','work'));
 const left=tasksToTicket();
 html+='<p>Next ticket in '+left+' hands-on '+(left===1?'task':'tasks')+'. Water, trim or finish packing by hand. Every player level earns 1 ticket. Contracts also pay tickets. Boost timers run while you’re away.</p>';
 for(const [k,name,description] of [['speed','Time warp','2× growth for 10 minutes'],['double','Bumper crop','2× yield on harvests for 5 minutes']]){
 const on=boosted(k);
 html+=row(name,description,on?'<b class="green">'+clockLabel(remaining(k))+'</b>':btn('Use 1 ticket','use-'+k,!state.league.tickets||adBusy)+(hasAd()?btn('Watch video','ad-'+k,adBusy):''))
 }

 return html
}
function leaguePanel(){
 const l=state.league;
 const week=l.week%13+1,season=Math.floor(l.week/13)+1;
 let html=spread('Season '+season+' • Week '+week+' / 13','★ '+l.stars);
 html+='<div class="tabs">'+['Contracts','Lab','Boosts'].map((v,i)=>'<button class="tab '+(i===tab?'':'off')+'" data-cmd="tab-'+i+'">'+v+'</button>').join('')+'</div>';
 if(tab===2)return html+boostOptions();
 const won=state.co.seasonClaimed===season-1;
 if(tab===0)html+=row(editions[(season-1)%4]+' • Limited edition',Math.min(30,l.seasonStars)+' / 30 stars earned this season. Unlock this strain and 3 tickets.',btn(won?'Collected':'Claim','edition',won||l.seasonStars<30));
 if(tab===1){
 html+='<p>Spend stars on permanent upgrades. You keep them across all seasons.</p>';
 programs.forEach(([title,sub],i)=>{
 const k=l.levels[i],cost=2*(1+k);
 html+=row(title+' • '+k+'/12',sub,btn(k===12?'Max':'Upgrade '+cost+' ★','lab-'+i,k===12||l.stars<cost))
 });
 html+=row('Strain badges',badgeCount()+' earned • One per trim up to level 5',btn('View','go-book'));
 return html
 }
 html+=row(nugBalance(),'Use a Nug to plant several pots at once. Earn one by claiming all daily jobs on 5 days and the weekly contract. '+(l.nugClaimed?'Earned this week!':(l.fullDays||0)+' / 5 days • Weekly '+(l.weekly.claimed?'claimed':'pending')),btn('Boosts','tab-2'));
 html+='<p>Daily jobs reset in '+resetClock()+' at midnight UTC. Claim stars for Lab and Research upgrades. Each daily job also pays 1 boost ticket, the weekly job pays 3.</p>';
 allJobs().forEach((j,i)=>{
 if(i===3)html+='<h3>Weekly contract • '+(7-l.day%7)+' days left</h3>';
 const n=progressOf(j),label=({manual:'Water, trim or pack by hand',favourites:'Sell favourite strains at the door',sold:'Sell items'})[j.id]||j.label;html+=row(label,n+' / '+j.n+' complete • '+j.prize+' stars',btn(j.claimed?'Claimed':n===j.n?'Claim reward':'In progress','job-'+i,j.claimed||n<j.n))
 });
 const title=l.seasonStars>=500?'Diamond':l.seasonStars>=300?'Gold':l.seasonStars>=120?'Silver':'Bronze';
 html+='<div class="notice">'+title+' • '+l.seasonStars+' season stars <span>'+l.total+' all-time</span></div><p>Earn 120 for Silver, 300 for Gold or 500 for Diamond. Every 13 weeks your season score is archived. Your business and rewards carry over.</p>';
 l.trophies.forEach((score,i)=>html+=row('Season '+(i+1),'Final score','★ '+score));
 return html
}
const medals=['First cut','Bronze','Silver','Gold','Diamond'];
const mastery=i=>Math.min(5,state.league.mastery[i]||0);
const badgeCount=()=>state.league.mastery.reduce((n,v)=>n+Math.min(5,v||0),0);
const priceRanks=i=>Math.max(mastery(i),state.league.legacyPrice?.[i]||0);
function trimRank(i){
 const l=state.league;
 l.mastery[i]=(l.mastery[i]||0)+1;
 if(l.mastery[i]>5||document.hidden||simulatingAway)return;
 const n=mastery(i);
 toast(strains[i].name+' • Lv '+n+' • '+medals[n-1]+(hybridIds.includes(i)?' • +1 mixing point':''));
 if(n===5)burst(18,true)
}
function strainBadges(i,compact=false){
 const rank=mastery(i);
 const badges=medals.map((name,k)=>{
 const c=['#97ed76','#f39750','#b9d6ff','#ffda39','#65fcfc'][k];
 return '<svg viewBox="0 0 48 55" class="'+(rank>k?'earned':'unearned')+'" role="img" aria-label="'+name+(rank>k?' earned':' locked')+'">'+
 '<title>'+name+' • '+(k+1)+' trims</title><g stroke="#120e20" stroke-width="2.5" stroke-linejoin="round">'+
 '<path fill="#bb476d" d="M13 26 6 52l10-5 5 5 4-22 4 22 5-5 9 5-8-26z"/>'+
 '<path fill="'+c+'" d="m24 1 7 5 9 1 1 8 5 7-5 7-1 8-9 1-7 6-7-6-9-1-1-8-5-7 5-7 1-8 9-1z"/>'+
 '<circle cx="24" cy="22" r="14" fill="#36243f"/><path stroke="#fff" stroke-width="2" fill="none" d="M10 15l1-5 6-1"/></g>'+
 '<text x="24" y="30" text-anchor="middle" fill="'+c+'" style="font:22px Bangers">'+(k+1)+'</text></svg>'
 }).join('');
 return '<div class="medals'+(compact?' compact':'')+'">'+badges+'</div>'
}
const canFeed=p=>p&&p.seed!==null&&!p.fed&&p.progress<1;
const dosePrice=8;
const feedCost=n=>Math.max(0,n-state.supply.fertiliser)*dosePrice;
// Prepaid fertiliser is consumed first. Only explicit purchase buttons can spend cash.
function applyDose(p){
 if(!canFeed(p)||state.supply.fertiliser<=0)return false;
 state.supply.fertiliser--;p.fed=true;state.league.applied++;
 return true
}
function feed(all){
 const batch=(all?slots():[slots()[selected]]).filter(canFeed);
 if(!batch.length)return;
 const cost=feedCost(batch.length);
 if(cost){
 if(!purchase(cost))return;
 state.supply.fertiliser+=cost/dosePrice
 }
 batch.forEach(applyDose);sound('grow')
}
function feedPlant(p){
 if(!canFeed(p)&&!p?.fed)return '';
 return row('Fertilise '+strains[p.seed].name,p.fed?'Already fed. This plant gets 2 extra buds and 10 more quality.':'One dose adds 2 buds and 10 quality to this plant.',btn(p.fed?'Applied':feedCost(1)?'Buy & use $8':'Use 1 dose','feed-one',!canFeed(p)||state.cash<feedCost(1)))
}
function feedOptions(){
 const count=slots().filter(canFeed).length,cost=feedCost(count);
 return feedPlant(slots()[selected])+row('Fertilise this room',count?count+' growing • '+state.supply.fertiliser+' doses left. '+(cost?'Buy missing doses and use them now.':'Uses one dose per plant.'):'No plants need fertiliser. Buy doses in Shop → Seeds and drag Feed across growing plants.',count?btn(cost?'Feed all '+fmt(cost):'Feed all','feed-all',state.cash<cost):btn('Buy fertiliser','tab-0'))
}
