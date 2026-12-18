'use strict';
// Short cues are synthesised offline. Only player actions and the active room play them.
const Feedback=(()=>{
 let audio,out,noise;
 function init(){
 audio=new AudioContext();
 out=audio.createGain();out.gain.value=.44;out.connect(audio.destination);
 noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.14),audio.sampleRate);
 const data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 function envelope(source,t,len,volume){
 const gain=audio.createGain();
 gain.gain.setValueAtTime(.0001,t);
 gain.gain.linearRampToValueAtTime(volume,t+.006);
 gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 source.connect(gain);gain.connect(out)
 }
 function note(t,f,end,len,volume,wave='sine'){
 const o=audio.createOscillator();
 o.type=wave;o.frequency.setValueAtTime(f,t);
 o.frequency.exponentialRampToValueAtTime(end,t+len*.65);
 envelope(o,t,len,volume);o.start(t);o.stop(t+len+.01)
 }
 function brush(t,f,len){
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter();
 filter.type='bandpass';filter.frequency.value=f;src.buffer=noise;
 src.connect(filter);envelope(filter,t,len,.21);src.start(t);src.stop(t+len)
 }
 function sound(type,count=1){
 if(!state.sound||simulatingAway||document.hidden||!window.AudioContext)return;
 try{
 if(!audio)init();
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 const t=audio.currentTime;
 switch(type){
 case 'click':note(t,580,270,.066,.14);note(t,172,104,.083,.12);break;
 case 'cut':brush(t,3800,.048);brush(t+.037,2200,.049);note(t,1320,880,.072,.09);break;
 case 'snip':{
 brush(t,3800,.048);brush(t+.037,2200,.049);
 const pitch=[523,659,784,1047,1175,1319,1568,1760,1976,2093][Math.min(9,count-1)];
 note(t+.025,pitch*.94,pitch,.21,.14);note(t+.025,pitch*2,pitch*2,.12,.04);break
 }
 case 'acceptOffer':
 note(t,392,523,.17,.19,'triangle');note(t+.09,659,784,.19,.15);
 note(t+.19,988,1047,.3,.13);break;
 case 'rejectOffer':
 note(t,370,261,.22,.2,'triangle');note(t+.135,247,155,.38,.21,'triangle');break;
 case 'respectUp':
 note(t,523,659,.17,.14);note(t+.105,784,1047,.26,.115);break;
 case 'respectDown':
 note(t,205,98,.19,.16,'triangle');break;
 case 'notes':brush(t,1120,.08);brush(t+.069,2050,.095);note(t,275,440,.14,.12,'triangle');break;
 case 'coin':{
 const f=[659,784,880,988,1175,1319][count];
 note(t,f,f*1.02,.115,.13);note(t,f*2.01,f*2,.064,.055);break
 }
 case 'deposit':
 brush(t,1300,.045);note(t,220,110,.18,.21,'triangle');
 for(const [delay,f] of [[0,1175],[.088,1568]]){
 note(t+delay,f,f,.52,.18);note(t+delay,f*2.4,f*2.4,.24,.042)
 }
 break;
 case 'collect':note(t,880,1320,.12,.16);note(t+.064,1760,1760,.28,.12);break;
 case 'loyal':
 [523,659,784,1047].forEach((hz,i)=>{
 note(t+i*.072,hz,hz,.49,.16);note(t+i*.072,hz*2,hz*2,.21,.045,'triangle')
 });
 break;
 case 'levelUp':
 [523,659,784,1047,1319,1568].forEach((f,i)=>{
 const at=t+i*.073;
 note(at,f*.986,f,.48,.17);note(at,f/2,f/2,.45,.09,'triangle')
 });
 note(t+.41,2093,2093,.83,.08);break;
 case 'seal':brush(t,1140,.11);note(t,186,84,.19,.22);note(t+.056,665,660,.12,.1);break;
 case 'water':[390,525,660].forEach((f,i)=>note(t+i*.073,f*.55,f*1.65,.18,.17));break;
 case 'scan':note(t,1046,1046,.096,.14);break;
 case 'no':note(t,205,106,.2,.19,'triangle');break;
 default:{
 const run=type==='win'?[392,494,587,784,988,1175]:type==='money'?[784,1175,1568]:[330,494,659];
 run.forEach((f,i)=>{
 const when=t+i*(type==='money'?.059:.078);
 note(when,f*.997,f,.35,.15);
 note(when,f*2,f*2,.15,.03,'triangle')
 })
 }
 }
 }catch{} // Devices without a working audio output still play silently.
 }
 function pulse(el){
 if(state.still||!el||!el.getClientRects().length)return;
 el.animate([{scale:'1'},{scale:'1.09',offset:.3},{scale:'1'}],{duration:310,easing:'ease-out'})
 }
 // Mark only manual work. Weak keys let plants leave the room without storing any animation in saves.
 const pops=new WeakMap();
 function sprout(p){
 if(!state.still)pops.set(p,performance.now())
 }
 function scale(p,t){
 const start=pops.get(p);if(start==null)return 1;
 const u=(t-start)/420;
 if(u>=1||state.still){pops.delete(p);return 1}
 return 1-.8*Math.cos(2*Math.PI*u)*(1-u)**3
 }
 return {pulse,sprout,scale,sound,get audio(){return audio}}
})();
function sound(type){Feedback.sound(type)}

