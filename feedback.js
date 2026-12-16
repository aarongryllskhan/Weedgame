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
 function sound(type){
 if(!state.sound||simulatingAway||document.hidden||!window.AudioContext)return;
 try{
 if(!audio)init();
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 const t=audio.currentTime;
 switch(type){
 case 'click':note(t,580,270,.066,.14);note(t,172,104,.083,.12);break;
 case 'cut':brush(t,3800,.048);brush(t+.037,2200,.049);note(t,1320,880,.072,.09);break;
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
