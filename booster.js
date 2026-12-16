'use strict';
const Booster=(()=>{
 let root=null,timer=null,locked=false,tilted=null,origin=null;
 const still=()=>state.still||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reserved=()=>!!root&&!state.cards.opening&&state.cards.packs>0;
 function later(fn,ms){
 clearTimeout(timer);
 timer=setTimeout(()=>{if(root)fn()},still()?0:ms)
 }
 function stop(){
 clearTimeout(timer);root=null;locked=false;clearTilt();
 window.removeEventListener('deviceorientation',motion);origin=null
 }
 function tiltHint(){
 return '<div class="tiltHint">✦ Drag to tilt'+('DeviceOrientationEvent' in window&&navigator.maxTouchPoints?' <button type="button" class="tiltSwitch">Use phone tilt</button>':'')+'</div>'
 }
 function clearTilt(){
 if(!tilted)return;
 for(const key of ['--rx','--ry','--hx','--hy','--shine'])tilted.style.removeProperty(key);
 tilted.classList.remove('tilting');tilted=null
 }
 function tilt(el,x,y){
 if(!el||!el.isConnected)return;
 if(tilted!==el){clearTilt();tilted=el}
 x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));
 el.classList.add('tilting');
 const angle=still()?0:15;
 el.style.setProperty('--rx',-angle*y+'deg');el.style.setProperty('--ry',angle*x+'deg');
 el.style.setProperty('--hx',50+46*x+'%');el.style.setProperty('--hy',50+46*y+'%');
 el.style.setProperty('--shine',.56+Math.hypot(x,y)*.19)
 }
 function motion(e){
 if(e.beta==null||e.gamma==null)return;
 origin??=[e.gamma,e.beta];
 const a=(screen.orientation?.angle||0)*Math.PI/180,x=(e.gamma-origin[0])/22,y=(e.beta-origin[1])/22;
 tilt(document.querySelector('.cardViewer .holo,.prize .holo'),x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a))
 }
 function bind(host){
 let touch=null;
 function move(e){
 const el=touch||e.target.closest('.holo');
 if(!el||e.pointerType!=='mouse'&&!touch)return;
 const b=el.getBoundingClientRect();
 tilt(el,(e.clientX-b.left)*2/b.width-1,(e.clientY-b.top)*2/b.height-1)
 }
 host.addEventListener('pointerdown',e=>{
 touch=e.target.closest('.cardViewer .holo,.prize .holo');
 if(touch){touch.setPointerCapture(e.pointerId);move(e)}
 });
 host.addEventListener('pointermove',move);
 host.addEventListener('pointerout',e=>{if(!touch&&tilted&&!tilted.contains(e.relatedTarget))clearTilt()});
 for(const event of ['pointercancel','pointerup','lostpointercapture'])host.addEventListener(event,()=>{if(touch){touch=null;clearTilt()}});
 host.addEventListener('keydown',e=>{
 if(!e.target.matches('.holo')||!e.key.startsWith('Arrow'))return;
 e.preventDefault();tilt(e.target,Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))
 });
 host.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))clearTilt()});
 host.addEventListener('click',async e=>{
 const b=e.target.closest('.tiltSwitch');if(!b)return;
 if(b.classList.toggle('on')){
 try{
 if(window.DeviceOrientationEvent?.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
 if(!b.isConnected)return;
 origin=null;window.addEventListener('deviceorientation',motion);b.textContent='Tilt on • Disable'
 }catch{b.classList.remove('on');b.textContent='Use touch instead'}
 }else{window.removeEventListener('deviceorientation',motion);clearTilt();b.textContent='Use phone tilt'}
 })
 }
 function crinkle(){
 sound('cut');
 const audio=Feedback.audio;
 if(!state.sound||!audio)return;
 const n=Math.floor(.34*audio.sampleRate),buffer=audio.createBuffer(1,n,audio.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<n;i++)data[i]=(Math.random()-.5)*.47*(1-i/n)*(.25+.75*Math.sin(i*.003)**4);
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.type='highpass';filter.frequency.value=1750;
 src.buffer=buffer;src.connect(filter);filter.connect(audio.destination);src.start()
 }
 function mount(el){
 root=el;locked=false;
 root.className=still()?'calm':'';
 root.innerHTML='<div class="packStatus" aria-live="polite"></div><div class="packStage"></div><div class="packFoot"><div class="packInfo"></div><button id="packAction" class="price"></button></div>';
 const c=state.cards.opening;
 if(c)show(c.shown,false);else wrapper()
 }
 function controls(header,note,label,fn){
 root.querySelector('.packStatus').textContent=header;
 root.querySelector('.packInfo').innerHTML=note;
 const b=$('packAction');b.textContent=label;b.disabled=false;b.onclick=fn;
 if(document.activeElement===$('close')||document.activeElement===document.body)b.focus({preventScroll:true})
 }
 function wrapper(){
 const stage=root.querySelector('.packStage');
 stage.innerHTML='<div class="packBody"><div class="wrapperArt"><span class="packPicture">'+Cards.print(0)+'</span><div class="packLogo">County<br><b>Cards</b></div><strong>3 COLLECTIBLE CARDS</strong></div><div class="wrapperTop"><b>★ KUSH COUNTY • SERIES 01 ★</b></div><div class="zip"><span>››› &nbsp; TEAR HERE &nbsp; ›››</span><i></i></div></div>';
 const pack=stage.firstChild,zip=pack.querySelector('.zip'),top=pack.querySelector('.wrapperTop');
 controls('Series 01 • Sealed booster','Swipe across the yellow seam','Rip open',tear);
 let start=null;
 function tear(){
 if(locked||!Cards.rip())return;
 locked=true;$('packAction').disabled=true;
 crinkle();pack.classList.add('torn');
 root.querySelector('.packInfo').textContent='';root.querySelector('.packStatus').textContent='Three cards inside';
 later(()=>show(0,false),635)
 }
 function pull(e){
 if(!start||e.pointerId!==start.id||locked)return;
 const dx=e.clientX-start.x,dir=dx<0?-1:1;
 const amount=Math.min(1,Math.abs(dx)/(start.w*.58));
 zip.style.setProperty('--pull',amount*100+'%');zip.classList.toggle('reverse',dir<0);
 top.style.transformOrigin=dir<0?'left bottom':'right bottom';
 top.style.setProperty('--peel',dir*amount*13+'deg');
 if(amount>=1)tear()
 }
 pack.onpointerdown=e=>{
 if(locked||!e.isPrimary)return;
 const b=pack.getBoundingClientRect();
 if(e.clientY>b.top+b.height*.4)return;
 start={id:e.pointerId,x:e.clientX,w:b.width};pack.setPointerCapture(e.pointerId);
 };
 pack.onpointermove=pull;
 pack.onpointerup=pack.onpointercancel=pack.onlostpointercapture=()=>{
 start=null;if(!locked){zip.style.setProperty('--pull','0%');top.style.setProperty('--peel','0deg')}
 }
 }
 function sparks(t){
 if(!t||still())return '';
 const n=[0,6,15,24,36][t];
 let s='<div class="sparks">';
 for(let j=0;j<n;j++){
 const a=j*2.4,d=42+(j*17%37);
 s+='<i style="--dx:'+Math.cos(a)*d+'%;--dy:'+Math.sin(a)*d+'%;--delay:'+(j%7)*.04+'s;--size:'+(1+j%4*.35)+'rem">'+(j%3?'✦':'★')+'</i>'
 }
 return s+'</div>'
 }
 function back(){
 return '<div class="deckBack"><div>'+icon('leaf')+'County<br>Cards</div></div>'
 }
 function show(n,flip){
 const c=state.cards.opening;
 const id=c.pulls[n-1],t=n?Cards.tier(id):0;
 const stage=root.querySelector('.packStage');
 const count=n||1;
 const result=c.bonus[n-1]?'Duplicate • +'+c.bonus[n-1]+' foil':'New card!';
 root.style.setProperty('--aura',n?Cards.colors[t]:'#ffd327');
 stage.className='packStage power'+t+(flip?' flipping':'');
 stage.innerHTML='<div class="fan">'+(count<3?back():'')+(count<2?back():'')+'</div>'+
 (n?'<div class="prize">'+Cards.tile(id,true)+'</div>'+(flip?back()+sparks(t):''):'<button class="faceDown" aria-label="Reveal first card">'+back()+'</button>');
 locked=flip&&!still();
 controls(n?'Card '+n+' / 3 • '+Cards.levels[t]:'3 cards • Tap to flip',n?'<strong>'+result+'</strong>'+(t>=2?tiltHint():''):'Tap the stack to reveal your first card',n===3?'See all three':n?'Reveal next':'Flip first card',advanceCard);
 if(!n)stage.querySelector('.faceDown').onclick=advanceCard;
 if(!flip)return;
 sound(['click','grow','money','cut','win'][t]);
 if(locked){
 $('packAction').disabled=true;
 later(()=>{locked=false;$('packAction').disabled=false;$('packAction').focus({preventScroll:true})},480+t*55)
 }
 }
 function advanceCard(){
 if(locked||!root)return;
 const c=state.cards.opening;
 if(c.shown===3){Cards.collect();return}
 locked=true;clearTilt();$('packAction').disabled=true;
 window.removeEventListener('deviceorientation',motion);
 const prev=root.querySelector('.prize');
 if(prev)prev.classList.add('discard');
 later(()=>{c.shown++;save();show(c.shown,true)},prev?225:0)
 }
 return {mount,bind,stop,reserved,tiltHint}
})();
