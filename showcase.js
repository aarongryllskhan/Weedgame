'use strict';
const Showcase=(()=>{
 const finishes=[['Brass','#ffc53b','#361933'],['Mint','#64ffce','#103b42'],['Neon','#fb7ee6','#432075'],['Ice','#aadaff','#132448']];
 const locations=['Left','Centre','Right'];
 const cost=350;
 let draft,slot=0,wide=false;
 const key=()=>Floor.active?'shop'+Floor.index:'farm'+state.site;
 const saved=()=>state.displays?.[key()];
 const preview=()=>modal==='display'&&tab===1;
 function start(){
 const c=saved();
 draft=c?{...c,ids:[...c.ids]}:{spot:2,style:0,ids:Object.keys(state.cards.owned).map(Number).slice(0,3),hung:true};
 while(draft.ids.length<3)draft.ids.push(null);
 slot=0;wide=false
 }
 const link=()=>row('Card display case',saved()?'Move, recolour or change the cards':'Hang three cards here • '+fmt(cost),btn(saved()?'Edit':'Set up case','go-display'));
 function act(k){
 const i=+k.slice(1);
 if(k[0]==='s')slot=i;
 if(k[0]==='f')draft.style=i;
 if(k[0]==='p')draft.spot=i;
 if(k[0]==='i'&&state.cards.owned[i]){
 const other=draft.ids.indexOf(i);
 if(other!==-1)draft.ids[other]=draft.ids[slot];
 draft.ids[slot]=i;slot=(slot+1)%3
 }
 if(k==='clear')draft.ids[slot]=null;
 if(k==='wide')wide=!wide;
 if(k==='hang'||k==='remove'){
 if(!saved()&&(k==='remove'||!purchase(cost)))return;
 state.displays??={};state.displays[key()]={...draft,hung:k==='hang'};
 closePanel();toast(k==='hang'?'Card case placed':'Case stored • rehang for free');sound('grow')
 }
 }
 function panel(){
 const owned=Object.keys(state.cards.owned).map(Number);
 const choices=(values,p,v)=>'<div class="tabs">'+values.map((name,i)=>'<button class="tab '+(i===v?'':'off')+'" data-cmd="case-'+p+i+'">'+name+'</button>').join('')+'</div>';
 const place=choices(locations,'p',draft.spot);
 const finish=choices(finishes.map(x=>x[0]),'f',draft.style);
 const buy=btn(saved()?'Save placement':'Buy & hang • '+fmt(cost),'case-hang',!saved()&&state.cash<cost);
 if(tab===1)return '<div class="wallControls">'+place+'<div class="spread">'+btn('Edit','tab-0')+btn(wide?'Zoom in':'Room view','case-wide')+buy+'</div></div>';
 const name=Floor.active?stores[Floor.index-1].name:Empire.siteName(state.site);
 let h=spread(name,fmt(state.cash))+'<p>Choose a frame colour. Select a slot, then tap a card below. Preview it on the wall to choose a position and save.</p>'+finish;
 h+='<div class="displayMock" style="--frame:'+finishes[draft.style][1]+';--mat:'+finishes[draft.style][2]+'">'+draft.ids.map((id,i)=>'<button class="'+(slot===i?'selected':'')+'" data-cmd="case-s'+i+'"><span class="artWindow">'+(id==null?'+':Cards.print(id))+'</span>'+(id==null?'Slot '+(i+1):Cards.names[id])+'</button>').join('')+'</div>';
 h+=btn('Preview on wall','tab-1',false,'wide');
 if(!saved())h+='<p>One case per location • '+fmt(cost)+' includes all finishes and free moves.</p>';
 h+=spread('Choose for slot '+(slot+1),btn('Clear slot','case-clear',draft.ids[slot]==null));
 if(!owned.length)h+='<p>Collect a card to fill this case. You can display the same card in multiple rooms.</p>';
 h+='<div class="collect">'+owned.map(i=>'<button class="print" data-cmd="case-i'+i+'" style="--tone:'+Cards.colors[Cards.tier(i)]+'"><span class="artWindow">'+Cards.print(i)+'</span>'+Cards.names[i]+'</button>').join('')+'</div>';
 return h+btn('View album & packs','go-cards',false,'wide')+(saved()?.hung?btn('Store case for free','case-remove',false,'wide danger'):'')
 }
 // Both scenes share the card atlas. Only redraw the case texture when its contents change.
 let atlas;
 function loadArt(){
 if(atlas)return;
 const probe=document.createElement('div');probe.className='illustration';probe.hidden=true;document.body.append(probe);
 atlas=new Image();atlas.src=getComputedStyle(probe).backgroundImage.slice(5,-2);probe.remove()
 }
 function paint(c,d){
 const [,gold,mat]=finishes[d.style];
 c.fillStyle=mat;c.fillRect(0,0,1024,512);
 c.textAlign='center';
 for(let j=0;j<3;j++){
 const id=d.ids[j],x=183+j*329;
 c.shadowBlur=22;c.shadowColor=gold;c.fillStyle=gold;c.fillRect(x-145,36,290,440);c.shadowBlur=0;
 c.fillStyle='#170f24';c.fillRect(x-138,42,276,428);
 c.fillStyle=gold;c.font='38px Bangers';
 if(id==null){c.fillText('KUSH COUNTY',x,269);continue}
 c.fillText('#'+String(id+1).padStart(2,'0')+'   '+Cards.levels[Cards.tier(id)],x,91);
 if(atlas.naturalWidth){
 const w=atlas.naturalWidth/6,h=atlas.naturalHeight/5;
 c.drawImage(atlas,id%6*w+3,Math.floor(id/6)*h+3,w-6,h-6,x-128,110,256,256)
 }
 c.fillStyle='#fff7de';c.font='49px Bangers';c.fillText(Cards.names[id],x,436,253)
 }
 const glass=c.createLinearGradient(0,512,1024,0);
 for(const [pos,color] of [[0,'#fff0'],[.3,'#fff0'],[.31,'#fff3'],[.42,'#fff0'],[.44,'#fff2'],[.46,'#fff0'],[1,'#fff1']])glass.addColorStop(pos,color);
 c.fillStyle=glass;c.fillRect(0,0,1024,512)
 }
 function build(scene){
 loadArt();
 const T=THREE,g=new T.Group(),canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=512;
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const trim=new T.MeshBasicMaterial(),geo=new T.BoxGeometry();
 const bar=(mat,y,z,w,h,depth)=>{const b=new T.Mesh(geo,mat);b.position.set(0,y,z);b.scale.set(w,h,depth);g.add(b)};
 const black=new T.MeshBasicMaterial({color:0x110c1e});
 bar(black,0,0,4.38,2.38,.31);bar(trim,0,.158,4.24,2.22,.075);
 bar(black,0,.204,4.1,2.1,.05);bar(trim,-1.13,.23,4.55,.095,.38);
 const face=new T.Mesh(new T.PlaneGeometry(4,2),new T.MeshBasicMaterial({map:tex}));
 face.position.z=.237;g.add(face);scene.add(g);
 return {g,trim,tex,canvas,last:''}
 }
 const objects=new WeakMap(),ray=new THREE.Raycaster();
 let active;
 function render(scene,cam,shop){
 const edit=preview(),c=edit?draft:saved();
 let obj=objects.get(scene);active=null;
 if(!edit&&!c?.hung){if(obj)obj.g.visible=false;return}
 if(!obj){obj=build(scene);objects.set(scene,obj)}
 const {g,canvas,trim,tex}=obj;
 const hash=c.style+'-'+c.ids.join(',')+'-'+atlas.naturalWidth;
 if(hash!==obj.last){
 obj.last=hash;trim.color.set(finishes[c.style][1]);paint(canvas.getContext('2d'),c);tex.needsUpdate=true
 }
 const site=sites[state.site],scale=shop?.82:1+Math.floor(site.rows/4)*.27;
 g.visible=true;g.scale.setScalar(scale);
 if(shop)g.position.set([-.27,2.22,4.43][c.spot],2.72,-3.42);
 else{
 const aboveSafe=c.spot===1?[0,.85,2,2.65][Empire.shell(state.site)]:0;
 g.position.set((c.spot-1)*(site.cols*1.5+3)*.53,3.35*scale+aboveSafe,-(site.rows*2.85+5)/2+.98)
 }
 if(edit&&!wide){
 const dist=scale*Math.max(3,2.9/cam.aspect)/Math.tan(cam.fov*Math.PI/360);
 cam.position.copy(g.position);cam.position.z+=dist;cam.position.y+=scale*.18;
 cam.lookAt(g.position.x,g.position.y-scale*.63,g.position.z);cam.updateMatrixWorld()
 }
 active={g,cam};return c.spot
 }
 function hit(x,y){
 if(!active||!active.g.visible)return false;
 ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),active.cam);
 return !!ray.intersectObject(active.g,true).length
 }
 return {start,link,act,panel,render,hit,preview}
})();
