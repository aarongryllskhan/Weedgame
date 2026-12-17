'use strict';
// World-space poses belong to a farm room or a single sales floor. Existing saves use defaults.
const Build=(()=>{
 const T=THREE,quarter=Math.PI/2;
 const catalogue={
  pot:['Pot + lamp',60,2.56,2.12,'Farm','One growing plot'],
  locker:['Stock locker',240,1.68,.92,'Farm','Holds 20 more buds'],
  power:['Power box',260,1.18,.88,'Farm','+3 room power'],
  display:['Sales shelf',180,2.18,1.04,'Shop','+2 display slots'],
  cases:['Case rack',900,2.18,1.04,'Shop','Bulk display'],
  sofa:['Velvet sofa',135,2.7,1.26,'Furniture','Two seats'],
  chair:['Armchair',70,1.35,1.33,'Furniture','Lounge seat'],
  table:['Coffee table',55,1.7,.96,'Furniture','With magazines'],
  book:['Bookcase',115,1.9,.76,'Furniture','Decorative shelf'],
  cactus:['Cactus',30,.87,.87,'Decor','Desert pot'],
  lamp:['Floor lamp',65,.8,.8,'Decor','Pleated shade'],
  arcade:['Arcade',320,1.22,1.02,'Decor','Retro cabinet'],
  stereo:['Hi-fi',95,1.08,.78,'Decor','Twin drivers']
 };
 const vaultScale=()=>[1,1.03,1.29,1.44][Empire.shell(state.site)];
 function builtIn(k){
 const {cols,rows}=sites[state.site];
 if(k==='vault')return stockPose(k,0,-[4,6.86,8.42,12.46][Empire.shell(state.site)]);
 if(k==='bed')return stockPose(k,-6.92,-1.15);
 if(k==='office')return {...stockPose(k,6.99,-1.4),r:3};
 if(k==='stool')return stockPose(k,6.66,.78);
 if(k==='suppliesL'||k==='suppliesR')return stockPose(k,(k==='suppliesL'?-1:1)*(cols*3+6)*.276,-rows*1.425-1.82);
 return slotPose(Number(k.slice(1)))
 }
 const copy=o=>JSON.parse(JSON.stringify(o));
 const initial=()=>({poses:{},items:[],serial:0});
 let draft=null,owner,shop,sel='',history=[],bounds,drag,cam,zoom,pan,invalid='',category='',view,frame,grid,arrow;
 const layout=()=>draft|| (Floor.active?state.floorData[Floor.index]?.layout:Rig.get()?.layout);
 const extras=(type,l=layout())=>l?.items.filter(p=>!p.stored&&p.type===type)||[];
 const position=(p,dx=0,dz=0)=>{
 const a=p.r*quarter,c=Math.cos(a),s=Math.sin(a);
 return [p.x+c*dx+s*dz,p.z+c*dz-s*dx]
 };
 const stockPose=(k,x,z)=>({k,x,z,r:0});
 const colStep=3,rowStep=2.85;
 const spacing=p=>p.r%2?rowStep:colStep;
 const slotPose=i=>{
 const {cols,rows}=sites[state.site];
 return stockPose('p'+i,(i%cols-(cols-1)/2)*colStep,(Math.floor(i/cols)-(rows-1)/2)*rowStep)
 };
 const shopPoses={rack:stockPose('rack',-4.23,.33),a:stockPose('a',1.09,-.65),b:stockPose('b',4.56,-.65),
 fernL:stockPose('fernL',-6.32,3.39),fernR:stockPose('fernR',6.32,3.39)};
 function pose(k,l=layout()){return l?.poses[k]||shopPoses[k]||builtIn(k)}
 function place(obj,p,y=0){
 obj.position.set(p.x,y,p.z);obj.rotation.y=p.r*quarter
 }
 function linked(left){
 const p=pose('p'+left),b=pose('p'+(left+1)),[x,z]=position(p,3);
 const [gx,gz]=position(p,spacing(p));
 return p.r===b.r&&(Math.hypot(gx-b.x,gz-b.z)<.02||Math.hypot(x-b.x,z-b.z)<.02)
 }
 const pending=i=>!!draft?.pots?.includes(i);
 function footprint(p,w,d){return p.r%2?[d,w]:[w,d]}
 const inside=(p,w,d)=>p.x-w/2>=bounds[0]-.001&&p.x+w/2<=bounds[1]+.001&&p.z-d/2>=bounds[2]-.001&&p.z+d/2<=bounds[3]+.001;
 function unit(p,name,width,depth,extra=false){
 const [w,d]=footprint(p,width,depth);
 return {...p,name,w,d,extra}
 }
 function units(l=draft,isShop=shop){
 const list=[];
 if(isShop){
 list.push(unit(pose('rack',l),'Fresh Picks',4.55,1.54),unit(pose('a',l),'Checkout 1',3.36,1.78),
 unit(pose('b',l),isShop.kit[2]?'Checkout 2':'Glass & Gifts',3.36,1.78),
 ...['fernL','fernR'].map(k=>unit(pose(k,l),'Palm',.94,.94)))
 }else{
 const m=vaultScale();
 list.push(unit(pose('vault',l),'Cash, buds & pouches',6.34*m,1.76*m));
 for(const k of ['suppliesL','suppliesR'])list.push(unit(pose(k,l),'Supply shelf',3.4,.84));
 if(Empire.shell(state.site)===0&&!Empire.licensed())list.push(unit(pose('bed',l),'Bed',2.26,4.52),unit(pose('office',l),'Writing desk',3.24,1.53),unit(pose('stool',l),'Desk stool',1.04,1.04));
 Rig.get().pots.forEach((has,i)=>{
 if(!has&&!l.pots?.includes(i))return;
 const a=Rig.rack(i);if(a&&a.left!==i)return;
 const p=pose('p'+i,l);
 if(a){
 const other=pose('p'+(i+1),l),x=(p.x+other.x)/2,z=(p.z+other.z)/2;
 list.push(unit({...p,x,z},'Hydro pair '+(i+1)+' + '+(i+2),2.56+Math.hypot(p.x-other.x,p.z-other.z),2.12))
 }
 else list.push(unit(p,'Pot '+(i+1)+' + lamp',2.56,2.12))
 })
 }
 for(const p of l.items)if(!p.stored){
 const [name,,w,d]=catalogue[p.type];list.push(unit(p,name,w,d,true))
 }
 return list
 }
 const collide=(a,b,gap=0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+gap-.001&&Math.abs(a.z-b.z)<(a.d+b.d)/2+gap-.001;
 const shopBounds=f=>[f.kit[9]?-9.86:-6.86,f.kit[10]?9.86:6.86,-2.68,4.32+3*Math.max(Floor.depth(f,0),Floor.depth(f,1))];
 function barriers(f){
 const r=[];
 for(const dir of [-1,1]){
 const extension=3*Floor.depth(f,+(dir>0));
 if(extension<18)r.push({x:dir*3.5,z:13.32+extension/2,w:7,d:18-extension});
 r.push({x:dir*8.5,z:13.32,w:3,d:18});
 if(extension)r.push({x:dir*6.96,z:4.5+extension/2,w:.25,d:extension});
 r.push({x:dir*6.87,z:-.68,w:.56,d:3.9});
 if(f.kit[dir<0?9:10])r.push({x:dir*8.5,z:-2,w:3,d:1.1});
 // Reserve the speaker recess even before the optional sound system is fitted.
 r.push({x:dir*6.38,z:1.94,w:.92,d:.72})
 }
 return r
 }
 // Find short clear walking routes from the entrance to the sales rack and both tills.
 const routes=new WeakMap();
 function paths(f,l,objects){
 const [minX,maxX,minZ,maxZ]=shopBounds(f);
 const blocked=[...objects,...barriers(f)];
 const point=(x,z)=>({x,z,w:.57,d:.57});
 const open=(x,z)=>x>minX+.24&&x<maxX-.24&&z>minZ-.02&&z<maxZ-.24&&!blocked.some(b=>collide(point(x,z),b));
 const door=[-3.41,-2.38],s=pose('rack',l),a=pose('a',l),b=pose('b',l);
 const front=position(s,0,1.56),desks=[a,b].map(v=>position(v,0,1.55));
 const staff=[a,b].map(v=>position(v,0,-1.26));
 if(![front,...desks,...staff,door].every(v=>open(...v)))return;
 const factor=4,step=1/factor;
 function walk(start,end){
 const queue=[start],prev=new Map(),id=(x,z)=>Math.round(x*factor)*1000+Math.round(z*factor);
 prev.set(id(...start),null);
 for(let i=0;i<queue.length;i++){
 const p=queue[i];
 if(Math.hypot(p[0]-end[0],p[1]-end[1])<.36){
 const result=[end];let node=p;
 while(node){result.unshift(node);node=prev.get(id(...node))}
 return result.filter((v,j)=>!j||j===result.length-1||Math.abs(v[0]*2-result[j-1][0]-result[j+1][0])+Math.abs(v[1]*2-result[j-1][1]-result[j+1][1])>.01)
 }
 for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
 const x=p[0]+dx,z=p[1]+dz,k=id(x,z);
 if(prev.has(k)||!open(x,z))continue;
 prev.set(k,p);queue.push([x,z])
 }
 }
 }
 const enter=walk(door,front),lines=desks.map(d=>walk(front,d)),exits=desks.map(d=>walk(d,door));
 if(!enter||lines.some(x=>!x)||exits.some(x=>!x))return;
 return {enter:[[-3.41,-6.3],...enter],front,desks,staff,lines,exits:exits.map(a=>[...a,[-3.41,-6.6]])}
 }
 function route(f){
 const l=f.layout;if(!l)return;
 if(!routes.has(l))routes.set(l,paths(f,l,units(l,f)));
 return routes.get(l)
 }
 // Keep every bare marker on a vacant grid centre, preferring its original cell.
 function sockets(objects){
 const empty=[],spots=[],reserved=objects.slice();
 const free=p=>{
 const b=unit(p,'',2.56,2.12);
 if(!inside(p,b.w,b.d)||reserved.some(q=>collide(b,q)))return false;
 reserved.push(b);return true
 };
 owner.pots.forEach((on,i)=>{
 if(on||pending(i))return;
 const p=slotPose(i);if(free(p))spots.push(p);else empty.push(i)
 });
 const vacant=[];
 for(let i=0;i<owner.pots.length&&vacant.length<empty.length;i++){
 if(!owner.pots[i]&&!pending(i))continue;
 const p=slotPose(i);if(free(p))vacant.push(p)
 }
 // Previously saved free layouts may already have furniture covering a cell.
 // Retain only existing overflow positions until the grid is clear again.
 if(vacant.length<empty.length&&owner.layout){
 for(const [i,on] of owner.pots.entries()){
 const old=owner.layout.poses['p'+i];
 if(!on&&old&&free(old))vacant.push(old);
 if(vacant.length===empty.length)break
 }
 }
 if(vacant.length<empty.length)return false;
 empty.forEach((i,j)=>spots.push({...vacant[j],k:'p'+i}));
 return spots
 }
 // Keep the first eight grid centres, crops and wall fixtures fixed. Move front
 // furniture into the new apron only when it blocks an added square.
 function extendHome(){
 const l=Rig.get().layout;if(!l)return true;
 const front=Array.from({length:4},(_,i)=>unit(slotPose(8+i),'',2.56,2.12));
 const list=units(l,false),moves=[];
 for(const u of list){
 if(!front.some(q=>collide(u,q)))continue;
 if(/^p\d+$/.test(u.k))return false;
 u.z+=3;moves.push(u)
 }
 if(moves.some(u=>u.z+u.d/2>7.98||front.some(q=>collide(u,q))||list.some(q=>q!==u&&collide(u,q))))return false;
 for(const u of moves){
 if(u.extra)l.items.find(a=>a.k===u.k).z=u.z;
 else l.poses[u.k]={k:u.k,x:u.x,z:u.z,r:u.r}
 }
 return true
 }
 function validate(){
 const list=units();
 for(let i=0;i<list.length;i++){
 const u=list[i];
 if(!inside(u,u.w,u.d))return 'Keep '+u.name+' inside the floor';
 if(list.slice(0,i).some(b=>collide(u,b)))return 'Items overlap • move apart'
 }
 if(shop){
 if(list.some(u=>barriers(shop).some(b=>collide(u,b))))return 'Leave space by the wall shelves';
 if(!paths(shop,draft,list))return 'Keep the door and rings clear for people';
 if(Floor.count(shop)>Floor.size(shop,draft))return 'Return stock before storing this shelf'
 }else{
 const pads=sockets(list);
 if(!pads)return 'Keep the pot squares clear';
 for(const p of pads)draft.poses[p.k]=p;
 if(Rig.load(owner)>3+3*(owner.boxes+extras('power').length))return 'Power box in use';
 const lost=extras('locker',owner.layout||initial()).length-extras('locker').length;
 if(used()>capacity()-20*lost)return 'Stock locker in use'
 }
 return ''
 }
 function cost(){
 return 60*(draft.pots?.length||0)+draft.items.reduce((sum,p)=>sum+(p.fresh?catalogue[p.type][1]:0),0)
 }
 function current(){return units().find(u=>u.k===sel)}
 function checkpoint(){
 history.push({data:copy(draft),sel});if(history.length>40)history.shift()
 }
 function setPose(p){
 const {x,z,r,k}=p;
 if(p.extra){Object.assign(draft.items.find(a=>a.k===k),{x,z,r});return}
 const i=Number(k.slice(1));
 if(!shop&&k.startsWith('p')&&Rig.rack(i)){
 for(let j=0;j<2;j++){
 const key='p'+(i+j),[x,z]=position(p,(j-.5)*spacing(p));
 draft.poses[key]={k:key,x,z,r}
 }
 }else draft.poses[k]={k,x,z,r}
 }
 function check(){
 invalid=validate();paintUI()
 }
 function add(type){
 const stored=draft.items.find(a=>a.stored&&a.type===type);
 if(!stored&&state.cash-cost()<catalogue[type][1]){put('buildHint','Not enough cash');return}
 checkpoint();
 if(type==='pot'){
 const i=owner.pots.findIndex((on,j)=>!on&&!pending(j));
 if(i<0){history.pop();put('buildHint','All plots fitted');return}
 if(Rig.fitted(owner)+draft.pots.length>=Rig.coverage(owner)){history.pop();put('buildHint','Open Grow → Power & lights to add lighting first');return}
 draft.pots.push(i);sel='p'+i;check();return
 }
 const list=units(),item=stored||{type,k:'item'+(++draft.serial),r:0,tint:0,fresh:true};
 if(!stored)draft.items.push(item);
 item.stored=false;sel=item.k;
 const [name,,w,d]=catalogue[type],possible=[];
 for(let z=Math.floor(bounds[3]*4)/4;z>=bounds[2];z-=.25)for(let x=Math.ceil(bounds[0]*4)/4;x<bounds[1];x+=.25){
 const p=unit({...item,x,z},name,w,d);
 if(!inside(p,p.w,p.d)||list.some(b=>collide(b,p)))continue;
 if(shop&&barriers(shop).some(b=>collide(b,p)))continue;
 possible.push(p)
 }
 // Give the aisle some breathing room before filling gaps between fixtures.
 const shelves=shop&&['display','cases'].includes(type);
 const score=p=>{
 if(!shelves||!Floor.included(shop.id))return Math.hypot(p.x-pan.x,p.z-pan.z-2);
 const near=list.some(other=>collide(p,other,.9));
 const order=Math.hypot(Math.abs(p.x)-4.25,p.z-5.5);
 return (near?20:0)+(Math.abs(p.x)<2.75?10:0)+order
 };
 for(const p of possible)p.score=score(p);
 possible.sort((a,b)=>a.score-b.score);
 for(const p of possible){item.x=p.x;item.z=p.z;if(!validate())break}
 if(!possible.length){item.x=0;item.z=0}
 check()
 }
 // Help users put neighbouring socket numbers back at the exact distance needed for a rack.
 function anchor(u){
 if(shop||!u||!/^p\d+$/.test(u.k))return;
 const i=+u.k.slice(1),cols=sites[state.site].cols;
 if(Rig.rack(i))return;
 for(const j of [i-1,i+1]){
 if(Math.floor(j/cols)!==Math.floor(i/cols)||!(owner.pots[j]||pending(j))||Rig.rack(j))continue;
 if(linked(Math.min(i,j)))continue;
 const p=pose('p'+j),[x,z]=position(p,spacing(p)*(i-j));
 return {k:u.k,x,z,r:p.r,near:j+1}
 }
 }
 function action(cmd){
 if(!draft)return;
 const u=current();
 if(cmd==='cancel'){finish(false);return}
 if(cmd==='save'){finish(true);return}
 if(cmd==='undo'){
 const old=history.pop();if(!old)return;
 draft=old.data;sel=old.sel;check();return
 }
 if(cmd==='in'||cmd==='out'||cmd==='fit'){
 zoom=cmd==='fit'?1:Math.max(.75,Math.min(3,zoom*(cmd==='in'?1.25:.8)));
 if(cmd==='fit')center();return
 }
 if(cmd.startsWith('cat:')){category=cmd.slice(4);paintUI();return}
 if(cmd.startsWith('add:')){if(!invalid)add(cmd.slice(4));return}
 if(!u)return;
 if(cmd==='align'){
 const p=anchor(u);if(!p)return;
 checkpoint();snapPosition(p,p.x,p.z);setPose(p)
 }
 if(cmd==='rotate'){checkpoint();u.r=(u.r+1)%4;if(/^p\d+$/.test(u.k))snapPosition(u,u.x,u.z);setPose(u)}
 if(cmd==='paint'&&u.extra){checkpoint();const p=draft.items.find(p=>p.k===sel);p.tint=(p.tint+1)%Furniture.finishes}
 if(cmd==='store'&&u.extra){
 checkpoint();const p=draft.items.find(p=>p.k===sel);
 if(p.fresh)draft.items.splice(draft.items.indexOf(p),1);else p.stored=true;
 sel=''
 }
 check()
 }
 function center(){pan={x:(bounds[0]+bounds[1])/2,z:(bounds[2]+bounds[3])/2}}
 function start(){
 if(Care.active)Care.stop();
 if(draft||Bench.active||state.tour<7||!state.path)return;
 if(modal)closePanel();
 if(viewing)deskMode(false);
 shop=Floor.active?state.floorData[Floor.index]:null;
 owner=shop||Rig.get();
 draft=copy(owner.layout||initial());draft.pots=[];
 history=[];sel='';drag=null;zoom=1;
 category=shop?'Shop':'Farm';
 const site=sites[state.site],w=site.cols*1.5+(Empire.shell(state.site)===0&&!Empire.licensed()?2.3:Empire.shell(state.site)===0?.72:.18),h=site.rows*1.425;
 bounds=shop?shopBounds(shop):[-w,w,-h-2.49,h+2.13+3*(owner.pots.length/site.cols-site.rows)];center();
 invalid=validate();
 $('builder').hidden=false;document.body.classList.add('building');
 put('buildTitle',shop?stores[shop.id-1].name:Empire.siteName(state.site));
 paintUI()
 }
 function finish(commit){
 if(commit){
 invalid=validate();
 if(invalid||!purchase(cost())){paintUI();return}
 for(const i of draft.pots)owner.pots[i]=true;
 delete draft.pots;
 for(const p of draft.items)delete p.fresh;
 owner.layout=draft;
 }
 draft=null;drag=null;cam=null;
 $('builder').hidden=true;document.body.classList.remove('building');
 if(view)view.visible=false;
 if(commit){save();toast('Layout saved')}
 update()
 }

 const icons={
 pot:'M4 31h24l-3 18H7z M4 28h24v4H4z M2 9h28v5H2z M4 14v14h1V14zm24 0v14h1V14z',
 locker:'M4 9h24v40H4z M8 14h16v3H8zm0 5h16v3H8zm7 9h3v8h-3z',
 power:'M3 11h26v37H3z M20 14L8 32h8l-3 13 12-20h-8z',
 display:'M2 26h28v22H2zM6 32h20v9H6zM5 25V15h5v10zm8 0V11h6v14zm9 0V15h5v10z',
 sofa:'M1 27h5v10h20V27h5v17H1z M6 20h20v13H6z M4 46h4v3H4zm20 0h4v3h-4z',
 chair:'M4 27h5v11h14V27h5v20H4zM8 16h16v17H8z',
 table:'M1 28h30v7H1z M4 35h4v14H4zm20 0h4v14h-4z M7 22h14v4H7z',
 book:'M2 11h28v37H2z M6 15h20v11H6zm0 15h20v12H6z M8 33h5v9H8zm8-16h6v9h-6z',
 cactus:'M7 37h18l-2 12H9z M13 35V24H6L3 21v-8h5v6h5V8h6v17h5v-8h5v10l-4 3h-6v5z',
 lamp:'M3 24l5-15h16l5 15H3zm11 2h4v18h8v5H6v-5h8z',
 arcade:'M4 8h24v22l3 5v14H2V35l2-5z M8 15h16v12H8zm0 18h16v3H8z',
 stereo:'M4 11h24v37H4z M11 21a5 5 0 1 0 10 0 5 5 0 1 0-10 0M9 36a7 7 0 1 0 14 0 7 7 0 1 0-14 0'
 };
 function paintUI(){
 const u=current(),amount=cost(),next=anchor(u);
 put('buildName',u?u.name:'Room layout');
 put('buildBudget',fmt(state.cash)+'  •  '+fmt(amount)+' to pay');
 put('buildHint',invalid|| (u?'Drag to move. Save to keep changes.':shop?'Place a shelf, tap Save, then stock it in Inventory':'Drag to move furniture or pick something below.'));
 $('buildHint').classList.toggle('bad',!!invalid);
 const button=(id,label,off=false,cls='')=>'<button class="'+cls+'" data-build="'+id+'" '+(off?'disabled':'')+'>'+label+'</button>';
 $('applyBuild').disabled=!!invalid||amount>state.cash;
 put('applyBuild',amount?'Save '+fmt(amount):'Save');
 $('buildTools').innerHTML=button('undo','↶ Undo',!history.length)+button('rotate','↻ Rotate',!u)+
 (next?button('align','Align to '+next.near):'')+
 (u?.extra?button('paint','Recolour')+button('store',u.fresh?'Remove':'Put away'):'');
 $('buildTabs').innerHTML=[shop?'Shop':'Farm','Furniture','Decor'].map(k=>button('cat:'+k,k,false,k===category?'chosen':'')).join('');
 const list=$('buildList'),scroll=list.scrollLeft;
 list.innerHTML=Object.entries(catalogue).filter(([,v])=>v[4]===category).map(([type,[name,price,,,cat,desc]])=>{
 const owned=draft.items.filter(a=>a.type===type&&a.stored).length;
 const full=type==='pot'&&Rig.fitted(owner)+draft.pots.length>=owner.pots.length;
 const label=full?'Full':owned?owned+' stored':fmt(price);
 if(type==='cases')desc='+'+Floor.rackSize(shop)+' display slots';
 const icon='<svg viewBox="0 0 32 56"><path fill="currentColor" fill-rule="evenodd" d="'+icons[type==='cases'?'display':type]+'"/></svg>';
 return button('add:'+type,icon+'<span>'+name+'<small>'+desc+'</small></span><b>'+label+'</b>',full||!!invalid||(!owned&&cost()+price>state.cash),'catalogueItem')
 }).join('');
 list.scrollLeft=scroll
 }
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
 function point(e){
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
 return ray.ray.intersectPlane(ground,new T.Vector3())
 }
 function down(e){
 if(!cam||!e.isPrimary)return;
 const p=point(e),objects=units();
 let hit=objects.find(o=>Math.abs(o.x-p.x)<o.w/2&&Math.abs(o.z-p.z)<o.d/2);
 if(!hit){
 // Allow grabs above the base of tall models, especially on touch screens.
 hit=objects.find(o=>Math.abs(o.x-p.x)<o.w/2&&p.z<o.z&&o.z-p.z<o.d/2+.55)
 }
 if(invalid&&hit&&hit.k!==sel)return;
 if(hit){sel=hit.k;paintUI()}
 drag={id:e.pointerId,hit,start:p,x:e.clientX,y:e.clientY,pan:{...pan},moving:false};
 $('yard').setPointerCapture(e.pointerId)
 }
 function snapPosition(u,x,z){
 if(!/^p\d+$/.test(u.k)){u.x=Math.round(x*4)/4;u.z=Math.round(z*4)/4;return}
 const pair=!!Rig.rack(+u.k.slice(1)),{rows,cols}=sites[state.site];
 // A linked pair snaps by its midpoint between adjacent cell centres.
 const axis=(v,step,count)=>{
 const half=(count-1)/2;
 return (Math.max(0,Math.min(count-1,Math.round(v/step+half)))-half)*step
 };
 u.x=axis(x,colStep,cols-Number(pair&&u.r%2===0));
 const extra=owner.pots.length/cols-rows;
 u.z=axis(z-extra*rowStep/2,rowStep,rows+extra-Number(pair&&u.r%2===1))+extra*rowStep/2
 }
 function moveTo(u,x,z){
 snapPosition(u,x,z);
 setPose(u);invalid=validate();
 put('buildHint',invalid||'Release to place');
 $('buildHint').classList.toggle('bad',!!invalid)
 }
 function move(e){
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.moving){
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
 drag.moving=true;if(drag.hit)checkpoint()
 }
 if(drag.hit){
 const p=point(e),u=drag.hit;
 moveTo({...u},u.x+p.x-drag.start.x,u.z+p.z-drag.start.z)
 }else{
 const scale=(cam.right-cam.left)/innerWidth;
 pan.x=Math.max(bounds[0],Math.min(bounds[1],drag.pan.x-(e.clientX-drag.x)*scale));
 pan.z=Math.max(bounds[2],Math.min(bounds[3],drag.pan.z-(e.clientY-drag.y)*scale/.9))
 }
 }
 function up(e){
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.moving&&!drag.hit&&sel&&e.type==='pointerup'){
 const p=point(e);checkpoint();moveTo(current(),p.x,p.z)
 }
 drag=null;paintUI()
 }
 function bind(){
 $('builder').onclick=e=>{const b=e.target.closest('[data-build]');if(b&&!b.disabled)action(b.dataset.build)};
 $('buildFarm').onclick=$('buildShop').onclick=start;
 const yard=$('yard');
 for(const [ev,fn] of Object.entries({pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,wheel:e=>{e.preventDefault();action(e.deltaY<0?'in':'out')}})){
 yard.addEventListener(ev,e=>{if(draft){e.stopImmediatePropagation();fn(e)}},{capture:true,passive:false})
 }
 window.addEventListener('keydown',e=>{
 if(!draft)return;
 e.stopImmediatePropagation();
 const k=e.key.toLowerCase();
 if(k==='escape')action('cancel');
 else if(k==='r')action('rotate');
 else if(k==='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();action('undo')}
 else if(k==='delete')action('store')
 },true)
 }
 // Orthographic build camera keeps the floor under the pointer at every zoom.
 function preview(scene){
 if(!cam){
 cam=new T.OrthographicCamera(-1,1,1,-1,.1,180);
 if(!view){
 view=new T.Group();
 // Mark the four required customer stops and both staff positions.
 view.userData.stops=Array.from({length:6},(_,i)=>{
 const ring=new T.Mesh(new T.RingGeometry(.225,.3,16),new T.MeshBasicMaterial({color:i>=4?0xffae39:0x77fff3}));
 ring.rotation.x=-quarter;view.add(ring);return ring
 });
 const shape=new T.BoxGeometry(1,.045,1);
 frame=new T.Mesh(shape,new T.MeshBasicMaterial({transparent:true,opacity:.49,depthWrite:false}));
 frame.position.y=.09;view.add(frame);
 const edge=new T.LineSegments(new T.EdgesGeometry(shape),new T.LineBasicMaterial({color:0xffffff}));
 frame.add(edge);
 arrow=new T.Mesh(new T.ConeGeometry(.23,.42,3),new T.MeshBasicMaterial({depthTest:false,transparent:true}));
 arrow.renderOrder=40;view.add(arrow)
 }
 if(grid){view.remove(grid);grid.geometry.dispose();grid.material.dispose()}
 const [left,right,back,front]=bounds,points=[];
 const line=(x,z,X,Z)=>points.push(new T.Vector3(x,.061,z),new T.Vector3(X,.061,Z));
 function drawGrid(l,r,b,f){
 for(let x=Math.ceil(l);x<=r;x++)line(x,b,x,f);
 const offset=shop?.5:0;
 for(let z=Math.ceil(b-offset)+offset;z<f;z++)line(l,z,r,z)
 }
 drawGrid(left,right,back,shop?4.32:front);
 if(shop)for(let i=0;i<2;i++)if(Floor.depth(shop,i))drawGrid(i?0:-7,i?7:0,4.32,4.32+3*Floor.depth(shop,i));
 if(!shop)owner.pots.forEach((_,i)=>{
 const {x,z}=slotPose(i),a=x-1.28,b=x+1.28,c=z-1.06,d=z+1.06;
 line(a,c,b,c);line(b,c,b,d);line(b,d,a,d);line(a,d,a,c)
 });
 grid=new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xffebcb,opacity:.31,transparent:true,depthWrite:false}));
 view.add(grid);
 if(!view.userData.perimeter){
 const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,z])=>new T.Vector3(x,.08,z));
 view.userData.perimeter=new T.LineLoop(new T.BufferGeometry().setFromPoints(corners),new T.LineBasicMaterial({color:0xffd148}));
 view.add(view.userData.perimeter)
 }
 const rim=view.userData.perimeter;
 rim.position.set((left+right)/2,0,(back+front)/2);rim.scale.set(right-left,1,front-back);
 scene.add(view);view.visible=true
 }
 const width=innerWidth,height=innerHeight;
 const top=$('buildHead').getBoundingClientRect().bottom,bottom=$('buildDock').getBoundingClientRect().top;
 const pixel=Math.max((bounds[1]-bounds[0]+1.3)/width,(bounds[3]-bounds[2]+2.1)*.9/Math.max(105,bottom-top))/zoom;
 cam.left=-pixel*width/2;cam.right=-cam.left;
 cam.top=pixel*(bottom+top)/2;cam.bottom=cam.top-height*pixel;
 cam.position.set(pan.x,60,pan.z+28);cam.lookAt(pan.x,0,pan.z);
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(shop){
 const a=pose('a'),b=pose('b');
 const stops=[[-3.41,-2.38],position(pose('rack'),0,1.56),position(a,0,1.55),position(b,0,1.55),position(a,0,-1.26),position(b,0,-1.26)];
 view.userData.stops.forEach((m,i)=>{m.visible=true;m.position.set(stops[i][0],.089,stops[i][1])})
 }else for(const m of view.userData.stops)m.visible=false;
 const u=current();frame.visible=arrow.visible=!!u;
 if(u){
 frame.position.set(u.x,.082,u.z);frame.scale.set(u.w+.26,1,u.d+.26);
 frame.material.color.set(invalid?0xff2455:0xbaff28);
 frame.children[0].material.color.copy(frame.material.color);
 arrow.material.color.copy(frame.material.color);
 const [x,z]=position(u,0,(u.r%2?u.w:u.d)/2+.29);
 arrow.position.set(x,.16,z);arrow.rotation.set(quarter,u.r*quarter,0,'YXZ')
 }
 return cam
 }
 function screen(x,z){
 const p=new T.Vector3(x,0,z).project(cam);
 return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
 }
 return {extendHome,screen,bind,start,action,pose,place,position,route,linked,pending,extras,preview,get active(){return !!draft},get selected(){return sel},get valid(){return !invalid},vaultScale,get plan(){return layout()},get shelfCost(){return catalogue.display[1]}}
})();
