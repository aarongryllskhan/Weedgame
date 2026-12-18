'use strict';
const Bench=(()=>{
const canvas=document.getElementById('yard');
let mode='',target,n,points,done,finish,down=false,x,y,startX,startY,last,time,frameId,pointerId,initial,value;
let gesture='',packed,load;
const fingers=new Map();
canvas.addEventListener('contextmenu',e=>{if(mode==='trim')e.preventDefault()});
function progress(f,line){
 $('jobMeter').style.width=Math.min(100,100*f)+'%';put('jobLine',line)
}
function tend(dt){
 Yard.workView(time,dt,x,y,down,down&&gesture==='turn');
 if(mode==='trim'){
 const count=points.filter(p=>p.cut).length;
 progress(count/n,count+' / '+n+' snipped');
 if(count===n)complete()
 }else{
 const p=points[0];
 progress(p.f,p.f===1?'Watered!':down&&!p.aimed?'Move closer to the stem':Math.floor(p.f*100)+'% watered');
 if(p.f===1)complete()
 }
}
function reloadPress(){
 load=Math.min(n-packed,pressSize());value=0;finish=0;down=false;
 Yard.beginPress(target,load);
 put('instruction','Slide the green handle right or hold it to seal '+pouchCount(load)+'.'+(packed+load<n?' Release and repeat.':''));
 progress(packed/n,packed+' / '+n+' sealed')
}
function bag(dt){
 if(finish)return;
 value=Yard.pressView(time,dt,down);
 progress((packed+load*value)/n,packed+' / '+n+' sealed');
 if(value===1){
 packLoad(load,false,target);packed+=load;save();
 progress(packed/n,packed===n?pouchCount(n)+' sealed!':packed+' / '+n+' sealed');
 complete()
 }
}
function complete(){
 if(finish)return;finish=time+.49;down=false;
 if(mode!=='trim')sound(mode==='bag'?'seal':'grow')
}
function pointer(e){
 if(down&&pointerId!==e.pointerId)return;
 const oldX=x,oldY=y;x=e.clientX;y=e.clientY;
 if(!down||finish)return;
 if(mode==='trim'){
 let fromX=oldX,fromY=oldY;
 if(!gesture){
 const dx=x-startX,dy=y-startY;
 if(Math.hypot(dx,dy)<8)return;
 // Lock the gesture before testing the rest of the stroke for cuts.
 gesture='cut';
 fromX=startX;fromY=startY
 }
 if(gesture==='turn')Yard.turn(12*(x-fromX)/Math.min(innerWidth,innerHeight));
 else Yard.snip(fromX,fromY,x,y,time)
 }
 if(mode==='bag')Yard.pullPress(x,startX,initial)
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']){
 canvas.addEventListener(type,e=>{
 if(!mode)return;
 e.stopImmediatePropagation();
 if(mode==='trim'&&e.pointerType==='touch'){
 if(type==='pointerdown'&&!finish){
 canvas.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,e.clientX);
 if(fingers.size>1){gesture='turn';down=true;return}
 }else if(fingers.has(e.pointerId)){
 const dx=e.clientX-fingers.get(e.pointerId);
 if(type==='pointermove')fingers.set(e.pointerId,e.clientX);
 else fingers.delete(e.pointerId);
 if(gesture==='turn'){
 if(type==='pointermove'&&fingers.size===2)Yard.turn(12*dx/Math.min(innerWidth,innerHeight));
 down=fingers.size>0;return
 }
 }
 }
 if(type==='pointerdown'){
 if(down||finish||e.button!==0&&!(mode==='trim'&&e.button===2))return;
 if(mode==='bag'){
 const [[u,v]]=Yard.pressTargets();
 if(Math.hypot(e.clientX-u,e.clientY-v)>Math.max(42,Math.min(innerWidth,innerHeight)*.095))return;
 initial=value
 }
 canvas.setPointerCapture(e.pointerId);pointerId=e.pointerId;
 x=startX=e.clientX;y=startY=e.clientY;down=true;gesture=e.button===2?'turn':''
 }else if(type==='pointermove')pointer(e);
 else if(pointerId===e.pointerId){
 if(type==='pointerup'){
 pointer(e);
 if(mode==='trim'&&down&&!gesture&&!finish)Yard.snip(x,y,x,y,time)
 }
 down=false
 }
 },true)
}
function frame(t){
 if(!mode)return;
 const dt=Math.min(.1,(t-last)*.001);last=t;time+=dt;
 if(mode==='bag')bag(dt);else tend(dt);
 if(finish&&time>=finish){
 if(mode==='bag'&&packed<n)reloadPress();
 else{
 const cb=done,origin=mode==='trim'?$('trimPrize').getBoundingClientRect():null;
 close();cb(origin);return
 }
 }
 frameId=requestAnimationFrame(frame)
}
function open(kind,p,num,cb){
 mode=kind;target=p;n=num;done=cb;finish=0;value=0;time=0;down=false;
 $('station').classList.add('three');
 $('station').classList.toggle('packing',kind==='bag');
 $('spin').hidden=kind!=='trim';
 $('trimPrize').hidden=kind!=='trim';
 if(kind==='trim'){
 put('trimAmount','+'+TRIM_XP+' XP');
 progress(0,'0 / '+n+' snipped')
 }
 x=innerWidth*.5;y=innerHeight*.53;
 if(kind==='bag'){packed=0;reloadPress()}
 else points=Yard.beginJob(kind,selected,n);
 const [title,msg]={
 water:['Water the plant','Hold on the plant or the soil at its base to pour.'],
 trim:['Trim the buds','Tap or swipe over the buds to cut them. Use the arrows to turn the plant.'],
 bag:['Packing press']
 }[mode];
 put('jobTitle',title);if(msg)put('instruction',msg);$('station').hidden=false;
 last=performance.now();frameId=requestAnimationFrame(frame)
}
function close(){$('cutStars').replaceChildren();fingers.clear();Yard.endJob();mode='';target=null;down=false;$('station').hidden=true;cancelAnimationFrame(frameId)}
document.getElementById('spinLeft').onclick=()=>Yard.turn(-1);
document.getElementById('spinRight').onclick=()=>Yard.turn(1);
return {open,close,get target(){return target},get active(){return !!mode},get packing(){return mode==='bag'}};
})();