// Transient feedback only. XP and tickets are already in the save before any flight lands.
const Rewards=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>state.still||reduced.matches;
 let flight=null,pending=0,celebrating=0,shown=0;
 const clamp=n=>Math.min(1,Math.max(0,n));
 function hud(level){
 if(flight)return;
 put('level','LV. '+level);
 $('xp').style.width=levelProgress(level)+'%'
 }
 function effect(root,cls,html,frames,duration,delay=0){
 const el=document.createElement('span');
 el.className=cls;el.innerHTML=html;root.append(el);
 el.animate(frames,{duration,delay,fill:'both'}).onfinish=()=>el.remove()
 }
 function snip(x,y,count){
 Feedback.sound('snip',count);
 if(still())return;
 const r=$('trimPrize').querySelector('svg').getBoundingClientRect();
 const dx=r.x+r.width/2-x,dy=r.y+r.height/2-y;
 const at=(u,v,s,turn)=>'translate('+u+'px,'+v+'px) scale('+s+') rotate('+turn+'deg)';
 effect($('cutStars'),'cutStar',icon('rankStar'),[
 {transform:at(x,y,.4,-28)},
 {transform:at(x+dx*.13,y-26,1.3,12),offset:.24},
 {transform:at(x+dx*.58,y+dy*.28,1,95),offset:.61},
 {transform:at(x+dx,y+dy,.52,210)}
 ],400);
 Feedback.pulse($('trimPrize'))
 }
 function harvest(origin,level,progress){
 flight={x:origin.x+origin.width/2,y:origin.y+origin.height/2,level,progress,start:performance.now(),landed:false};
 $('rank').classList.add('charging');
 $('xpFlight').style.transform='translate('+flight.x+'px,'+flight.y+'px) scale(.8)';
 $('xpFlight').hidden=still();
 $('xpPacket').lastElementChild.textContent='+'+TRIM_XP+' XP'
 }
 function cancelFlight(){
 flight=null;
 $('rank').classList.remove('charging');
 $('xpFlight').hidden=$('xpLanded').hidden=true;
 hud(playerLevel())
 }
 function sparkle(x,y,big){
 const n=big?38:12;
 for(let i=0;i<n;i++){
 const a=i*2.4,d=(big?Math.min(190,innerWidth*.42):40)*(.6+(i%6)*.11);
 const dx=Math.cos(a)*d,dy=Math.sin(a)*d;
 const at=(u,v,s)=>'translate('+u+'px,'+v+'px) scale('+s+') rotate('+(a+s*4)+'rad)';
 effect($('rewards'),i%4?'xpSpark':'xpSpark sparkStar',i%4?'':icon('rankStar'),[
 {transform:at(x,y,.2),opacity:0},
 {transform:at(x+dx*.74,y+dy*.74,1.1),opacity:1,offset:.34},
 {transform:at(x+dx,y+dy+(big?84:14),.25),opacity:0}
 ],(big?840:440)+i%4*45,i%5*28)
 }
 }
 function fly(t){
 const f=flight,elapsed=Math.max(0,t-f.start);
 const quiet=still(),duration=quiet?0:850;
 const r=$('xp').parentElement.getBoundingClientRect();
 const x=r.left+r.width/2,y=r.top+r.height/2;
 if(elapsed<duration){
 const u=elapsed/duration,arc=Math.sin(Math.PI*u);
 const travel=u*u,side=(x<f.x?1:-1)*Math.min(52,innerWidth*.1);
 const px=f.x+(x-f.x)*travel+arc*side;
 const py=f.y+(y-f.y)*(.5-.5*Math.cos(Math.PI*u));
 const size=.8+.5*arc-.48*u**6;
 // The tail follows the same arc, with a fixed particle budget even on high-refresh screens.
 const step=Math.floor(u*17);
 if(step!==f.step&&u>.11&&u<.94){
 f.step=step;
 const offset=(step%2?1:-1)*14;
 const path=(n,s)=>'translate('+(px+offset*n)+'px,'+(py+n*16)+'px) scale('+s+') rotate('+(n*125)+'deg)';
 effect($('rewards'),'xpSpark sparkStar',icon('rankStar'),[
 {transform:path(0,.78),opacity:1},{transform:path(1,.22),opacity:0}
 ],320)
 }
 $('xpFlight').style.transform='translate('+px+'px,'+py+'px) scale('+size+') rotate('+(-9*arc)+'deg)';
 return
 }
 const age=elapsed-duration,level=playerLevel(),up=level>f.level;
 if(!f.landed){
 f.landed=true;$('xpFlight').hidden=true;
 const label=$('xpLanded');
 label.hidden=false;label.textContent='+'+TRIM_XP+' XP';
 label.style.left=x+'px';label.style.top=(y+16)+'px';
 if(!quiet){sparkle(x,y,false);Feedback.pulse($('rank'))}
 sound('collect')
 }
 // Hold a full meter briefly, then fill the new level from zero without animating backwards.
 const rolled=up&&(quiet||age>=460);
 const fill=quiet?1:1-(1-clamp((age-(rolled?460:0))/310))**3;
 const width=up&&!rolled?100:levelProgress(level),start=rolled?0:f.progress;
 if(rolled)put('level','LV. '+level);
 $('xp').style.width=(start+(width-start)*fill)+'%';
 if(age>=(up?(quiet?500:780):900))cancelFlight()
 }
 function celebrate(t){
 const el=$('levelUp');
 put('levelWon','Level '+playerLevel());
 put('levelTickets','+'+pending+' boost ticket'+(pending===1?'':'s'));
 shown=pending;pending=0;celebrating=t+2800;
 el.hidden=false;el.classList.toggle('still',still());
 sound('levelUp');
 if(!still()){
 const r=el.getBoundingClientRect();
 sparkle(innerWidth/2,r.top+r.height*.43,true)
 }
 }
 // A sale has already credited state.cash. Only hold back the unpaid-looking
 // portion on screen, so unrelated income and spending still take effect live.
 let payout=null;
 function sale(amount,origin){
 if(!(amount>0)||simulatingAway||document.hidden)return;
 const prior=payout?.left||0;
 const total=prior?amount+payout.amount:amount;
 payout={origin,start:performance.now(),amount:total,due:prior+amount,left:prior+amount,tick:-1,
          page:modal,shop:Floor.index,quiet:still()};
 const root=$('cashFX');
 $('cashBalance').classList.remove('banked');
 root.style.visibility='hidden';
 root.hidden=false;
 put('cashGain','+'+fmt(total));
 root.querySelectorAll('.bill').forEach(b=>b.remove());
 if(!payout.quiet){
 for(let i=0;i<5;i++){
 const bill=document.createElement('span');
 bill.className='bill';bill.innerHTML=icon('cash');root.append(bill)
 }
 sound('notes')
 }
 }
 function endSale(){
 payout=null;
 $('cashFX').hidden=true;
 $('panel').classList.remove('counting');
 $('cashBalance').classList.remove('banked')
 }
 function payFrame(t){
 const p=payout;
 if(Bench.active||Build.active||viewing||state.cash<p.left||Floor.index!==p.shop||modal&&modal!==p.page)return endSale();
 $('cashFX').style.visibility='visible';
 const elapsed=Math.max(0,t-p.start),bank=$('cashBalance'),gain=$('cashGain');
 if(elapsed>=(p.quiet?1100:1590))return endSale();
 const money=(Floor.active?$('floorMoney'):$('money').parentElement).getBoundingClientRect();
 const header=$('panel').querySelector('header').getBoundingClientRect();
 const overHeader=modal&&header.top<money.bottom+16;
 $('panel').classList.toggle('counting',!!overHeader);
 const target=overHeader?header:money;
 const x=target.x+target.width/2-(overHeader?12:0),y=target.y+target.height/2;
 const r=p.origin||$('salePaid')?.getBoundingClientRect();
 if(!p.source){
 p.source={x:Math.min(innerWidth-55,Math.max(55,r?r.x+(r.width||0)/2:innerWidth*.5)),
 y:Math.min(innerHeight-36,Math.max(y+90,r?r.y+(r.height||0)/2:innerHeight*.58))}
 }
 const from=p.source;
 const phase=p.quiet?1:clamp((elapsed-500)/660);
 p.left=Math.round(p.due*(1-phase)**1.7);
 put('cashCount',fmt(state.cash-p.left));
 const edge=bank.offsetWidth/2+5,tx=Math.max(edge,Math.min(innerWidth-edge,x));
 bank.style.left=tx+'px';bank.style.top=y+'px';
 const lift=p.quiet?0:clamp(elapsed/580);
 const pad=gain.offsetWidth*.58+7;
 gain.style.left=Math.max(pad,Math.min(innerWidth-pad,from.x))+'px';gain.style.top=(from.y-42*lift)+'px';
 gain.style.opacity=p.quiet?1:clamp((960-elapsed)/300);
 gain.style.transform='scale('+(1+.14*Math.sin(Math.PI*lift))+')';
 if(!p.quiet){
 $('cashFX').querySelectorAll('.bill').forEach((el,i)=>{
 const u=clamp((elapsed-55-i*125)/510),a=Math.sin(Math.PI*u);
 const px=from.x+(tx-from.x)*u+(i%2?1:-1)*(28+7*i)*a;
 const py=from.y+(y-from.y)*u*u-45*a;
 el.style.opacity=clamp(10*u)*clamp((1-u)*12);
 el.style.transform='translate('+px+'px,'+py+'px) rotate('+((i%2?1:-1)*a*32)+'deg) scale('+(.66+a*.52)+')'
 });
 const tick=Math.floor(phase*6);
 if(phase>0&&tick<6&&tick>p.tick){Feedback.sound('coin',tick);p.tick=tick}
 }
 if(phase===1&&!p.done){
 p.done=true;sound('deposit');
 if(!p.quiet){bank.classList.add('banked');Feedback.pulse(bank)}
 }
 }
 // A receipt can be redrawn as other customers arrive. Keep one clock per decision.
 let reaction=null;
 function react(mood,guest,id){
 if(simulatingAway||document.hidden)return;
 const shop=guest?Floor.index:0;
 const preview=!mood;
 if(mood?.unlocked)CustomerRep.announced(mood.unlocked);
 if(shop){
 const box=$('shopReaction');
 const line=mood?.unlocked?'I’m a regular now!':preview||!mood.matched?CustomerRep.offerReply(guest.who,id,preview):'Thanks! See you next time.';
 box.innerHTML=CustomerRep.reaction(regulars[guest.who][0],mood,line);
 if(preview)box.querySelector('.responseLine').textContent+=' '+(guest.offerRep?'Scan for +'+guest.offerRep+' respect.':'Scan to finish.');
 box.hidden=false
 }
 reaction={shop,mood,start:performance.now(),quiet:still()};
 // Accepted shop offers get their decision sound here and their reward at payment.
 if(!shop||preview||!mood.matched)sound(preview||mood.matched?'acceptOffer':'rejectOffer');
 else if(mood.delta)sound('respectUp')
 }
 function endReaction(){
 reaction=null;
 $('shopReaction').hidden=true
 }
 function reactionFrame(t){
 const r=reaction,age=Math.max(0,t-r.start);
 if(r.shop){
 if(modal||Floor.index!==r.shop||Build.active||age>=(r.mood?.unlocked?4600:2650))return endReaction()
 }else if(modal!=='sell'||receipt?.mood!==r.mood)return endReaction();
 const card=$(r.shop?'shopReaction':'content').querySelector('.reaction');
 if(!card)return;
 if(card!==r.card){
 if(!r.card&&!r.quiet)card.classList.add('reacting');
 r.card=card;
 r.count=card.querySelector('.respectValue');
 r.fill=card.querySelector('.respectTrack i')
 }
 if(!r.mood||r.landed)return;
 const {value,delta}=r.mood;
 const u=r.quiet||!delta?1:clamp((age-170)/710);
 const n=value-delta*(1-u)*(1-u);
 const count=String(Math.round(n));
 if(r.count.textContent!==count)r.count.textContent=count;
 r.fill.style.width=n+'%';
 if(u===1){
 r.landed=true;
 if(r.mood.unlocked&&age<1400)sound('loyal');
 if(!r.quiet&&delta){
 Feedback.pulse(card.querySelector('.respectChange'));
 if(delta<0&&age<1400)sound('respectDown')
 }
 if(!r.shop)endReaction()
 }
 }
 function frame(t){
 if(reaction)reactionFrame(t);
 if(payout)payFrame(t);
 if(CustomerRep.hasNews&&!modal&&!recapPending&&!Build.active&&!Bench.active&&!reaction&&!flight&&!celebrating&&!payout){
 const names=CustomerRep.takeNews();
 toast((names.length===1?names[0]+' is loyal!':names.length+' new loyal customers!')+' • +'+names.length+' card pack'+(names.length===1?'':'s')+' & +'+names.length+' boost ticket'+(names.length===1?'':'s'));
 sound('loyal')
 }
 if(!flight&&!pending&&!celebrating)return;
 const busy=modal||Bench.active||Build.active||viewing||Care.active||moving>=0||recapPending;
 if(flight){
 if(busy||Floor.active)cancelFlight();
 else fly(t)
 }
 if(celebrating&&(busy||t>=celebrating)){
 // A quick tap into the next task must not swallow a brand-new celebration.
 if(busy&&celebrating-t>1900)pending+=shown;
 $('levelUp').hidden=true;celebrating=0
 }
 if(pending&&!busy&&!flight&&!payout&&!celebrating)celebrate(t)
 }
 function reset(){
 if(reaction)endReaction();
 if(payout)endSale();
 if(flight)cancelFlight();
 pending=celebrating=shown=0;$('levelUp').hidden=true;
 $('rewards').querySelectorAll('.xpSpark').forEach(el=>el.remove())
 }
 return {reset,still,snip,harvest,hud,frame,react,sale,endSale,get balance(){return Math.max(0,state.cash-(payout?.left||0))},levelUp(n){pending+=n},get busy(){return !!(flight||celebrating||payout)}}
})();
