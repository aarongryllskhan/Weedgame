'use strict';
// Visits and business reputation keep their original meaning. Individual customer
// scores span branches, with separate identities for the underground clientele.
const CustomerRep=(()=>{
 const score=key=>state.customerRep?.[key]??50;
 const tipAt=n=>Math.max(0,Math.floor((n-50)/10)*2);
 const loyal=key=>state.loyalCustomers[key]===true;
 const tip=(n,isLoyal)=>tipAt(n)+(isLoyal?5:0);
 const bonus=key=>tip(score(key),loyal(key));
 const order=who=>people[who][3]*(loyal('d'+who)?2:1);
 // A loyal customer will take a smaller batch if the full order isn't packed.
 function batch(who,available){
 const size=order(who);
 return available>=size?size:loyal('d'+who)?available:1
 }
 const news=new Set();
 const nameFor=key=>(key[0]==='d'?people:regulars)[Number(key.slice(1))][0];
 function unlock(key){
 if(loyal(key)||score(key)!==100)return false;
 state.loyalCustomers[key]=true;
 state.league.tickets=(state.league.tickets??0)+1;
 state.cards.packs=(state.cards.packs??0)+1;
 news.add(key);
 return true
 }
 function setup(){
 news.clear();
 state.loyalCustomers??={};
 // Also honour players who reached the cap before loyalty was introduced.
 people.forEach((_,i)=>unlock('d'+i));
 regulars.forEach((_,i)=>unlock('s'+i))
 }
 function takeNews(){
 const names=Array.from(news,nameFor);
 news.clear();
 return names
 }
 function change(key,matched,points=matched?10:-5){
 state.customerRep??={};
 const old=score(key),value=Math.max(0,Math.min(100,old+points));
 state.customerRep[key]=value;
 const outcome={matched,value,delta:value-old};
 if(unlock(key))outcome.unlocked=key;
 if(loyal(key))outcome.loyal=true;
 return outcome
 }
 // One roll per visit, after the game has rechecked the item and quantity.
 function suggestion(key,want,id){
 if(!strains[id]||want==null||wantsVariety(key,id))return null;
 const rep=score(key),direct=match(want,[id],key);
 if(direct)return {chance:100,win:Math.min(10,100-rep),loss:0,reason:'Requested',direct};
 const who=Number(key.slice(1)),s=strains[id],fav=strains[want];
 const family=s.family&&s.family===fav?.family;
 const familiar=s.value<=(fav?.value||0)*1.5;
 const taste=(id*7+who*13+who*id*3)%23;
 const chance=Math.max(15,Math.min(95,37+taste+(family?22:0)+(familiar?9:0)+Math.round((rep-50)*.4)));
 const [win,loss]=chance>=70?[3,2]:chance>=50?[5,5]:[8,8];
 return {chance,win:Math.min(100-rep,win),loss:Math.min(rep,loss),direct,
 reason:family?'Same family':familiar?'Within budget':'New taste'}
 }
 function offerRow(id,q,controls){
 const reward=q.win?'Accept +'+q.win+' rep':'Max respect';
 const risk=q.direct?'':(' <span class="miss">Decline −'+q.loss+' rep</span>');
 return '<div class="'+(q.direct?'offerMatch':'offerRow')+'" data-risk="'+(q.chance<50?'high':'normal')+'"><div class="offerHead"><strong>'+seedTitle(id)+'</strong><b>'+q.chance+'% approval</b></div>'+
 '<div class="offerOdds"><i style="width:'+q.chance+'%"></i></div>'+
 '<div class="offerRep">'+q.reason+'<span>'+reward+'</span>'+risk+'</div><div class="offerButtons">'+controls+'</div></div>'
 }
 function approve(q){return q.direct||Math.random()*100<q.chance}
 function resolve(key,q,yes){
 const outcome=change(key,yes,yes?q.win:-q.loss);
 if(!q.direct)outcome.offer=true;
 return outcome
 }
 const result=m=>m?(m.offer?(m.matched?'Accepted':'Declined'):m.matched?'Happy':'Disappointed')+' • '+(m.delta>0?'+':'')+m.delta+' rep':'';
 const wants=(key,id)=>wantsVariety(key,id)?-1:id;
 const door=who=>wants('d'+who,people[who][2]);
 function shop(who){
 const signature=finch+regulars[who][3];
 // Keep requests attainable before a regular unlocks their signature.
 const initial=shopSeeds[who%4];
 return wants('s'+who,state.owned[signature]?signature:state.owned[initial]?initial:0)
 }
 const label=id=>id===-1?'another strain':strains[id].name;
 // Processed items encode their source seed. Glass, papers and cards have none.
 const source=id=>id>=0&&id<5000?id%1000:null;
 function match(want,ids,key){
 return ids.some(id=>{
 const seed=source(id);
 return seed!==null&&(want===-1?!wantsVariety(key,seed):seed===want)
 })
 }
 function doorPrice(who,id,price){
 const key='d'+who;
 return match(door(who),[id],key)?Math.round(price*(1+bonus(key)/100)):price
 }
 // Use the settled delta so the meter starts at the actual pre-sale value, even at 0 or 100.
 function reaction(name,mood,quote,avatar=''){
 const yes=!mood||mood.matched,delta=mood?.delta;
 const verdict=!mood||mood.offer?(yes?'Accepted!':'Declined'):yes?'Happy!':'Disappointed';
 const heart=yes?'<path d="M20 35 5 20C-5 8 10-2 20 9 30-2 45 8 35 20Z"/>':
 '<path d="M17 32 5 20C-4 9 10-2 19 9L14 17 20 20Z M24 10C33-1 44 10 35 20L22 34 26 18 20 15Z"/>';
 const mark='<svg class="heartMark" viewBox="0 0 40 40" aria-hidden="true">'+heart+'</svg>';
 let bar='';
 if(mood){
 const from=mood.value-delta;
 const change=delta>0?'+'+delta:delta<0?'−'+Math.abs(delta):mood.value===100?'MAX':'No change';
 bar='<div class="respectScore"><span role="img" aria-label="Respect '+mood.value+' out of 100">Respect <b class="respectValue">'+mood.value+'</b>/100</span>'+
 '<span class="respectChange">'+change+'</span><small>+'+tip(mood.value,mood.loyal)+'% tip</small></div>'+
 '<div class="respectTrack" aria-hidden="true"><i style="width:'+mood.value+'%"></i><b style="left:'+from+'%"></b></div>'
 }
 return '<div class="reaction '+(yes?'liked':'disliked')+'" role="status">'+
 '<div class="response">'+avatar+'<div><div class="responseTitle">'+name+' '+mark+' <strong>'+verdict+'</strong></div>'+
 '<div class="responseLine">“'+quote+'”</div></div></div>'+bar+(mood?.unlocked?prize(mood.unlocked):'')+'</div>'
 }
 function doorReaction(sale){
 const i=sale.person,m=sale.mood;
 const quote=m.unlocked?'You’ve got yourself a regular!':m.offer?offerReply(i,sale.seed,m.matched):m.matched?people[i][6]:'I’ll try again another day.';
 return reaction(people[i][0],m,quote,portrait(i>=8?i+1:i,!m.matched))
 }
 function offerReply(who,id,yes){
 const strain=strains[id].name;
 return (yes?['You sold me on '+strain+'!','Now that’s my vibe!','Good call. I’ll take it!','Let’s give '+strain+' a spin!']:
 ['Maybe next time.','I’ll pass on '+strain+'.','Nah, I’ll stick to my usual.','That one’s not for me.'])[who%4]
 }
 const badge=()=>'<span class="loyalBadge">'+icon('crown')+'Loyal</span>';
 function prize(key){
 const perk=key[0]==='d'?'Double orders':'One extra shelf item';
 return '<div class="loyalPrize">'+icon('crown')+'<div><strong>Loyal customer!</strong>'+
 '<b>+1 card pack &nbsp; +1 boost ticket</b><small>'+perk+' • +5% tip on matches</small></div></div>'
 }
 function meter(key){
 const n=score(key);
 return '<div class="repMeter">'+(loyal(key)?badge():'')+'<span>Respect <b>'+n+'/100</b></span><i><b style="width:'+n+'%"></b></i><span>+'+bonus(key)+'% tip</span></div>'
 }
 const count=()=>Object.keys(state.loyalCustomers).length;
 function panel(){
 const shopView=tab===1,list=shopView?regulars:people;
 const keys=list.map((_,i)=>(shopView?'s':'d')+i);
 const tabs=['Door','Dispensaries'].map((s,i)=>filterButton(s,'tab-'+i,i===tab)).join('');
 let h=spread('Loyal customers',count()+' / '+(people.length+regulars.length))+
 '<p>Reach 100 respect to earn a card pack and a boost ticket once per customer. Loyalty lasts until prestige, even if respect falls.</p>'+
 '<div class="tabs">'+tabs+'</div><p>'+(shopView?'Loyal shoppers can take one extra shelf item across all branches.':'Loyal customers double their usual pouch orders.')+' They tip up to 15% on matches.</p>';
 keys.sort((a,b)=>Number(loyal(b))-Number(loyal(a))||score(b)-score(a));
 for(const key of keys){
 const who=Number(key.slice(1)),want=shopView?shop(who):door(who);
 const request=(shopView?'Wants ':pouchCount(order(who))+' • ')+label(want);
 h+='<div class="loyalRow"><div><strong>'+nameFor(key)+'</strong><span>'+request+'</span></div>'+meter(key)+'</div>'
 }
 return h+btn('Back to Stats','go-reports',false,'wide')
 }
 function doorResult(who,id){
 const key='d'+who;
 return change(key,match(door(who),[id],key))
 }
 const arrival=seq=>state.district>=7&&seq%3===0?10+seq%2:seq%10;
 function preview(f){
 const g=f.guests.find(v=>v.phase==='enter'||v.phase==='browse');
 const who=g?.who??arrival(f.seq);
 return {who,want:g?.want??shop(who)}
 }
 return {setup,loyal,order,batch,count,panel,takeNews,get hasNews(){return news.size>0},announced:key=>news.delete(key),score,bonus,door,shop,change,suggestion,offerRow,approve,resolve,label,source,match,meter,reaction,offerReply,doorReaction,doorResult,doorPrice,result,preview,arrival}
})();
