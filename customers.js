'use strict';
// Visits and business reputation keep their original meaning. Individual customer
// scores span branches, with separate identities for the underground clientele.
const CustomerRep=(()=>{
 const score=key=>state.customerRep?.[key]??50;
 const bonus=key=>Math.max(0,Math.floor((score(key)-50)/10)*2);
 function change(key,matched){
 state.customerRep??={};
 const old=score(key),value=Math.max(0,Math.min(100,old+(matched?10:-5)));
 state.customerRep[key]=value;
 return {matched,value,delta:value-old}
 }
 const result=m=>m?(m.matched?'Happy':'Disappointed')+' • '+(m.delta>0?'+':'')+m.delta+' rep':'';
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
 function meter(key){
 const n=score(key);
 return '<div class="repMeter"><span>Reputation <b>'+n+'/100</b></span><i><b style="width:'+n+'%"></b></i><span>+'+bonus(key)+'% tip</span></div>'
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
 return {score,bonus,door,shop,change,label,source,match,meter,doorResult,doorPrice,result,preview,arrival}
})();
