'use strict';
// Room shortcuts change selection only. Applying fertiliser is a separate, prepaid gesture.
const Care=(()=>{
 let active=false,stroke=null;
 const dry=p=>p.seed!==null&&!p.water&&p.progress<1;
 const ripe=p=>p.seed!==null&&p.progress>=1;
 function focus(test){
 if(active||watering||drag||moving>=0)return;
 const lot=slots();
 for(let k=1;k<=lot.length;k++){
 const i=(selected+k)%lot.length;
 if(!test(lot[i]))continue;
 selected=i;Yard.skipFlight();Yard.focusPot(i);sound('click');update();return
 }
 }
 function hud(){
 const lot=slots(),stock=state.supply.fertiliser;
 put('feedLeft',compactValue.format(stock));put('feedCount',stock);
 $('feedTool').setAttribute('aria-pressed',String(active));
 for(const [id,test,label] of [['findDry',dry,'dry'],['findRipe',ripe,'ready to harvest']]){
 const el=$(id),n=lot.filter(test).length;
 el.hidden=!n||state.tour<7||active||moving>=0;
 if(!el.hidden&&el.dataset.count!==String(n)){
 el.dataset.count=n;el.querySelector('strong').textContent=n;
 el.setAttribute('aria-label',n+' '+label+' • find next plant')
 }
 }
 if(active){
 put('verb','Done • '+stock+' left');
 $('actionIcon').firstChild.setAttribute('href','#feedBag');
 $('action').title='Finish fertilising'
 }
 }
 function set(on){
 active=on;$('game').classList.toggle('feeding',active);update()
 }
 function stop(){
 const count=stroke?.count||0;
 stroke=null;$('feedCursor').hidden=true;
 if(active)set(false);
 if(count){save();toast('Fed '+count+' • '+state.supply.fertiliser+' doses left')}
 }
 function toggle(){
 if(active)return stop();
 if(!state.supply.fertiliser){openPanel('shop');return}
 if(!slots().some(canFeed)){toast('Only growing plants need feed');return}
 cancelWater();Yard.skipFlight();moving=-1;set(true)
 }
 function apply(x,y){
 if(!state.supply.fertiliser)return;
 const i=Yard.hit(x,y),p=slots()[i];
 if(!applyDose(p))return;
 stroke.count++;
 if(stroke.count===1||performance.now()-stroke.sound>95){sound('water');stroke.sound=performance.now()}
 put('feedCount',state.supply.fertiliser);put('feedLeft',state.supply.fertiliser);
 Feedback.sprout(p)
 }
 function move(e){
 if(e.pointerId!==stroke?.id)return;
 const x=e.clientX,y=e.clientY,cursor=$('feedCursor');
 if(stroke.fromBar&&!stroke.moved&&Math.hypot(x-stroke.x,y-stroke.y)<7)return;
 stroke.moved=true;cursor.hidden=false;
 cursor.style.transform='translate('+x+'px,'+y+'px)';
 // Interpolate even if the browser coalesces pointer movements on a quick swipe.
 const n=Math.ceil(Math.hypot(x-stroke.x,y-stroke.y)/7);
 for(let i=1;i<=n&&state.supply.fertiliser;i++)apply(stroke.x+(x-stroke.x)*i/n,stroke.y+(y-stroke.y)*i/n);
 stroke.x=x;stroke.y=y
 }
 function begin(e,fromBar){
 if(stroke){e.stopImmediatePropagation();return}
 if(drag||e.button!==0||modal||Build.active||Bench.active||Floor.active||state.tour<7||viewing)return;
 if(fromBar&&(!state.supply.fertiliser||!slots().some(canFeed))){toggle();return}
 if(!fromBar&&!active)return;
 e.preventDefault();e.stopImmediatePropagation();
 const armed=active;
 if(!active)toggle();
 stroke={id:e.pointerId,x:e.clientX,y:e.clientY,fromBar,armed,count:0,moved:false};
 e.currentTarget.setPointerCapture(e.pointerId);
 if(!fromBar)apply(stroke.x,stroke.y)
 }
 function end(e){
 if(e.pointerId!==stroke?.id)return;
 if(e.type==='pointerup')move(e);
 const {fromBar,armed,moved,count}=stroke;
 if(!state.supply.fertiliser||!slots().some(canFeed)||fromBar&&(moved||armed)||e.type==='pointercancel')return stop();
 $('feedCursor').hidden=true;stroke=null;
 if(count)save();
 update()
 }
 function bind(){
 $('findDry').onclick=()=>focus(dry);$('findRipe').onclick=()=>focus(ripe);
 const tool=$('feedTool'),yard=$('yard');
 tool.onclick=e=>{if(!e.detail)toggle()};
 for(const el of [tool,yard]){
 el.addEventListener('pointerdown',e=>begin(e,el===tool),true);
 el.addEventListener('pointermove',move,true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,end,true)
 }
 window.addEventListener('blur',stop);
 window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||modal||Bench.active||Floor.active||Build.active||viewing||state.tour<7)return;
 const key=e.key.toLowerCase();
 if(!e.repeat&&key==='f')toggle();
 else if(active){
 if(key==='escape'||key==='e')stop()
 }else if(!e.repeat&&key==='w')focus(dry);
 else if(!e.repeat&&key==='t')focus(ripe);
 else return;
 e.preventDefault();e.stopImmediatePropagation()
 },true)
 }
 return {get active(){return active},bind,hud,stop}
})();
