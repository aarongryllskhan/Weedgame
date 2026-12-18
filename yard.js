'use strict';
const Yard = (() => {
const T=THREE, V=T.Vector3, PI=Math.PI, tau=2*PI, canvas=document.querySelector('#yard');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(44,1,.15,170);
scene.background=new T.Color(0xffdf97);
scene.fog=new T.FogExp2(0xffce97,.016);
const sun=new T.DirectionalLight(0xffefd2,2.12);
sun.position.set(-10,16,7);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.1,far:52});
sun.shadow.mapSize.set(2048,2048);
sun.shadow.bias=-.00035;sun.shadow.normalBias=.018;
scene.add(new T.HemisphereLight(0xfff6ff,0xf3b2bc,2.03),sun);
let seed=719;
function rand(a=0,b=1){ seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647 }
const pick=a=>a[Math.floor(rand(0,a.length))], ink=0x281c26;
function group(parent,x=0,y=0,z=0,ry=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=ry;return g;
}
const cube=new T.BoxGeometry(), planes=new T.PlaneGeometry(), geos={};
function cylinder(n,r=1){const k=n+'_'+r;return geos[k]??=new T.CylinderGeometry(r,1,1,n)}
function stone(d=0){return geos['s'+d]??=new T.DodecahedronGeometry(1,d)}
// Batch the painted faces and the ink strokes separately to keep draw calls low.
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const pen=new T.LineBasicMaterial({vertexColors:true});
const edges=new Map(),colors=new Map();
function col(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
function obj(g,geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,line=true){
 const o=new T.Object3D();g.add(o);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);
 o.geo=geo;o.color=c;o.ink=line;return o
}
const box=(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,l=true)=>obj(g,cube,c,x,y,z,w,h,d,rx,ry,rz,l);
const cyl=(g,c,x,y,z,r,h,n=10,t=1,rx=0,rz=0,l=true)=>obj(g,cylinder(n,t),c,x,y,z,r,h,r,rx,0,rz,l);
const rock=(g,c,x,y,z,w,h,d,l=true)=>obj(g,stone(),c,x,y,z,w,h,d,rand(0,.3),rand(0,tau),rand(-.2,.2),l);
function bar(g,c,a,b,r,square=false,l=true){
 const p=new V(...a),q=new V(...b),m=p.clone().lerp(q,.5);
 const o=square?box(g,c,m.x,m.y,m.z,r,p.distanceTo(q),r,0,0,0,l):cyl(g,c,m.x,m.y,m.z,r,p.distanceTo(q),6,1,0,0,l);
 o.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(p).normalize());return o;
}
function path(g,pts,c=ink){const o=new T.Object3D();g.add(o);o.path=pts;o.color=c;return o}
function tri(g,c,...pts){const o=new T.Object3D();g.add(o);o.tri=pts;o.color=c;return o}
function batch(g,casts=true){
 const verts=[],cs=[],lines=[],inks=[],v=new V();
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),m=new T.Matrix4(),remove=[];
 function push(arr,carr,color,x,y,z){v.set(x,y,z).applyMatrix4(m);arr.push(v.x,v.y,v.z);carr.push(color.r,color.g,color.b)}
 g.traverse(o=>{
  if(!o.geo&&!o.tri&&!o.path)return;
  m.multiplyMatrices(inv,o.matrixWorld);remove.push(o);
  const c=col(o.color);
  if(o.path){for(let i=1;i<o.path.length;i++){push(lines,inks,c,...o.path[i-1]);push(lines,inks,c,...o.path[i])}return}
  if(o.tri){for(const p of o.tri)push(verts,cs,c,...p);return}
  const geom=o.geo,p=geom.attributes.position.array,idx=geom.index?.array;
  if(idx){for(let i of idx)push(verts,cs,c,p[3*i],p[3*i+1],p[3*i+2])}
  else for(let i=0;i<p.length;i+=3)push(verts,cs,c,p[i],p[i+1],p[i+2]);
  if(o.ink){
   if(!edges.has(geom))edges.set(geom,new T.EdgesGeometry(geom,25).attributes.position.array);
   const f=edges.get(geom),k=col(o.ink===true?ink:o.ink);
   for(let i=0;i<f.length;i+=3)push(lines,inks,k,f[i],f[i+1],f[i+2])
  }
 });
 for(let o of remove)o.removeFromParent();
 for(const [a,b,isLine] of [[verts,cs,false],[lines,inks,true]]){
  if(!a.length)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setAttribute('color',new T.Float32BufferAttribute(b,3));
  if(!isLine)geo.computeVertexNormals();
  const o=isLine?new T.LineSegments(geo,pen):new T.Mesh(geo,paint);
  if(!isLine){o.castShadow=casts;o.receiveShadow=casts}
  g.add(o)
 }
}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function decal(g,t,x,y,z,w,h,rx=0,ry=0,rz=0){
 const o=new T.Mesh(planes,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide}));
 o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,1);g.add(o);return o
}
function label(txt,color='#ffdf42',bg=null,size=152,w=512){
 return texture(w,200,(c,w,h)=>{
 if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
 c.textAlign='center';c.textBaseline='middle';c.font=size+'px Bangers';c.lineJoin='round';
 c.strokeStyle='#211827';c.lineWidth=21;c.strokeText(txt,w/2,119,w-35);c.strokeText(txt,w/2,108,w-35);
 c.fillStyle=color;c.fillText(txt,w/2,108,w-35);
 for(let i=0;i<170;i++){c.fillStyle='#38172166';c.fillRect(rand(0,w),rand(0,h),rand(1,13),rand(1,3))}
 })
}
const shadow=texture(128,128,c=>{
 const a=c.createRadialGradient(64,64,8,64,64,64);a.addColorStop(0,'#371327ae');a.addColorStop(.64,'#4915296f');a.addColorStop(1,'#4a172900');c.fillStyle=a;c.fillRect(0,0,128,128)
});
function shade(g,x,z,w,d){return decal(g,shadow,x,.018,z,w,d,-PI/2)}
const outside=group(scene),world=group(outside),far=group(outside),rotors=[];
function sky(){
 const t=texture(4096,1024,(c,w,h)=>{
 const a=c.createLinearGradient(0,240,0,870);
 a.addColorStop(0,'#2583c4');a.addColorStop(.74,'#23aff0');a.addColorStop(.9,'#84e1f1');a.addColorStop(1,'#ffe4ab');c.fillStyle=a;c.fillRect(0,0,w,h);
 for(let i=0;i<62;i++){
  const x=rand(0,w),y=rand(655,842),s=rand(.23,1.15);
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='#ffffff55';c.beginPath();c.ellipse(-80,14,230,4,-.025,0,tau);c.fill();
  const p=[[-98,-4,60,13],[-46,-18,44,28],[4,-33,53,49],[55,-13,42,28],[102,-5,73,10]];
  for(let k=0;k<2;k++){
   c.fillStyle=k?'#fff8dc':'#c8edf2';c.beginPath();
   for(const [u,v,r,d] of p){c.moveTo(u+r,v);c.ellipse(u+k*9,v-k*8,r,d,0,0,tau)}c.fill();
  }
  c.restore()
 }
 });
 const dome=new T.Mesh(new T.CylinderGeometry(89,89,140,80,1,true),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false}));
 dome.position.y=52;outside.add(dome);
}
function ground(){
 const t=texture(2048,2048,(c,w,h)=>{
 c.fillStyle='#e4a263';c.fillRect(0,0,w,h);
 for(let i=0;i<6300;i++){
  let x=rand(0,w),y=rand(0,h),r=rand(1,i<250?135:14);
  c.fillStyle=pick(['#be633925','#fada8e40','#ffca7744','#a54b3733']);
  c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.5,y-r*.36);c.lineTo(x+r,y-r*.2);c.lineTo(x+r*.36,y+r*.3);c.fill()
 }
 for(let i=0;i<12000;i++){c.fillStyle=pick(['#69362d80','#fff8b680','#9c473444']);c.fillRect(rand(0,w),rand(0,h),rand(1,9),rand(1,4))}
 for(let i=0;i<80;i++){
  let x=rand(0,w),y=rand(0,h);c.beginPath();c.moveTo(x,y);
  for(let j=0;j<6;j++){x+=rand(-19,21);y+=rand(3,22);c.lineTo(x,y);if(j===2){c.lineTo(x+20,y-5);c.moveTo(x,y)}}
  c.lineWidth=rand(1,3);c.strokeStyle='#803b305c';c.stroke()
 }
 });
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(10,10);
 const floor=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshLambertMaterial({map:t}));floor.rotation.x=-PI/2;floor.receiveShadow=true;outside.add(floor)
}
function mesa(x,z,w,h){
 h*=.61;const g=group(far,x,0,z);
 for(let i=0;i<6;i++){
  const a=i?rand(0,tau):0,r=i?rand(.36,1)*w:0;
  const b=group(g,Math.sin(a)*r,0,Math.cos(a)*r,rand(0,1));
  const scale=i?rand(.23,.59)*w:w,k=i?h*rand(.36,.99):h;
  let y=0;
  for(const [height,width,t,c] of [[.29,1.5,.7,0xb15847],[.18,1.08,.8,0xe58150],[.37,.86,.92,0xc75b44],[.09,.79,1,0x953b3f],[.07,.86,.93,0xf6814c]]){
   cyl(b,c,0,(y+height/2)*k,0,width*scale,k*height,7,t,0,0,false);y+=height;
  }
 }
}
function cactus(g,x,z,s){
 const a=group(g,x,0,z,rand(-.7,.7));a.scale.setScalar(s);
 for(const j of [-1,0,1]){
 const y=j===-1?.84:1.28,top=j===0?2.9:rand(1.7,2.42),r=j?.156:.217;
 if(j)bar(a,0x518246,[0,y,0],[.55*j,y+.14,0],.155);
 const bot=j?y+.1:0;
 cyl(a,0x659540,j*.55,(bot+top)/2,0,r,top-bot,7,.93);
 rock(a,0x8fac45,.55*j,top,0,r,r,r,false);
 for(let i=-1;i<2;i++)path(a,[[.55*j+i*r*.64,bot+.1,r*.88],[.55*j+i*r*.64,top,r*.88]],0x2c5734)
 }
}
function desert(){
 for(let i=0;i<27;i++){
  const a=tau*i/27,r=rand(37,62);mesa(Math.sin(a)*r,Math.cos(a)*r,rand(4,10),rand(5,15))
 }
 mesa(-16,-27,4.4,8.2);mesa(12,-32,5.5,9.1);mesa(2,-42,4,6);
 for(let i=0;i<70;i++){
  let a=rand(0,tau),r=rand(16,38);
  if(i%4===0)cactus(far,Math.cos(a)*r,Math.sin(a)*r,rand(.7,1.7));
  else rock(far,pick([0xc06742,0xb2583d,0xd27b45]),Math.cos(a)*r,0,Math.sin(a)*r,rand(1,5),rand(1,3),3,false)
 }
 for(let i=0;i<560;i++){
  let x=rand(-13,13),z=rand(-14,14),r=rand(.018,.145);
  if(Math.abs(x)<4.6&&Math.abs(z)<1.3)continue;
  rock(world,pick([0xbd633d,0x8a4637,0xf2bf76,0xa95a3f]),x,.016,z,r*1.36,r*.72,r,r>.1)
 }
 for(let i=0;i<120;i++){
  const x=rand(-12,12),z=rand(-13,13);
  if(Math.abs(x)<4.8&&Math.abs(z)<3.4)continue;
  grass(x,z,rand(.38,1.25))
 }
 for(let [x,z,s] of [[-4.9,1,1],[4.83,1.48,.72],[2.29,2,.5],[-2.16,1.37,.48],[-5,-3,.8],[5,-3,1.2]])grass(x,z,s)
}
function grass(x,z,s){
 const g=group(world,x,0,z);
 for(let j=0;j<14;j++){
 const a=rand(0,tau),r=rand(.12,.5)*s,X=r*Math.sin(a),Z=r*Math.cos(a),h=rand(.15,.62)*s;
 tri(g,pick([0xe79025,0xfbce44,0x9c632b,0x9a8724]),[X*.17-.055,0,Z*.22],[X,h,Z],[X*.17+.055,0,Z*.22]);
 path(g,[[X*.17-.055,0,Z*.22],[X,h,Z]],0x543126)
 }
}

const timber=[0xb66939,0xd28444,0xc47546,0x9b5132,0xde9452],steel=0x475267,black=0x282334;
function plank(g,x,y,z,w,h,d,c=pick(timber),detail=6){
 box(g,c,x,y,z,w,h,d);
 for(let i=0;i<detail;i++){
 const u=x+rand(-.48,.28)*w,v=y+rand(-.4,.4)*h,l=rand(.04,.22)*w,b=z+d/2+.003;
 tri(g,pick([0x6c3428,0x743827,0xf4b761]),[u,v,b],[u+l,v+rand(-.018,.018),b],[u+l*.18,v+rand(.005,.025),b])
 }
}
function fence(x,z,n,yaw=0){
 const g=group(world,x,0,z,yaw);
 for(let i=0;i<=n;i++){
 const X=i*2.45;
 box(g,0x794037,X,.89,0,.21,rand(1.74,2.14),.23,0,0,rand(-.08,.08));
 if(i!==n)for(let j=0;j<3;j++)plank(g,X+1.22,.42+.5*j,.11,2.46,.29,.105,undefined,2)
 }
}
function power(x,z,n,dx,dz){
 for(let i=0;i<n;i++){
 const X=x+i*dx,Z=z+i*dz,h=rand(5.3,6.7);
 cyl(world,0x683a32,X,h/2,Z,.13,h,7,.69);
 box(world,0x714337,X,h-.35,Z,2,.16,.17);
 bar(world,black,[X-.72,h-.4,Z],[X,h-1.1,Z],.04);
 bar(world,black,[X+.72,h-.4,Z],[X,h-1.1,Z],.04);
 for(let j of [-1,0,1]){
 const k=X+j*.77;cyl(world,black,k,h-.22,Z,.085,.34,7);
 if(i>0){
 let pts=[];
 for(let t=0;t<1.01;t+=1/20)pts.push([k-dx*(1-t),last*(1-t)+h*t-4*t*(1-t)*(1.1+j*.28),Z-dz*(1-t)]);
 path(world,pts,black);
 }
 }
 var last=h
 }
}
function barrel(g,x,z,c=0xce3e29){
 const a=group(g,x,0,z);
 cyl(a,c,0,.55,0,.42,1.1,14,1,0,0,false);
 for(let y of [.05,.31,.81,1.08])cyl(a,steel,0,y,0,.438,.058,14,1,0,0,false);
 cyl(a,0xfed479,0,.56,0,.425,.26,14,1,0,0,false);
 cyl(a,black,.15,1.11,.14,.076,.04);shade(a,0,0,1.6,1.6)
}
function crate(g,x,y,z,s=.92){
 const b=group(g,x,y,z,rand(-.14,.14));
 b.scale.setScalar(s);
 box(b,0x87432b,0,.44,0,.98,.88,.92);
 for(let j=0;j<4;j++)plank(b,0,.13+j*.205,.475,.95,.195,.05,undefined,2);
 for(const j of [-1,1])box(b,0xe3a151,j*.435,.46,.505,.11,.92,.075);
 box(b,0xf1ae50,0,.45,.54,.15,1.09,.072,0,0,-.77)
}
function shopSign(g,text,x,y,z,color,width){
 const a=group(g,x,y,z);a.rotation.z=text==='SHOP'?.06:-.065;
 for(let j of [-1,1])box(a,black,j*width*.34,-.53,-.1,.13,1.2,.12);
 box(a,black,0,0,0,width+.1,1.14,.18);
 box(a,color,0,0,.11,width,1.04,.08);
 box(a,0x321d2c,0,0,.17,width-.1,.94,.06);
 decal(a,label(text,text==='SELL'?'#baf650':'#ffe453',null,174),0,0,.21,width*.87,1.18);
 for(let j of [-1,1])for(let i=-1;i<=1;i++)rock(a,0xffeb83,j*(width/2-.16),i*.306,.22,.054,.053,.053,false)
}
function trailer(){
 const g=group(world,-7,0,-5.75,.39);
 shade(g,0,0,8,4.5);
 for(let x of [-1.86,1.76]){
 cyl(g,black,x,.55,1.09,.585,.46,12,1,PI/2);
 cyl(g,steel,x,.55,1.34,.34,.08,10,1,PI/2);
 cyl(g,black,x,.55,1.4,.15,.08,8,1,PI/2)
 }
 box(g,black,0,.74,0,6.18,.38,2.28);
 box(g,0x259895,0,1.27,0,6.03,1.02,2.38);
 box(g,0xf9dcab,0,2.34,0,6,1.43,2.37);
 box(g,0xf9dcab,0,3.13,0,5.84,.23,2.27);
 box(g,0xf45733,0,1.68,0,6.08,.17,2.41);
 box(g,0xffcc46,0,1.5,0,6.08,.14,2.41);
 for(let i=0;i<14;i++)path(g,[[-3,.97+i*.15,1.206],[3,.97+i*.15,1.206]],0x644336);
 box(g,0x322739,-1.99,1.87,1.22,1.21,2.29,.12);
 box(g,0x31918d,-1.99,1.86,1.31,1.07,2.17,.09);
 box(g,black,-1.99,2.35,1.37,.71,.72,.09);
 box(g,0xffc530,-1.59,1.64,1.37,.13,.07,.1);
 for(let j=0;j<3;j++)box(g,steel,-1.99,.13+j*.22,2.1-j*.25,1.46,.24,.34);
 box(g,black,.71,2.17,1.225,3.22,1.28,.12);
 for(let i=0;i<8;i++)cyl(g,pick([0xe96532,0x85cc47,0xe1b950]),rand(-.68,2.08),1.83,1.38,.09,.37,8,.74);
 box(g,0x924434,.7,1.56,1.48,3.68,.12,.73);
 for(let j=0;j<10;j++){
 const c=j%2?0xffb124:0xfff0b8;
 box(g,c,-1.1+j*.4,2.93,1.76,.402,.075,1.21,.22);
 box(g,c,-1.1+j*.4,2.69,2.34,.4,.24,.065)
 }
 shopSign(g,'SHOP',.66,3.93,.84,0xf98722,3.45);
 box(g,steel,-1.99,3.45,0,1.4,.49,.84);
 for(let j=0;j<6;j++)box(g,black,-2.47+j*.19,3.46,.44,.073,.31,.04);
 crate(g,2.87,0,1.56);crate(g,2.99,.85,1.44,.71);barrel(g,1.83,2.15);
 return g
}
function dealer(g){
 const a=group(g,0,1.17,1.49,-.08);a.scale.setScalar(1.06);
 box(a,0x512c4b,0,.32,0,.74,.68,.48);
 for(let j of [-1,1]){
  box(a,0xff7932,.235*j,.34,.214,.16,.67,.11,0,0,.1*j);
  bar(a,0xb35b3f,[j*.45,.48,0],[j*.64,.1,.41],.147);
  bar(a,0xe18449,[j*.64,.1,.41],[j*.25,.12,.64],.14);
  cyl(a,black,j*.44,.48,0,.19,.29,7,.93,0,j*.4)
 }
 box(a,0xda7a43,0,.97,0,.56,.62,.54);
 box(a,0x2f1c27,0,.78,.17,.55,.26,.3);
 box(a,0xffdb92,0,.836,.33,.24,.05,.025);
 for(let j of [-1,1])box(a,black,.16*j,1.05,.29,.29,.19,.13,0,0,j*.15);
 box(a,0xdb4936,0,1.26,0,.67,.16,.63);
 for(let i=0;i<5;i++)box(a,black,0,1.41,-.25+.12*i,.18,rand(.22,.52),.125,-.3);
}
function shack(){
 const g=group(world,7.25,0,-5.9,-.44);shade(g,0,0,8,6);
 box(g,0x88332c,0,1.63,-.2,5.44,3.26,2.6);
 for(let i=0;i<26;i++)box(g,pick([0xae3a29,0xbe3927,0xe05934,0xa93624]),-2.62+i*.209,1.63,1.13,.19,3.17,rand(.07,.16));
 box(g,black,0,1.91,1.21,3.71,1.9,.19);
 box(g,0x512b33,0,1.98,1.32,3.44,1.66,.05);
 for(let j of [-1,1]){
  box(g,0xc9823d,j*2.31,1.53,1.78,.21,3.06,.22);
  bar(g,0x8c4830,[j*2.31,2.13,1.78],[j*1.54,3.04,1.78],.154,true)
 }
 for(let j=0;j<4;j++)plank(g,0,.16+j*.29,1.55,4.43,.28,.42);
 box(g,0xf8b950,0,1.19,1.69,4.65,.14,.77);dealer(g);
 for(let j=0;j<23;j++)box(g,j%2?0x416270:0x3b475d,-2.86+j*.26,3.28,0,.273,j%2?.13:.2,4.65,.13);
 shopSign(g,'SELL',-.25,4.06,.84,0x93cb32,3.34);
 crate(g,-2.43,0,1.82);barrel(g,2.14,2.16,0x298b85);barrel(g,3.09,1.88);
 return g
}
function mill(x,z){
 const g=group(world,x,0,z,.34);g.scale.setScalar(.91);
 for(let i=0;i<4;i++){
 const b=group(g,0,0,0,i*PI/2);
 bar(b,steel,[-.8,0,.8],[-.19,6.67,.19],.102,true);
 for(let j=0;j<4;j++)bar(b,black,[-.79+j*.15,j*1.56,.79-j*.15],[.64-j*.15,(j+1)*1.56,.64-j*.15],.037,true)
 }
 box(g,0xb96532,0,5.28,0,1.33,.14,1.33);
 const a=group(g,0,6.44,.58);rotors.push(a);
 for(let i=0;i<12;i++){
 const b=group(a);b.rotation.z=i*tau/12;
 bar(b,black,[0,0,0],[0,1.75,0],.024);
 box(b,i%3?0xf1dcb3:0xe46141,0,1.37,0,.43,1.05,.047,.03,.48,-.07)
 }
 cyl(a,0xab3925,0,0,.07,.23,.5,9,1,PI/2);batch(a)
}
function bunting(x,y,z,X,Y,Z){
 const f=t=>[x+(X-x)*t,y+(Y-y)*t-4*t*(1-t)*.82,z+(Z-z)*t];
 const p=[];
 for(let i=0;i<23;i++){
 const a=f(i/23),b=f((i+.64)/23),v=f((i+.32)/23);v[1]-=.36;v[2]+=.11;p.push(a);
 tri(world,[0xd25232,0xffbf18,0x26a4ae,0xffefbe][i%4],a,b,v);path(world,[a,v,b])
 }
 path(world,[...p,f(1)])
}
function setup(){
 sky();ground();desert();
 trailer();shack();
 mill(-4.4,-16.3);
 fence(-4,-9.9,2);fence(2,-9.8,2);fence(-10,9,8);fence(10,9,6,PI/2);fence(-10,9,6,PI/2);
 power(-23,-16,5,11,1.75);power(10,-15,4,1,10);
 for(let j of [-1,1]){
 cactus(world,j*4.1,-5.45,1.2);cactus(world,j*8.7,2,1.34);cactus(world,j*5.5,7,1.24)
 }
 cactus(world,2.71,-8.72,1.14);
 bunting(-9.2,4.7,-6.1,-4.4,4.96,-16.3);
 bunting(0,5.86,-12.6,9.2,4.66,-6);
 for(let j of [-1,1])bar(world,black,[j*9.2,0,-6],[j*9.2,4.8,-6],.07);
 barrel(world,-5.86,-1.9,0x248b85);crate(world,5.76,0,-1.79);
 for(let j=0;j<6;j++){crate(world,-8.5+(j%3),Math.floor(j/3)*.85,6.82)}
 batch(far,false);batch(world);
}

// The town on the far side of the yard grows with the player's territory.
const town=[];
function skyline(){
 const base=group(outside,0,0,-14,0);
 for(let i=0;i<7;i++){
 const g=group(base);town.push(g);
 const X=[-7,7,-4,4,-9,9,0][i];
 const b=group(g,X,0,-10-(i%3)*2.3,rand(-.32,.32));
 const h=[4,4.4,5.2,5.8,6.7,7.2,6.4][i],w=i===6?4.1:2.78;
 const c=[0xc07449,0x478a93,0xe9953c,0x8f3d56,0x447a88,0x488896,0x543356][i];
 box(b,c,0,h/2,0,w,h,3.1);
 for(let y=1;y<h-.5;y+=1.1){
 box(b,0x34263a,0,y,1.584,w*.92,.73,.11);
 for(let j=-1;j<=1;j++)box(b,pick([0xfeba29,0x54cbd7,0x33526c,0xffdf75]),j*w*.29,y,1.666,w*.23,.57,.04);
 box(b,0x34304a,0,y,0,w+.18,.09,3.32)
 }
 box(b,black,0,h,0,w+.37,.29,3.37);
 box(b,c,.16,h+.38,0,w*.68,.57,2.51);
 cyl(b,black,.65,h+1.01,0,.06,1.92,7);
 rock(b,0xff4228,.65,h+1.98,0,.12,.12,.12,false);
 if(i>=2){
 for(let k=0;k<2;k++){
 const height=rand(h*.47,h*.99);
 box(g,pick([0x414e66,0x764456,0x537a93]),X+(k?3:-3),height/2,-16,2.87,height,3.7);
 }
 }
 if(i===6){
 const a=group(b,0,5.19,1.91);
 box(a,0xfaba2c,0,0,0,5.68,1.74,.21);
 box(a,black,0,0,.11,5.48,1.58,.11);
 decal(a,label('KUSH  HQ','#ffdb21',null,162),0,0,.2,5.05,1.91);
 for(let j of [-1,1])box(a,0xffbf29,j*2.52,0,.19,.08,1.16,.08)
 }
 batch(g)
 }
 const poles=group(base);
 for(let j of [-1,1]){
 const g=group(poles,j*4.55,0,-3.36,j*-.14);
 cyl(g,black,0,2.24,0,.08,4.48);
 box(g,0xffbc17,0,3.42,0,1.32,1.88,.12);
 box(g,0x272135,0,3.42,.08,1.18,1.72,.09);
 decal(g,label('KC','#ffdc26',null,151,220),0,3.42,.14,1.2,1.2)
 }
 batch(poles)
}
const garden=group(scene);
function planter(i,x,z,yaw,studio){
 const g=group(garden,x,0,z,yaw);
 shade(g,0,0,4.35,3.21);
 for(let j=0;j<4;j++){
 const b=group(g,0,0,0,j*PI/2),w=j%2?1.83:2.64,d=j%2?1.27:.91;
 if(studio){
 box(b,0xd8ffff,0,.47,d,w,.8,.114);
 box(b,0x067f82,0,.29,d+.06,w,.16,.03);
 }else for(let m=0;m<3;m++)plank(b,0,.19+m*.268,d,w,.255,.114,[0x99472b,0xba6133,0xdf8744][m],14);
 box(b,studio?0x57e6ce:0xf6ae54,0,.905,d,w+.06,.093,.195);
 for(let k of [-1,1]){
  const X=k*(w/2-.158);
  box(b,steel,X,.472,d+.08,.18,.875,.08);
  for(let y of [.158,.761])cyl(b,0xbac5bc,X,y,d+.135,.045,.04,6,1,PI/2)
 }
 }
 box(g,0x4a2727,0,.706,0,2.44,.246,1.76);
 for(let j=0;j<82;j++){
 const r=rand(.049,.154);
 rock(g,pick([0x6c3827,0x432231,0x7a4226,0x3b2222]),rand(-1.1,1.1),.834,rand(-.72,.72),r,r*.49,r,false)
 }
 box(g,black,0,.48,1.007,.78,.437,.087,0,0,-.026);
 decal(g,label(String(i+1).padStart(2,'0'),'#fff0c5',null,146,260),0,.489,1.059,.593,.465,0,0,-.026);
 batch(g);return g
}
const greens=[[0x14703a,0x52b42f,0x9de932,0xcafa31],[0x0d6247,0x20ae41,0x72e440,0xb1ed41],[0x355328,0x7c9822,0xc9c523,0xffdd47],[0x104849,0x208574,0x59c88b,0xaeffda],[0x362058,0x583780,0x985bc1,0xe79ff8],[0x4a4529,0x667518,0xadc832,0xffd833]];
const petals=[[0x91cc20,0xe7f443,0x5d9f22],[0xb756bc,0xea88e2,0x863ea2],[0xe28126,0xffea60,0xe45130],[0x36abba,0xe4fffc,0x3095af],[0xcf3866,0xffb9cd,0x972376],[0xdd8823,0xffec7b,0xffb91b]];
const tones=[0xf4df39,0x4188f4,0xe7304a,0xf2af6c,0xff67bd,0x51f6c3,0xff2680,0xdf4d27,0xc4c4ff,0xc8ef27,0x644389,0xff6955,0xff9958,0xf39fff,0x9de583,0x6460ff,0x28bc88,0xe71a60,0xf9b62c,0xf6e7fb,0x0ec2ff,0xba32fe,0x80faff,0xe5322d];
tones.forEach((tone,i)=>{
 const tint=(a,b,v)=>new T.Color(a).lerp(new T.Color(b),v).getHex();
 const base=[0x17652c,0x105c54,0x473054,0x5f551c,0x285456,0x252556][i%6];
 greens.push([base,tint(base,0x75bf32,.36),tint(0x73cf3a,tone,.36),tint(0xbbee34,tone,.74)]);
 petals.push([tone,tint(tone,0xfff4c4,.44),tint(tone,base,.68)])
});
[0xe87e33,0xb153e8,0xa2ee36,0x4240a1,0xff6362,0x65fadd].forEach((tone,i)=>{
 const blend=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f).getHex();
 petals.push([tone,blend(tone,0xffecaf,.42),blend(tone,0x221832,.69)]);
 const base=[0x4d6923,0x622185,0x388327,0x223261,0x9d324c,0x136d71][i];
 greens.push([blend(base,ink,.45),base,blend(base,tone,.47),tone])
});
function look(id){return strains[id].look??(id<6?id:(id*17+Math.floor(id/30)*7)%petals.length)}
function leaf(g,pos,angle,tilt,len,hue,level){
 const fan=group(g,...pos,angle);fan.rotation.order='YXZ';fan.rotation.x=tilt;fan.rotation.z=rand(-.19,.19);
 const colors=greens[hue];
 for(let i=-3;i<=3;i++){
 const a=i*(hue<6?.424:.37+.034*(hue%4)),l=len*(1-Math.abs(i)*.164),width=l*(hue<6?.165:.123+(hue%5)*.02);
 function pt(t,s,k=0){
 const w=s*width;
 return [Math.sin(a)*l*t+w*Math.cos(a),k-l*t*t*.23,Math.cos(a)*l*t-w*Math.sin(a)]
 }
 const root=pt(0,0),peak=pt(1,0),ridge=pt(.52,0,l*.026);
 for(let j of [-1,1]){
 const c=colors[Math.min(3,level+(j>0?1:0))],outline=[root];
 for(let k=1;k<=6;k++){
 const t=k/7,wt=Math.sin(t*PI)**.8;
 outline.push(pt(t,j*wt),pt(t-.021,j*wt*.65))
 }
 outline.push(peak);
 for(let k=1;k<outline.length;k++)tri(fan,c,ridge,outline[k-1],outline[k]);
 path(fan,outline,0x152123)
 }
 path(fan,[root,ridge,peak],level===0?0x254128:0x435320)
 }
}
function bud(g,x,y,z,hue,s){
 const a=group(g,x,y,z,rand(-.3,.3));a.scale.setScalar(.91*s);
 const c=petals[hue];
 if(hue>=6){const width=.86+.065*(hue%5);a.scale.multiply(new V(width,.86+.09*(hue%4),width))}
 rock(a,c[2],0,.06,0,.157,.28,.157);
 for(let i=0;i<7;i++){
 const j=group(a,0,0,0,i*tau/7);
 tri(j,c[0],[-.063,-.13,.085],[.037,.132,.235],[.053,-.111,.096]);
 path(j,[[-.063,-.13,.085],[.037,.132,.235],[.053,-.111,.096]],0x233319)
 }
 for(let i=0;i<11;i++){
 const t=i*2.4,r=.127-i*.006,X=r*Math.sin(t),Z=r*Math.cos(t),Y=i*.036-.094;
 rock(a,c[i%3],X,Y,Z,.083,.108,.08,false);
 path(a,[[X*1.42,Y,Z*1.42],[X*1.69,Y+.079,Z*1.69],[X*1.34,Y+.12,Z*1.34]],0xff7723)
 }
}
// Each fruit is a separate mesh on a real branch. Scissors detach these same meshes.
const tips=[[0,2.23,.28],[.42,1.56,-1.01],[-.93,1.36,.52],[.8,.92,.86],
 [-.84,.81,-.84],[.92,1.34,-.42],[-.39,1.88,-.67],[0,.74,1.18],[-.21,.76,-1.18],[.36,1.9,.69]];
function plantModel(hue){
 const g=new T.Group(),type=hue-30;
 const proportions=[[1.06,.77],[.7,1.11],[1.12,.84],[.97,1.03],[.96,1],[1.04,.92]][type]||[1,1];
 cyl(g,0x52842c,0,1.068,0,.064,2.14,7,.39);
 for(let j=0;j<4;j++){
 const n=j===3?4:6;
 for(let k=0;k<n;k++){
 const t=k*tau/n+j*2.12+rand(-.14,.14),r=rand(.86,1.04)*(.68-j*.14),x=r*Math.sin(t),z=r*Math.cos(t),y=.55+j*.395+rand(-.095,.095);
 bar(g,0x609222,[0,y-.41,0],[x,y,z],.032);
 const tilt=[j===3?.22:-.39,-1.02+j*.115,.04,1.06,j%2?-.94:.33,-.36][type]??rand(.12,.64)-j*.125;
 const length=[.81,.77,j%2?.59:1.05,1.09,.72+(k%2)*.34,.82][type]??.94-j*.113;
 leaf(g,[x,y,z],t,tilt,length,hue,j===0?0:j===3?2:1);
 if(type===0||type===4)leaf(g,[x,y,z],t+.36,tilt-.23,length*.85,hue,2);
 if(j<3){
 const end=[x*1.12,y+.28,z*1.12];
 bar(g,0x5c8336,[x,y,z],end,.023);
 leaf(g,end,t+rand(-1,1),rand(-1.54,-1.1),.586,hue,1);
 
 }
 }
 }
 if(type===5){
 for(let i=0;i<12;i++){
 const t=i*PI/6,p=[.7*Math.sin(t),2,.7*Math.cos(t)];
 bar(g,0x238d7a,[0,1.31,0],p,.035);leaf(g,p,t,-.47,.62,hue,2)
 }
 }else for(let i=0;i<5;i++)leaf(g,[0,2,0],i*1.256,type===1?-1.31:-.59,type===1?.91:.53,hue,2);
 for(const [x,y,z] of tips)bar(g,0x6d9d32,[0,y-.42,0],[x,y-.03,z],.028);
 batch(g);
 const model=new T.Group();model.scale.set(proportions[0],proportions[1],proportions[0]);
 for(let mesh of [...g.children])if(mesh.isMesh||mesh.isLineSegments)model.add(mesh);
 tips.forEach(([x,y,z],i)=>{
 const fruit=group(model,x,y,z);fruit.name='bud'+i;bud(fruit,0,0,0,hue,i===0?1.48:1.21);batch(fruit);
 for(const o of [...fruit.children])if(!o.isMesh&&!o.isLineSegments)o.removeFromParent()
 });
 return model
}
const models=[];
const rooms=[],grids=[],fans=[];
// Continue the shell above the modelled walls for tall screens and distant views.
// A tiled surface keeps the extra masonry to three planes per room.
const upperWall=texture(768,768,(c,w,h)=>{
 c.fillStyle='#292236';c.fillRect(0,0,w,h);
 for(let j=0;j<16;j++)for(let k=-1;k<8;k++){
 const x=k*96+(j%2)*48,y=j*48;
 c.fillStyle=['#51455d','#574d65','#60536a','#473d54'][(k+1+j*3+j*k)%4];
 c.fillRect(x+1,y+1,94,46);
 c.fillStyle='#ffffff0c';c.fillRect(x+1,y+1,94,3)
 }
 for(const y of [0,384]){
 c.fillStyle='#1c1729';c.fillRect(0,y,w,29);
 c.fillStyle='#40364a';c.fillRect(0,y+3,w,12);
 c.fillStyle='#726375';c.fillRect(0,y+3,w,3);
 for(let x=36;x<w;x+=192){c.fillStyle='#978284';c.fillRect(x,y+8,5,5)}
 }
});
upperWall.wrapS=upperWall.wrapT=T.RepeatWrapping;upperWall.repeat.set(20,8);
const brickMaterial=new T.MeshLambertMaterial({map:upperWall});
// One fixed instrument per room shell. Redraw its face only when the live circuit changes.
function makeMeter(back,width){
 const mount=group(back,0,2.62,0),body=group(mount,0,0,.61);
 mount.scale.setScalar(width/18);
 // Solid recessed backing spans the wall plane and clears the horizontal conduit.
 box(mount,0x263342,0,0,.19,4.48,1.67,.54);
 for(const side of [-1,1]){
 box(mount,0x526171,side*2.19,0,.17,.27,1.49,.52);
 box(body,0xf7a435,side*2.22,0,0,.18,1.26,.35);
 for(const y of [-.5,.5])cyl(body,0x34283c,side*2.22,y,.2,.058,.06,8,1,PI/2)
 }
 box(body,0x181420,0,0,0,4.39,1.63,.38);
 box(body,0x718294,0,0,.2,4.23,1.47,.044);
 batch(mount,false);
 const map=texture(840,280,()=>{}),face=decal(body,map,0,0,.23,4.14,1.38);
 face.material.transparent=false;face.material.depthWrite=true;
 return {mount,face,map,width}
}
function refreshMeter(m,side){
 const r=Rig.get(),draw=Rig.load(r),limit=Rig.power(r),tint=Rig.profile(r).tint;
 m.mount.position.x=side*m.width*.302;
 m.mount.position.y=side?4.12+Math.max(0,m.width-24)*.16:2.62;

 m.mount.scale.setScalar(side?m.width/20:1);
 if(draw===m.draw&&limit===m.limit&&tint===m.tint)return;
 Object.assign(m,{draw,limit,tint});
 const c=m.map.image.getContext('2d'),full=draw>=limit;
 c.fillStyle='#141327';c.fillRect(0,0,840,280);
 c.fillStyle=full?'#ff9b35':'#ffe139';
 c.beginPath();c.moveTo(108,24);c.lineTo(195,24);c.lineTo(128,110);c.lineTo(184,110);
 c.lineTo(51,251);c.lineTo(89,153);c.lineTo(30,153);c.fill();
 c.textAlign='left';c.font='95px Bangers';c.fillText('POWER',200,129,190);
 c.fillStyle='#fff9da';c.font='185px Bangers';c.textAlign='center';c.fillText(draw+' / '+limit,615,166,380);
 const lit=full?12:draw?Math.max(1,Math.min(11,Math.round(draw/limit*12))):0;
 for(let j=0;j<12;j++){
 c.fillStyle=j>=lit?'#40384f':full?'#ff9b35':'#'+tint.toString(16).padStart(6,'0');
 c.fillRect(209+j*50,204,42,39)
 }
 m.map.needsUpdate=true
}
function onMeter(x,y){
 const meter=rooms[shellId]?.userData.meter;
 if(!meter||deposit||inspect||Build.active)return false;
 ray.setFromCamera(new T.Vector2(x/viewW*2-1,1-y/viewH*2),camera);
 return ray.intersectObject(meter.face,false).length>0
}
function meterCenter(){
 const meter=rooms[shellId].userData.meter;
 return {...project(meter.face,0,0,0),draw:meter.draw,limit:meter.limit}
}
function interior(id,cols,rows,studio=false){
 const root=group(scene),g=group(root),W=cols*3+6,D=rows*2.85+5,H=8+rows*.4;
 if(id===0&&rows===3)g.position.z=1.425;
 const back=group(g,0,0,-D/2),accent=[0x19abaa,0xe65533,0xffad14,0x3fefdb][id];
 const slab=texture(1024,1024,(c,w,h)=>{
 if(studio){
 c.fillStyle='#caebec';c.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=128){
 c.fillStyle=(x+y)%256?'#99cdd7':'#abdce0';c.fillRect(x+2,y+2,124,124);
 c.fillStyle='#f4ffff';c.fillRect(x+6,y+6,116,3)
 }
 return
 }
 c.fillStyle=['#996448','#766771','#52617a','#338999'][id];c.fillRect(0,0,w,h);
 for(let i=0;i<5400;i++){
 c.fillStyle=pick(['#d9bca220','#281e4426','#20122e12']);
 c.fillRect(rand(0,w),rand(0,h),rand(1,10),rand(1,4))
 }
 for(let x=0;x<w;x+=256)for(let y=0;y<h;y+=256){
 c.lineWidth=4;c.strokeStyle='#3b324a';c.strokeRect(x,y,256,256);c.lineWidth=2;c.strokeStyle='#b599a5';c.strokeRect(x+4,y+4,249,249);
 c.fillStyle=pick(['#ffe5cb0b','#2614441a']);c.fillRect(x,y,256,256);
 c.beginPath();c.moveTo(x,y);for(let j=1;j<5;j++)c.lineTo(x+j*14,y+j*11+rand(-14,14));c.strokeStyle='#453349';c.stroke()
 }
 });
 slab.wrapS=slab.wrapT=T.RepeatWrapping;slab.repeat.set(18,18);
 const floor=new T.Mesh(new T.PlaneGeometry(174,174),new T.MeshLambertMaterial({map:slab}));floor.rotation.x=-PI/2;floor.receiveShadow=true;root.add(floor);
 for(let i=-1;i<=1;i++){
 const b=i===0?back:group(g,i*W/2,0,0,-i*PI/2),width=i?D+8:W+12;
 if(studio){
 // Daylit conservatory, with glazed bays and continuous enamel skirting.
 box(b,0xc7ecf0,0,38,-.22,200,80,.34);
 box(b,0x08606c,0,.89,.02,width,1.78,.12);
 for(let j=-Math.ceil(width/6);j<=width/6;j++){
 const x=j*3;
 box(b,0x347786,x,5.85,0,2.98,8.15,.12);
 for(let k=0;k<3;k++){
 const y=3.08+k*2.66;
 box(b,[0x89dcda,0x5bc6f3,0x38a3da][k],x,y,.08,2.8,2.48,.07);
 tri(b,0xd5ffff,[x-1.39,y-1.21,.12],[x-.4,y+1.22,.12],[x-1.39,y+1.22,.12]);
 }
 box(b,0xebffff,x-1.5,5,.13,.16,10,.24);
 box(b,0x0e938e,x,.85,.1,2.8,1.38,.12)
 }
 for(const y of [.14,1.78,4.42,7.08,9.74])box(b,0xdcffff,0,y,.18,width,.15,.21);
 continue
 }
 const upper=new T.Mesh(planes,brickMaterial);
 upper.scale.set(200,80,1);upper.position.set(0,39.9,-.42);b.add(upper);
 box(b,0x292337,0,H+.18,.065,width,.46,.23);
 box(b,0x665565,0,H+.34,.19,width,.07,.07);
 box(b,0x272336,0,H/2,-.22,width,H,.33);
 for(let j=0;j<H/.58;j++)for(let k=0;k<width/1.28;k++){
 const X=k*1.28-width/2+(j%2)*.64;
 const color=j<3?pick([0x265269,0x20465e,0x245772]):pick([0x625773,0x6a627e,0x807184,0x746b80,0x514961]);
 box(b,color,X,j*.58+.29,-.009,1.26,.555,.092,0,0,0,false);
 if(rand()<.29)path(b,[[X-.21,j*.58+.55,.042],[X-.1,j*.58+.32,.042],[X-.24,j*.58+.1,.042]],0x39354c)
 }
 for(const y of [.15,1.78,5.65])box(b,y===1.78?accent:black,0,y,.09,width,.14,.16);
 for(let j=0;j<2;j++){
 const y=3.91+j*.29;
 bar(b,j?0xcd6038:steel,[-width/2,y,.26],[width/2,y,.26],.116);
 for(let u=-width/2;u<width/2;u+=2.2)cyl(b,black,u,y,.26,.146,.095,9,1,0,PI/2)
 }
 }
 for(let side of [-1,1]){
 if(!studio){
 const x=side*(W/2-1.55);
 for(let j=0;j<2;j++){
 const X=x+side*(j*.42-.15);
 cyl(back,j?0xca6333:0x9a91a0,X,2.5,.33,.15,5,10);
 for(let y of [.42,2.22,3.86])cyl(back,black,X,y,.33,.181,.15,10)
 }
 const frame=group(back,side*W*.211,3.11,.18);
 box(frame,black,0,0,0,2.91,1.33,.27);
 for(let i=-1;i<=1;i++){
 box(frame,0x55c9f5,i*.88,0,.12,.8,1,.08);
 tri(frame,0xbbfaff,[i*.88-.39,-.48,.17],[i*.88+.23,.49,.17],[i*.88-.39,.49,.17]);
 }
 for(let v of [-.27,.26])box(frame,steel,0,v,.21,2.81,.055,.08);
 box(frame,0xbca39d,0,-.66,.19,3.12,.144,.49);
 }
 const rack=group(root),a=group(rack,0,0,-.38);
 (root.userData.furnish??={})[side<0?'suppliesL':'suppliesR']=rack;
 for(let k=0;k<3;k++){
 box(a,studio?0xe6fff6:0xb68854,0,.19+.79*k,.38,3.4,.1,.74);
 for(let j=0;j<5;j++){
 let X=-1.33+j*.65;
 if(j%2===0&&k!==2)crate(a,X,.25+.79*k,.4,.63);
 else{
 const h=rand(.26,.54);cyl(a,pick([0xeba431,0x25928a,0x9954b6,0xe6523a]),X,.24+.79*k+h/2,.4,.175,h,9);
 cyl(a,black,X,.25+.79*k+h,.4,.134,.096,8);cyl(a,0xfde3b8,X,.26+.79*k+h/2,.4,.178,.117,9)
 }
 }
 }
 for(let j of [-1,1])box(a,steel,j*1.58,1,.74,.11,2.07,.12);
 batch(rack,false)
 }
  if(id===0&&!studio){
 const bed=root.userData.furnish.bed=group(root);
 box(bed,0x984832,0,.31,0,2.31,.45,4.38);
 box(bed,0x913622,0,.89,-2.21,2.38,1.7,.16);
 box(bed,0xffdfbd,0,.7,0,2.22,.36,4.27);
 box(bed,0xf8efdd,0,1.01,-1.47,1.75,.3,.86,.16,-.09);
 box(bed,0x168d9f,0,.928,.616,2.29,.22,3.19);
 box(bed,0x164c6e,0,1.04,-.74,2.35,.16,.57);
 for(let k=-1;k<2;k++)box(bed,0x8ccbc3,0,1.045,.24+k*.33,2.3,.035,.126);
 batch(bed,false);
 const rug=group(g,0,0,0);
 box(rug,0x964754,0,.004,0,12.48,.009,6.18,0,0,0,false);
 for(const s of [-1,1])box(rug,0xf2a454,0,.013,2.994*s,12.25,.008,.068);
 const desk=root.userData.furnish.office=group(root);
 box(desk,0xeaa456,0,1.34,0,3.23,.138,1.51);
 for(let u of [-1,1])box(desk,0x573341,u*1.38,.674,0,.16,1.348,1.3);
 box(desk,black,0,1.73,-.32,.21,.63,.22);
 box(desk,black,0,2.22,-.36,2.24,1.27,.17);
 box(desk,0x3f598f,0,2.22,-.27,2.08,1.13,.02);
 decal(desk,label('K C','#86f1df',null,147,412),0,2.22,-.25,1.55,1.12);
 box(desk,0x2d2939,0,1.44,.28,1.51,.063,.433);
 for(let i=0;i<9;i++)box(desk,0xcccad6,-.6+i*.15,1.48,.28,.111,.03,.359);
 batch(desk,false);
 const stool=root.userData.furnish.stool=group(root);
 cyl(stool,0xf8ac2c,0,.56,0,.518,.21);
 cyl(stool,black,0,.27,0,.127,.54);batch(stool,false);
 }else if(studio){
 const w=cols*3+.4,d=rows*2.85+.44;
 box(g,0x10737b,0,.006,0,w,.012,d,0,0,0,false);
 for(const side of [-1,1]){
 box(g,0x86fff0,side*(w/2-.1),.016,0,.08,.008,d);
 for(let j=0;j<rows;j++)box(g,0xd5ffff,side*(w/2-.24),.017,(j-(rows-1)/2)*2.85,.12,.01,1.3);
 const unit=group(g,side*(W/2-1.14),0,-1);
 box(unit,0x114357,0,1.52,0,1.48,3.04,1.35);
 for(let j=0;j<2;j++){
 cyl(unit,0xaef4f4,0,1.48,j*1.58,.66,2.83,12);
 for(const y of [.16,.62,2.6,2.91])cyl(unit,0x168b8a,0,y,j*1.58,.69,.17,12)
 }
 box(unit,0x06344d,0,1.84,2.25,.94,.94,.15);
 for(let j=0;j<5;j++)box(unit,0x6fffdc,0,1.55+j*.14,2.34,.68,.065,.04)
 }
 if(id===0){
 box(back,0x104956,0,5.55,.27,6.88,1.34,.24);
 decal(back,label('GREENHOUSE','#8affda',null,151,920),0,5.54,.4,6.58,1.21)
 }
 }else{
const pipes=group(g,-W/2+1.43,0,-1.89);
 cyl(pipes,0xc2b9b4,0,1.57,0,.84,3.14,14);
 for(let y of [.16,1.17,2.58,3.07])cyl(pipes,steel,0,y,0,.866,.135,14);
 cyl(pipes,0x514d61,0,3.5,0,.29,1,10);
 bar(pipes,steel,[0,3.98,0],[0,3.98,-3.2],.29);
 box(pipes,0xc74826,0,2.1,.85,.66,.69,.1);
 decal(pipes,label('HOT','#ffda21',null,159,344),0,2.1,.909,.58,.35);
 shade(pipes,0,0,3.3,3);
 const stairs=group(g,W/2-1.26,0,3);
 for(let k=0;k<12;k++){
 const y=k*.36,z=-k*.52;
 box(stairs,0xa34e32,0,y+.12,z,2.21,.32,.54);box(stairs,0xe9a159,0,y+.31,z,2.26,.103,.6);
 if(k%3===0)box(stairs,steel,-1,y+.84,z,.092,1.21,.092)
 }
 bar(stairs,0xd88539,[-1,1.4,0],[-1,5.38,-5.72],.092);
 }
 for(let side of [-1,1]){
 const x=side*(W*.196),lamp=group(back);
 (root.userData.lamps??=[]).push(lamp);
 if(studio){
 box(lamp,0x0b716c,x,4.39,.37,3.5,.44,.47);
 box(lamp,0xf6ffff,x,4.31,.62,3.22,.18,.08);batch(lamp,false);continue
 }
 bar(lamp,black,[x,2.84,2],[x,7,2],.04);
 cyl(lamp,0x272434,x,3.34,2,.41,.35,12,.39);
 cyl(lamp,0xffe664,x,3.15,2,.39,.06,12);
 const glow=texture(128,128,c=>{
 const r=c.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#ffeca5c9');r.addColorStop(1,'#ff924000');c.fillStyle=r;c.fillRect(0,0,128,128)
 });
 const light=decal(lamp,glow,x,3.09,2.11,2.3,1.75);light.material.blending=T.AdditiveBlending;
 const points=[];for(let j=0;j<=20;j++)points.push([x*j/20,4.32-1.06*j/20-.62*Math.sin(j*PI/20),.42+1.58*j/20]);path(lamp,points,black);batch(lamp,false)

 }
 root.userData.meter=makeMeter(back,W);
 
 if(!studio){
 const fan=group(back,-W*.383,2.43,.77);
 cyl(fan,black,0,0,0,.78,.23,16,1,PI/2);
 const rotor=group(fan,0,0,.14);fans.push(rotor);
 for(let j=0;j<5;j++){const f=group(rotor);f.rotation.z=j*tau/5;box(f,0x669698,.12,.38,0,.31,.53,.04,0,.17,.39)}
 cyl(rotor,steel,0,0,.1,.175,.15,9,1,PI/2);batch(rotor);
 for(let j=0;j<7;j++)box(fan,0x221d32,0,(j-3)*.19,.31,1.36,.029,.025);
 for(let side of [-1,1]){
 barrel(g,side*(W/2-1.26),D/2+.81,accent);
 crate(g,side*(W/2-2),0,D/2+1.93);
 }
 if(id===1){
 for(let i=0;i<4;i++){
 const y=.32+i*.5;
 cyl(g,black,-W/2+1.77,y,1.31,.81,.46,14);cyl(g,steel,-W/2+1.77,y+.19,1.31,.49,.12,14)
 }
 }
 if(id>=2)for(const j of [-1,1])for(let k=0;k<5;k++){
 const x=j*(W/2-1.58),z=-D/2+2+k*3;
 box(g,accent,x,2.68,z,.3,5.36,.3);
 for(let h=0;h<3;h++)crate(g,x,h*1.27,z+1.14,1.43)
 }
 }
 batch(g,false);
 const mat=new T.Mesh(planes,new T.MeshBasicMaterial());
 mat.rotation.x=-PI/2;mat.position.y=.023;mat.scale.set(cols*3+.35,rows*2.85+.3,1);
 mat.position.z=g.position.z;root.add(mat);root.userData.mat=mat;
 return root
}
function tile(active){
 return texture(256,216,(c,w,h)=>{
 c.fillStyle=active?'#ffdd2747':'#1b152950';c.fillRect(5,5,w-10,h-10);
 c.setLineDash(active?[]:[20,12]);c.lineWidth=active?7:4;c.strokeStyle=active?'#ffda1c':'#fce9d391';c.strokeRect(5,5,w-10,h-10);
 if(!active){
 c.setLineDash([]);c.fillStyle='#181127bb';c.strokeStyle='#fff4c0';c.lineWidth=5;c.beginPath();c.arc(128,108,34,0,tau);c.fill();c.stroke();
 c.lineWidth=9;c.beginPath();c.moveTo(109,108);c.lineTo(147,108);c.moveTo(128,89);c.lineTo(128,127);c.stroke()
 }
 })
}
const emptyTile=tile(false),selectedTile=tile(true);
const glow=texture(96,96,c=>{
 c.beginPath();c.moveTo(48,0);for(let i=0;i<4;i++){c.quadraticCurveTo(49,48,96,48);c.translate(48,48);c.rotate(PI/2);c.translate(-48,-48)}c.fillStyle='#fff397';c.fill()
});
const stars=new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,fog:false});
const bareSocket=texture(256,216,(c,w,h)=>{
 c.setLineDash([16,15]);c.strokeStyle='#ffe3b675';c.lineWidth=4;c.strokeRect(10,8,w-20,h-16);
 c.setLineDash([]);c.fillStyle='#201c2eba';c.beginPath();c.roundRect(72,81,112,54,10);c.fill();
 c.font='38px Bangers';c.fillStyle='#ffd333';c.textAlign='center';c.fillText('$60',128,121)
});
let hardware;
function toolsAt(c,i,t){
 const r=Rig.get(),rack=Rig.rack(i),equipped=Rig.installed(i)||Build.pending(i);
 const key=!equipped?'bare':(rack?i===rack.left?'left':'right':'soil')+'_'+(r.light>0)+'_'+(r.uv||0)+'_'+(r.spot===i)+'_'+!!rack?.pump;
 if(c.key!==key){
 c.key=key;c.tools?.removeFromParent();c.tools=group(c.root);
 c.pad.material.map=equipped||state.tour===1?emptyTile:bareSocket;
 if(equipped){
 hardware??=new Map();
 if(!hardware.has(key)){
 const g=new T.Group(),accent=Rig.profile(r).tint;
 const w=r.light>0?2.24:1.46;
 for(const side of [-1,1]){
 bar(g,0x474256,[side*.97,.2,-.77],[side*.97,3.04,-.77],.04);
 bar(g,ink,[side*.97,3.04,-.77],[side*w*.42,3.04,-.54],.05)
 }
 box(g,ink,0,3.04,-.57,w,.17,.45);
 box(g,accent,0,3.05,-.57,w-.13,.11,.46);
 for(const z of [-.72,-.55,-.38])box(g,z===-.55?0xfde9ff:accent,0,2.942,z,w-.1,.069,.115);
 for(const x of [-.39,0,.39])box(g,accent,x*w,3.044,-.328,w*.2,.06,.025);
 if(r.spot===i){
 cyl(g,ink,.84,2.8,-.41,.233,.32,8,.73,0,-.3);
 cyl(g,0xffda44,.81,2.645,-.4,.23,.06,8)
 }
 if(rack){
 box(g,0x224359,0,.33,0,2.38,.63,1.92);
 box(g,0x6d9bab,0,.63,0,2.47,.124,1.99);
 box(g,0x199fba,0,.713,0,2.21,.064,1.67);
 cyl(g,ink,0,.756,0,.52,.125,12);
 cyl(g,0x486e7e,0,.82,0,.403,.041,12);
 for(const z of [-.61,.71])bar(g,0x5edcf3,[i===rack.left?0:-1.5,.444,z],[i===rack.left?1.5:0,.444,z],.121);
 for(const x of [-1,1])box(g,0x53e5ff,x,.365,.975,.17,.48,.073);
 if(i===rack.left){
 cyl(g,0x202c45,1.5,.778,.12,.32,1.41,10);
 for(const y of [.12,1.45])cyl(g,accent,1.5,y,.12,.37,.111,10);
 if(rack.pump)box(g,0x99ee2a,1.5,1.66,.12,.44,.28,.52)
 }
 }
 batch(g);hardware.set(key,g)
 }
 c.tools.add(hardware.get(key).clone());
 if(rack){
 c.fluid=group(c.tools);
 box(c.fluid,0x4cfff4,0,.777,.66,1.98,.038,.121);batch(c.fluid,false);
 if(i===rack.left){
 c.gauge=group(c.tools,1.5,.22,.445);
 box(c.gauge,0x67edf9,0,.56,0,.27,1.12,.07);batch(c.gauge,false)
 }
 }
 }
 }
 if(!equipped)c.pad.material.map=state.tour===1?emptyTile:bareSocket;
 if(rack){
 c.fluid.position.y=.025*Math.sin(3*t+i);c.fluid.visible=rack.tank>0||rack.pump;
 if(i===rack.left)c.gauge.scale.y=rack.pump?1:Math.max(.01,rack.tank/4)
 }
 c.tools.visible=equipped;
 c.pad.visible=!equipped;
 c.planterBox.visible=equipped&&!rack;
 return equipped
}

const uvGlow=texture(128,64,(c,w,h)=>{
 const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,h/2);
 g.addColorStop(0,'#fff');g.addColorStop(1,'#ffffff00');
 c.fillStyle=g;c.scale(2,1);c.translate(-w/4,0);c.fillRect(0,0,w,h)
});
const dryBadge=new T.SpriteMaterial({transparent:true,depthWrite:false,depthTest:false,fog:false,map:texture(128,128,c=>{
 c.beginPath();c.arc(64,64,57,0,tau);c.fillStyle='#1a1830';c.fill();c.strokeStyle='#fff2bc';c.lineWidth=6;c.stroke();
 c.beginPath();c.moveTo(64,19);c.bezierCurveTo(60,34,30,58,33,76);c.bezierCurveTo(37,117,96,114,96,74);c.bezierCurveTo(96,58,70,30,64,19);c.fillStyle='#30caff';c.fill();
 c.fillStyle='white';c.beginPath();c.ellipse(50,70,6,12,.42,0,tau);c.fill()
})});
const feedBadges=['+','✓'].map((symbol,i)=>new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,map:texture(96,96,c=>{
 c.beginPath();c.arc(48,48,43,0,tau);c.fillStyle=i?'#c6a2ff':'#fff4fb';c.fill();
 c.lineWidth=7;c.strokeStyle='#231e39';c.stroke();c.fillStyle='#241835';
 c.textAlign='center';c.textBaseline='middle';c.font='bold 70px Arial';c.fillText(symbol,48,50)
})}));
const wetSoil=paint.clone();
wetSoil.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 earth;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n earth=position;');
 shader.fragmentShader='varying vec3 earth;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(earth.y>.79 && abs(earth.x)<1.20 && abs(earth.z)<.86 && diffuseColor.r<.33)diffuseColor.rgb*=vec3(.21,.29,.48);')
};
function makeGrid(site,studio){
 const cells=[];
 for(let i=0;i<site.cols*site.rows;i++){
 const x=(i%site.cols-(site.cols-1)/2)*3,z=(Math.floor(i/site.cols)-(site.rows-1)/2)*2.85;
 const root=group(garden,x,0,z);
 const pad=decal(root,emptyTile,0,.026,0,2.55,2.11,-PI/2);
 const ring=decal(root,selectedTile,0,.045,0,2.9,2.64,-PI/2);
 const drop=new T.Sprite(dryBadge);drop.renderOrder=15;drop.position.set(-.78,1.39,.44);root.add(drop);
 const feedMark=new T.Sprite(feedBadges[0]);root.add(feedMark);
 feedMark.position.set(.74,1.33,.48);feedMark.renderOrder=16;feedMark.visible=false;
 const planterBox=planter(i,0,0,0,studio);root.add(planterBox);planterBox.scale.set(.86,.81,.88);
 const plant=group(root,0,.69,0),spark=new T.Sprite(stars);root.add(spark);
 const rail=group(root);
 const glow=new T.Mesh(planes,new T.MeshBasicMaterial({transparent:true,opacity:.24,blending:T.AdditiveBlending,depthWrite:false,map:uvGlow}));
 glow.scale.set(3.2,1.45,1);glow.position.set(0,2.75,-.24);root.add(glow);
 box(rail,ink,0,.063,-.95,2.47,.096,.22);
 box(rail,0xc55aff,0,.123,-.95,2.29,.07,.18);
 for(const x of [-1,0,1])box(rail,0xffcaff,x*.78,.165,-.95,.62,.024,.12);
 batch(rail,false);
 cells.push({root,drop,feedMark,soil:planterBox.children.find(q=>q.isMesh&&q.geometry!==planes),pad,ring,planterBox,plant,spark,rail,glow})
 }
 return cells
}
function simplePlant(hue){
 const g=new T.Group();
 for(let k=0;k<4;k++){
 const y=.56+k*.46,w=1.26-k*.23;
 cyl(g,greens[hue][Math.min(2,k)],0,y,0,w,.92,7,.24);
 for(let j=0;j<6;j++){
 const a=j*tau/6+k;
 const x=w*Math.sin(a),z=w*Math.cos(a);
 tri(g,greens[hue][2],[x*.24,y+.49,z*.24],[x*1.18,y-.18,z*1.18],[x*.64+.2,y+.04,z*.64]);
 if(k>0)rock(g,petals[hue][0],x*.78,y+.36,z*.78,.15,.26,.15,false)
 }
 }
 bud(g,0,2.18,0,hue,1.25);batch(g);return g
}
let area=-1,cells=[],viewW,viewH,quality=1,zoom=1,panX=0,panZ=0,hover=-1;
let followPot=null;
function reset(){zoom=1;panX=0;panZ=0;hover=-1;followPot=null}
function focusPot(i){
 const p=Build.pose('p'+i),room=sites[state.site];
 followPot={x:p.x,z:p.z-(slots().length>room.rows*room.cols?1.425:0),zoom:Math.min(zoom,slots().length>20?.69:.92)}
}
let shellId=-1;
function location(id,site){
 const studio=Empire.licensed(),extended=slots().length>site.cols*site.rows;
 const style=id+(studio?4:0)+(extended?8:0);
 if(shellId===style)return;
 if(area>=0){rooms[shellId].visible=false;for(const c of cells)c.root.visible=false}
 area=id;reset();viewDesk(false);
 shellId=style;
 const rows=slots().length/site.cols;
 rooms[style]??=interior(id,site.cols,rows,studio);
 rooms[style].visible=true;
 cells=grids[style]??=makeGrid({...site,rows},studio);
 scene.background.set(id===3?0x163141:0x241f34);
 scene.fog=new T.FogExp2(id===3?0xffce97:0x352745,id===3?.006:.003);
 sun.position.set(-8,18,5);
 const range=10+site.cols;
 Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range});
 sun.shadow.camera.updateProjectionMatrix()
}
function resize(){
 viewW=innerWidth;viewH=innerHeight;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2200000/(viewW*viewH)))*quality);
 renderer.setSize(viewW,viewH,false);camera.aspect=viewW/viewH;
 camera.fov=Math.min(74,2*Math.atan(Math.tan(19*PI/180)*Math.max(1,(camera.aspect<.86?.87:1.49)/camera.aspect))*180/PI);camera.updateProjectionMatrix()
}
function project(g,x,y,z){
 const p=new V(x,y,z);g.localToWorld(p);p.project(camera);
 return {x:(p.x+1)*viewW/2,y:(1-p.y)*viewH/2,visible:p.z<1&&p.z>0}
}
const soilPlane=new T.Plane(new V(0,1,0),-.68),ray=new T.Raycaster(),groundPlane=new T.Plane(new V(0,1,0),0);
function hit(x,y,floorOnly=false){
 ray.setFromCamera(new T.Vector2(x/viewW*2-1,1-y/viewH*2),camera);
 const p=ray.ray.intersectPlane(groundPlane,new V());
 if(!p)return -1;
 // Give the soil of a back pot priority over foliage in front of it.
 if(!floorOnly){
 for(const [i,c] of cells.entries())if(c.drop.visible&&ray.intersectObject(c.drop,false).length)return i;
 if(Care.active)for(const [i,c] of cells.entries())if(c.feedMark.visible&&ray.intersectObject(c.feedMark,false).length)return i;
 const soil=ray.ray.intersectPlane(soilPlane,new V());
 if(soil)for(const [i,c] of cells.entries()){
 if(!Rig.installed(i))continue;
 const pos=c.root.position,side=Math.abs(Math.sin(c.root.rotation.y))>.5;
 if(Math.abs(soil.x-pos.x)<(side?.86:1.1)&&Math.abs(soil.z-pos.z)<(side?1.1:.86))return i
 }
 }
 for(let i=cells.length-1;i>=0;i--){
 const {root,plant}=cells[i],pos=root.position;
 if(!floorOnly&&plant.visible){
 const v=ray.ray.at((pos.z-camera.position.z)/ray.ray.direction.z,new V());
 if(Math.abs(v.x-pos.x)<.92*plant.scale.y&&v.y>.46&&v.y<.76+2.4*plant.scale.y)return i
 }
 const rotated=Math.abs(Math.sin(root.rotation.y))>.5;
 if(Math.abs(p.x-pos.x)<(rotated?1.13:1.34)&&Math.abs(p.z-pos.z)<(rotated?1.34:1.13))return i
 }
 return -1
}
// Shared inventory, physically presented in whichever property is open.
let vault,deposit=null,inspect=false;
// One draw per pile regardless of the number of bundles or buds.
function pileMesh(parent,model,transforms){
 const geo=model.children.find(o=>o.isMesh).geometry;
 const mesh=new T.InstancedMesh(geo,paint,transforms.length);
 transforms.forEach((p,i)=>{
 const [x,y,z,yaw,size=1,tilt=0,tint]=p;
 const m=new T.Object3D();
 m.position.set(x,y,z);m.rotation.set(tilt,yaw,tilt*.5);m.scale.setScalar(size);m.updateMatrix();
 mesh.setMatrixAt(i,m.matrix);if(tint)mesh.setColorAt(i,col(tint))
 });
 mesh.frustumCulled=false;mesh.count=0;parent.add(mesh);return mesh
}
// Sealed edges, a clear window and a solid nug inside, shared by the desk and shops.
const bagGlass=new T.MeshBasicMaterial({color:0xb8fcff,transparent:true,opacity:.16,depthWrite:false});
const bagPane=new T.PlaneGeometry(.51,.55).translate(0,.354,.185);
function baggie(stripe=0xffcd36,empty=false){
 const g=new T.Group();
 box(g,0x17404a,0,.36,-.14,.59,.69,.05);
 for(const side of [-1,1])box(g,0x91ddd9,.279*side,.35,0,.044,.64,.34);
 box(g,0x78acc2,0,.045,0,.61,.08,.34);
 box(g,0xc9f6ef,0,.708,0,.63,.12,.34);
 box(g,stripe,0,.68,.015,.65,.068,.36);
 if(!empty)bagFlower(g,stripe);
 for(const x of [-.212,.21])box(g,0xe1fcff,x,.47,.19,.019,.19,.012,0,0,-.27,false);
 batch(g,false);g.add(new T.Mesh(bagPane,bagGlass));return g
}
function bagFlower(g,color){
 rock(g,color,0,.27,.003,.233,.19,.15,false);
 rock(g,color,-.087,.344,.05,.14,.17,.116,false);
 rock(g,color,.078,.287,.092,.105,.135,.08,false);
 rock(g,color,.028,.462,.026,.123,.123,.125,false);
 for(const x of [-.116,.042,.135])rock(g,0xff9e30,x,.33+x,.154,.032,.054,.016,false);
}
const deskStep=1.7;
function stashModel(){
 const root=group(scene),desk=group(root),budModels=[];
 // Three separate tables within the previous saved footprint.
 for(let d of [-1,0,1]){
 const x=deskStep*d,g=group(desk,x,0,0),color=[0x238568,0x784599,0x225888][d+1];
 g.scale.x=.635;
 box(g,0x2e233a,0,.57,0,2.53,1.14,1.36);
 box(g,color,0,.66,.694,2.39,.83,.047);
 box(g,0xe2a959,0,1.11,0,2.49,.13,1.49);
 box(g,0x282136,0,1.194,0,2.38,.07,1.35);
 for(let j of [-1,1])box(g,steel,j*1.16,1.27,0,.06,.17,1.39);
 box(g,0x181423,0,.77,.742,1.85,.53,.086);
 const plaque=decal(g,label(['CASH','BUDS','POUCHES'][d+1],['#a4fc57','#ffde31','#8ff7f4'][d+1],'#181423',158,484),0,.77,.789,1.84,.53);
 plaque.material.transparent=false;plaque.material.depthWrite=true;
 for(let k of [-1,1])cyl(g,0xffc848,k*1.05,.64,.746,.066,.067,8,1,PI/2)
 }
 batch(desk,false);
 const note=new T.Group();
 box(note,0x88c45b,0,0,0,.625,.117,.333);
 box(note,0x164e3c,0,.065,0,.564,.016,.286);
 box(note,0xc3ee79,0,.077,0,.509,.011,.243);
 for(let d of [-1,1])cyl(note,0x258443,d*.172,.09,0,.065,.017,9,1,0,0,false);
 box(note,0xffbd32,0,.014,0,.146,.163,.348);
 batch(note);
 const bundles=[];
 for(let level=0;level<23;level++){
 for(const k of [4,1,5,3,7,2,6,8,0]){
 if(level>19&&k!==4&&k!==1&&k!==5)continue;
 bundles.push([(k%3-1)*.696+rand(-.02,.02),1.303+level*.153,(Math.floor(k/3)-1)*.403,rand(-.12,.12)])
 }
 }
 const cash=pileMesh(root,note,bundles);
 cash.position.x=-deskStep;cash.scale.x=.635;
 for(let h=0;h<petals.length;h++){
 const a=new T.Group();bud(a,0,0,0,h,1);batch(a);budModels.push(a)
 }
 const nug=new T.Group();
 rock(nug,0x396f36,0,0,0,.185,.178,.192);
 rock(nug,0x91d839,-.055,.08,.021,.137,.13,.164);
 rock(nug,0xb5e53c,.086,.04,.066,.098,.134,.112);
 rock(nug,0xff9c27,-.068,.18,.065,.043,.062,.052);
 batch(nug,false);
 const mound=[];
 for(let l=0;l<15;l++)for(let j=0;j<16;j++){
 const k=(j*7+9)%16,x=(k%4-1.5)*.332,z=(Math.floor(k/4)-1.5)*.303;
 if(l>15-9*x*x-9*z*z)continue;
 mound.push([x+rand(-.032,.032),1.387+l*.225+rand(-.03,.03),z+rand(-.03,.03),rand(0,tau),rand(.89,1.09),rand(-.65,.65),pick([0xfffecf,0x99ea9a,0xd2e5fe,0xffe8b7])])
 }
 const buds=pileMesh(root,nug,mound);
 const racks=[];
 for(let layer=0;layer<6;layer++)for(let row=0;row<3;row++)for(const col of [0,-1,1]){
 racks.push([deskStep+col*.479,1.235+layer*.552,.426-row*.426,rand(-.044,.044),.71,-.08])
 }
 const bags=pileMesh(root,baggie(0xffcd36,true),racks);
 const flower=new T.Group();bagFlower(flower,0xffffff);batch(flower,false);
 const flowers=pileMesh(root,flower,racks);
 const windows=new T.InstancedMesh(bagPane,bagGlass,racks.length);
 windows.instanceMatrix=bags.instanceMatrix;windows.frustumCulled=false;root.add(windows);
 const safes=[1,2,3].map(level=>{
 const safe=group(root),h=1.35+level*.45,trim=level===3?0xffc438:0x7ea2bd;
 for(const d of [-1,0,1]){
 const x=d*deskStep;
 box(safe,0x242437,x,1.17+h/2,-.71,1.67,h,.2);
 for(const dir of [-1,1]){
 box(safe,0x47506b,x+dir*.8,1.17+h/2,0,.086,h,1.48);
 box(safe,trim,x+dir*.8,1.17+h/2,.77,.086,h,.09);
 for(const y of [1.38,h+.94])cyl(safe,0x999eb6,x+dir*.8,y,.81,.062,.12,8,1,PI/2);
 }
 box(safe,0x38435e,x,1.17+h,0,1.69,.19,1.54);
 box(safe,trim,x,1.17+h,.79,1.67,.12,.09);
 box(safe,0x283548,x,.3,.731,1.45,.42,.064);
 for(const dir of [-1,1])box(safe,trim,x+dir*.46,.31,.79,.42,.068,.052);
 cyl(safe,ink,x,.3,.835,.23,.14,12,1,PI/2);
 cyl(safe,trim,x,.3,.92,.163,.083,10,1,PI/2);
 for(let i=0;i<3;i++)box(safe,0xe7f4ff,x,.3,.97,.033,.36,.05,0,0,i*PI/3)
 }
 batch(safe,false);return safe
 });
 return {root,cash,buds,bags,flowers,windows,budModels,note,safes}
}
function displayPiles(){
 if(!vault)vault=stashModel();
 const {root,cash,buds,bags,flowers,windows,safes}=vault;
 const level=Empire.shell(state.site);
 safes.forEach((s,i)=>s.visible=level===i+1);
 const scale=Build.vaultScale();
 root.visible=true;root.scale.set(scale*1.25,scale,scale*1.18);
 Build.place(root,Build.pose('vault'));
 cash.visible=buds.visible=bags.visible=flowers.visible=windows.visible=!Build.active;
 const {roomLoose:loose,roomPacked:packed}=stashLedger();
 cash.count=Math.min(9*[5,9,12,15][level],Math.ceil(13*Math.log2(1+state.cash/400)));
 buds.count=Math.min(16*[4,6,8,10][level],loose<=32?loose:32+Math.floor(22*Math.log2(loose/32)));
 windows.count=flowers.count=bags.count=Math.min(9*(level+1),packed<=18?packed:18+Math.floor(5*Math.log2(packed/18)));
 const seen=new Map();
 if(Empire.licensed()){
 for(const inv of state.legal.farms)for(const id in inv)if(inv[id].n)seen.set(+id,(seen.get(+id)||0)+inv[id].n)
 }else state.stock.forEach((n,i)=>{if(n)seen.set(i,n)});
 const signature=[...seen].join('|')+'-'+bags.count;
 if(signature!==vault.signature){
 vault.signature=signature;
 const ids=[];
 while(ids.length<bags.count&&seen.size)for(const [id,n] of seen){
 ids.push(id);if(n===1)seen.delete(id);else seen.set(id,n-1)
 }
 for(let i=0;i<bags.count;i++)flowers.setColorAt(i,col(petals[look(ids[i]??0)][0]));
 if(flowers.instanceColor)flowers.instanceColor.needsUpdate=true
 }
 vault.height=Math.max(level?2.52+level*.45:0,1.35+Math.ceil(cash.count/9)*.153,1.48+Math.ceil(buds.count/16)*.23,1.31+Math.ceil(bags.count/9)*.552)
}
function deliver(kind,count,hue,index){
 if(!vault||state.still||!cells[index])return;
 clearFlight();inspect=false;
 const objects=[],size=Math.min(kind==='cash'?6:10,count),s=vault.root.scale.x;
 for(let i=0;i<size;i++){
 const obj=kind==='cash'?vault.note.clone():vault.budModels[look(hue)].clone();
 obj.visible=true;scene.add(obj);
 const from=kind==='cash'?new V(4*s,3*s,vault.root.position.z+4*s):cells[index].root.position.clone().add(new V(0,1.62,.35));
 const money=kind==='cash',top=money?1.3+Math.ceil(vault.cash.count/9)*.153:1.39+Math.ceil(vault.buds.count/16)*.225;
 const to=vault.root.position.clone().add(new V(((money?-deskStep:0)+rand(-.4,.4))*s,top*vault.root.scale.y,rand(-.32,.32)*s).applyQuaternion(vault.root.quaternion));
 objects.push({obj,from,to})
 }
 deposit={objects,time:0}
}
function clearFlight(){
 if(deposit)for(const {obj} of deposit.objects)obj.removeFromParent();
 deposit=null
}
function vaultView(dt){
 if(!deposit&&!inspect)return;
 const r=vault.root,s=r.scale.x,t=deposit?.time??1;
 const f=inspect?1:Math.min(1,t/.66,Math.max(0,(2.27-t)/.64));
 const ease=f*f*(3-2*f);
 const look=r.position.clone().add(new V(0,(.65+vault.height*.4)*r.scale.y,0));
 const zoom=Math.max(1,1.64/Math.max(.87,camera.aspect),vault.height/3.91);
 const pos=look.clone().add(new V(0,(Empire.shell(state.site)?.97:2.82)*s,5.84*s).multiplyScalar(zoom).applyQuaternion(r.quaternion));
 const normal=camera.quaternion.clone();
 camera.position.lerp(pos,ease);camera.lookAt(look);camera.quaternion.slerp(normal,1-ease);
 if(!deposit)return;
 deposit.objects.forEach(({obj,from,to},i)=>{
 const k=T.MathUtils.clamp((t-i*.049)/.89,0,1);
 obj.position.copy(from).lerp(to,k);obj.position.y+=Math.sin(PI*k)*2.21*s;
 obj.rotation.set(k*3+i,k*6,k*2+i*.6);obj.scale.setScalar(s*(.8+.48*Math.sin(PI*k)));
 obj.visible=k>0&&k<1
 });
 deposit.time+=Math.min(dt,.15);if(deposit.time>2.27)clearFlight()
}
function onDesk(x,y){
 if(!vault||deposit)return false;
 ray.setFromCamera(new T.Vector2(x/viewW*2-1,1-y/viewH*2),camera);
 return ray.intersectObjects(vault.root.children.filter(o=>o.visible),true).length>0
}
function viewDesk(on){inspect=on;clearFlight()}

const workers=new Map();
function worker(role){
 const legs=[];
 const root=group(scene),suit={crew:0xffaa35,packer:0xf25e67,waterer:0x1abbbd,plant:0x93c73c}[role];
 for(const side of [-1,1]){
 const leg=group(root,.15*side,.72,0);legs.push(leg);
 box(leg,0x353452,0,-.35,0,.25,.72,.32);box(leg,ink,0,-.633,.05,.27,.156,.46);batch(leg)
 }
 cyl(root,suit,0,1.03,0,.34,.81,8,.94);
 box(root,ink,0,.91,.32,.46,.43,.064);
 rock(root,0xd89059,0,1.71,0,.4,.435,.39);
 for(const side of [-1,1])box(root,ink,.16*side,1.74,.352,.136,.078,.045);
 cyl(root,suit,0,2.052,0,.411,.27,9,.67);
 box(root,suit,0,1.966,.308,.696,.056,.42);
 batch(root);
 const arm=group(root,.24,1.33,.11),tool=group(arm,0,0,.775);
 bar(arm,suit,[0,0,0],[0,0,.47],.136);bar(arm,0xd89059,[0,0,.47],[0,0,.78],.104);batch(arm);
 const blades=[],drops=[];
 if(role==='waterer'){
 cyl(tool,0x2ba3be,0,.08,.18,.242,.44,9);
 bar(tool,0xffce49,[0,.09,.19],[0,.31,.62],.065);
 for(let i=0;i<9;i++){
 const d=group(root);rock(d,0x57e1ff,0,0,0,.042,.09,.041,false);batch(d,false);drops.push(d)
 }
 }else if(role==='crew'){
 for(const side of [-1,1]){
 const blade=group(tool);box(blade,0xd9feff,0,0,.24,.068,.05,.48);batch(blade,false);blades.push(blade)
 }
 }else if(role==='plant'){
 cyl(tool,0xad643e,0,0,0,.141,.26,7,1.32);
 for(let k=0;k<3;k++)rock(tool,0x9eee3a,.11*Math.cos(k*2),.24,0,.135,.146,.064)
 }else{
 const pouch=baggie(0x96eb48);tool.add(pouch);pouch.position.y=-.21
 }
 batch(tool);
 return {root,arm,tool,blades,drops,legs}
}
const cans=[];
function pour(index){
 let a=cans.find(a=>!a.root.visible);
 if(!a){
 const root=group(scene),can=group(root),drops=[];
 cyl(can,0x239bcb,0,0,0,.31,.57,10);
 cyl(can,0x64eaff,0,.26,0,.33,.07,10);
 bar(can,0xffbf26,[-.21,0,0],[-.88,.32,0],.075);
 cyl(can,0x72eefa,-.9,.32,0,.135,.16,10,1,0,1.1);
 for(const y of [-.15,.19])bar(can,0xffae30,[.28,y,0],[.52,y,0],.055);
 bar(can,0xffae30,[.52,.19,0],[.52,-.15,0],.055);batch(can);
 for(let i=0;i<12;i++){const drop=group(root);rock(drop,0x42e5ff,0,0,0,.047,.104,.046,false);batch(drop,false);drops.push(drop)}
 cans.push(a={root,can,drops})
 }
 Object.assign(a,{index,site:state.site,start:state.seconds});a.root.visible=true;
 return ()=>{a.start=-Infinity;a.root.visible=false}
}
function staffView(){
 for(const a of cans){
 const t=state.seconds-a.start;
 if(!(a.root.visible=a.site===state.site&&t>=0&&t<1.04))continue;
 a.root.position.copy(cells[a.index].root.position);
 const k=Math.min(1,t*5,(1.04-t)*5);
 a.can.position.set(1.05,2.08+.25*(1-k),.37);
 a.can.rotation.z=k*.92;a.can.scale.setScalar(k);
 a.drops.forEach((d,i)=>{const v=(t*2.35+i/12)%1;d.visible=k>.72;d.position.set(.19-.14*v+Math.sin(i)*.115,1.62-.91*v,.39+Math.cos(i)*.12)})
 }
 for(const a of workers.values())a.root.visible=false;
 for(const j of Empire.animate()){
 const u=state.seconds-j.time,plant=j.id==='plant';
 if(plant&&u<1.1||j.id==='crew'&&u>1.18)continue;
 if(!workers.has(j.id))workers.set(j.id,worker(j.id));
 const a=workers.get(j.id),pack=j.id==='packer',target=pack?vault.root.position:cells[j.index]?.root.position;if(!target)continue;
 a.root.visible=true;a.root.position.copy(target);
 const owner=pack?vault.root:cells[j.index].root;
 const walk=plant?0:Math.min(1,Math.max(0,1-u/.85,(u-3.15)/.85));
 a.root.position.add(new V(pack?2.28:1.24,.07*walk*Math.abs(Math.sin(u*10)),(pack?1.82:.96)+walk*2.5).applyQuaternion(owner.quaternion));
 a.legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*walk*.69*Math.sin(u*11));
 a.root.rotation.y=owner.rotation.y-2.2;
 a.root.scale.setScalar(Math.min(1,u*6,(4-u)*4));
 a.arm.rotation.x=plant?-.25+.96*Math.sin((u-1.1)*2.1):pack?.41*Math.sin(7*u):.22*Math.sin(5*u);
 a.tool.rotation.x=j.id==='waterer'?.94*(1-walk):0;
 a.blades.forEach((b,k)=>b.rotation.y=(k?1:-1)*(.22+.194*Math.sin(21*u)));
 a.drops.forEach((d,k)=>{d.visible=walk<.1;const v=(u*2+k/9)%1;d.position.set(.24+.12*Math.sin(k)*v,1.48-v*.73,1.41+.21*v)})
 }
}

// Draw only ready meshes into a shared silhouette texture, then trace its outer edge.
let harvestPass;
function makeHarvestPass(){
 const mask=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 const white=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,fog:false});
 const black=new T.Color(0),layer=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const mat=new T.ShaderMaterial({
 transparent:true,depthTest:false,depthWrite:false,
 uniforms:{silhouette:{value:mask.texture},pixel:{value:new T.Vector2()},pulse:{value:1}},
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D silhouette;uniform vec2 pixel;uniform float pulse;varying vec2 v;
 void main(){
 float center=texture2D(silhouette,v).r;
 float rim=0.,halo=0.;
 for(int i=0;i<8;i++){
 float a=float(i)*.785398;
 vec2 d=vec2(cos(a),sin(a))*pixel;
 rim=max(rim,texture2D(silhouette,v+d*2.).r);
 halo+=texture2D(silhouette,v+d*4.).r+texture2D(silhouette,v+d*6.).r*.55;
 }
 gl_FragColor=vec4(mix(vec3(1.,.54,.01),vec3(1.,.89,.17),rim),min(1.,rim+halo*.09*pulse)*(1.-center));
 }`
 });
 layer.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
 return t=>{
 const w=Math.min(1080,viewW),h=Math.round(viewH*w/viewW);
 mask.setSize(w,h);
 const bg=scene.background;
 scene.background=black;scene.overrideMaterial=white;camera.layers.set(1);
 renderer.setRenderTarget(mask);renderer.render(scene,camera);
 renderer.setRenderTarget(null);scene.background=bg;scene.overrideMaterial=null;camera.layers.set(0);
 mat.uniforms.pixel.value.set(1/w,1/h);
 mat.uniforms.pulse.value=1+.26*Math.sin(t*3);
 renderer.autoClear=false;renderer.render(layer,ortho);renderer.autoClear=true
 }
}
function render(state,selected,t,dt,still,site){
 location(Empire.shell(state.site),site);displayPiles();sun.color.set(state.co.theme?decor[state.co.theme][2]:0xffefd2);
 const id=Empire.shell(state.site),slots=state.lots[state.site];
 // Fit the outer starter pots between the phone edges and keep the wall meter tappable.
 const centerCase=id===0&&state.displays?.['farm'+state.site]?.hung&&state.displays['farm'+state.site].spot===1;
 const framing=camera.aspect<.86?Math.max(id===0?1.48:1.24,(centerCase?.75:[.66,.595,.60,.50][id])/camera.aspect):1.13;
 const extended=slots.length>site.cols*site.rows;
 if(followPot){
 const alpha=still?1:1-Math.exp(-dt*14);
 panX+=(followPot.x-panX)*alpha;panZ+=(followPot.z-panZ)*alpha;
 zoom+=(followPot.zoom-zoom)*alpha;
 if(Math.abs(panX-followPot.x)+Math.abs(panZ-followPot.z)+Math.abs(zoom-followPot.zoom)<.002)followPot=null
 }
 const stamp=performance.now();
 const d=[extended?17.9:14.25,21.5,32,48][id]*zoom*framing;
 const pitch=[extended?.73:.64,.81,.91,.98][id];
 const spacing=Build.active?1:slots.length>=40?.78:slots.length>=12?.86:1;
 const focus=1.23+(id>0?.4:0);
 panX=T.MathUtils.clamp(panX,-site.cols*1.1,site.cols*1.1);
 panZ=T.MathUtils.clamp(panZ,-site.rows,site.rows);
 const targetZ=panZ+(extended?1.425:0);
 camera.position.set(panX,focus+d*Math.sin(pitch),targetZ+d*Math.cos(pitch));
 camera.lookAt(panX,focus,targetZ);camera.updateMatrixWorld();
 for(const r of fans)r.rotation.z=t*3;
 for(const r of rotors)r.rotation.z=t*.56;
 town.forEach((g,i)=>g.visible=i<=state.district);
 let anyReady=false,spare=Rig.coverage(Rig.get())-Rig.fitted(Rig.get());
 for(let i=0;i<cells.length;i++){
 const p=slots[i],{pad,planterBox,plant:g,ring,spark,root}=cells[i];
 Build.place(root,Build.pose('p'+i));
 root.visible=true;
 // Keep the original socket grid and generous tap targets. Narrow the planted
 // footprint, retaining the full span of linked hydro plumbing.
 const gap=Rig.rack(i)?1:spacing;
 root.scale.set(gap,gap===1?1:.94,gap);
 ring.visible=!Build.active&&(i===selected||i===hover);
 const fitted=toolsAt(cells[i],i,t);
 const {drop,soil,feedMark}=cells[i];
 feedMark.visible=fitted&&p.seed!==null&&!Build.active&&!inspect&&!deposit&&(!!p.fed||Care.active&&canFeed(p));
 if(feedMark.visible){
 feedMark.material=feedBadges[+!!p.fed];feedMark.scale.setScalar(Care.active?.88:.59);
 feedMark.position.set(Care.active?0:.76,Care.active?1.02:1.3,.44)
 }
 soil.material=p.seed!==null&&p.water?wetSoil:paint;
 drop.visible=fitted&&p.seed!==null&&!p.water&&!Build.active&&!inspect&&!deposit;
 if(drop.visible){
 drop.scale.setScalar(slots.length>=20?.88:.81);
 drop.position.y=1.4+(still?0:.07*Math.sin(t*3+i))
 }
 cells[i].rail.visible=!fitted&&spare-- > 0&&!Build.active;
 const glow=cells[i].glow;
 glow.visible=fitted&&!Build.active&&(slots.length<20||i===selected||i===hover);
 if(glow.visible){
 const uv=Rig.profile(Rig.get());
 glow.material.color.setHex(uv.tint);
 glow.material.opacity=Rig.get().uv===2?.39+.13*Math.sin(t*5):.32
 }
 if(Build.active)pad.visible=false;
 g.visible=p.seed!==null;
 spark.visible=p.progress>=1||!!p.mutant;
 if(!g.visible)continue;
 const low=slots.length>20&&i!==selected;
 const hue=p.mutant?3:look(p.seed),key=hue+(low?petals.length:0);
 if(g.userData.key!==key){
 g.clear();g.userData.key=key;
 models[key]??=low?simplePlant(hue):plantModel(hue);g.add(models[key].clone())
 }
 const ready=p.progress>=1;
 if(ready)anyReady=true;
 if(g.children[0].userData.ready!==ready){
 g.children[0].userData.ready=ready;
 g.traverse(node=>{if(node.isMesh){if(ready)node.layers.enable(1);else node.layers.disable(1)}})
 }
 if(!low)for(let j=0;j<tips.length;j++)g.children[0].getObjectByName('bud'+j).visible=p.progress>.25&&j<clusters(p);
 const k=(.24+.58*p.progress)*(slots.length>=20?.91:1)*Feedback.scale(p,stamp);
 g.scale.setScalar(k);g.rotation.y=i*1.71+.026*Math.sin(t*1.52+i);g.rotation.z=(hue<30?.019:[.024,.053,.016,.061,.032,.039][hue-30])*Math.cos(t*(hue<30?2.36:[6,1.45,3.4,1.9,7,2.2][hue-30])+i);
 if(hue===32)g.scale.y*=1+.037*Math.sin(t*3.4+i);
 spark.visible=spark.visible&&(slots.length<20||p.mutant||i===selected);
 if(spark.visible){
 spark.position.set(.78*Math.cos(t+i),2.14+.32*Math.sin(i*2+t),.77*Math.sin(t+i));
 spark.scale.setScalar(.21+.105*Math.sin(4*t+i*13))
 }
 }
 for(const [k,obj] of Object.entries(rooms[shellId].userData.furnish))Build.place(obj,Build.pose(k));
 Furniture.draw(scene,{box,cyl,bar,rock,batch,decal,label,shade});
 if(!Build.active){staffView();vaultView(dt)}
 const caseSpot=Showcase.render(scene,camera,false);
 const meterSide=id===0&&caseSpot!==1?0:caseSpot===2?-1:1;
 refreshMeter(rooms[shellId].userData.meter,meterSide);
 rooms[shellId].userData.lamps.forEach((lamp,i)=>lamp.visible=caseSpot!==i*2&&meterSide!==i*2-1);
 if(Build.active){
 for(const a of workers.values())a.root.visible=false;
 renderer.render(scene,Build.preview(scene));return {visible:false,x:0,y:0}
 }
 if(inspect)for(const cell of cells)cell.root.visible=false;
 const mat=rooms[shellId].userData.mat,matId=Rig.get().mat;
 mat.visible=!!matId;if(matId)mat.material.color.set(mats[matId][1]);
 renderer.render(scene,camera);
 if(anyReady&&!inspect&&!deposit&&!Showcase.preview())(harvestPass??=makeHarvestPass())(t);
 const cell=cells[selected];
 if(inspect||deposit)return {visible:false,x:0,y:0};
 return project(cell.root,0,cell.plant.visible?.73+cell.plant.scale.y*2.47:.13,0)
}
// A reusable four-lane tabletop press. The fruit uses the stash's 3D meshes.
let press;
function makePress(){
 const room=new T.Scene(),cam=new T.OrthographicCamera(-4,4,3,-3,.1,60),body=group(room);
 const key=new T.DirectionalLight(0xffefd2,1.86);key.position.set(-4,8,6);
 room.add(key,new T.HemisphereLight(0xfffaff,0xe6b3ef,1.91));
 cam.position.set(0,4,15);cam.lookAt(0,0,.35);
 const teal=0x1a8988,navy=0x232336,steel=0x63738b,gold=0xffba28;
 for(let i=-13;i<=13;i++){
 box(body,i%2?0x935236:0x77412f,0,i*1.04,-.8,42,1,.5);
 for(let j=0;j<24;j++){
 const x=rand(-10,10),y=i*1.04+rand(-.48,.48);
 path(body,[[x,y,-.54],[x+.43,y+.04,-.54],[x+.79,y,-.54]],0x522e30)
 }
 }
 box(body,navy,0,-.08,-.29,7.94,5.53,.48);
 box(body,teal,0,0,.01,7.84,5.35,.31);
 box(body,0x37475b,0,.28,.18,7.36,4.22,.18);
 box(body,navy,0,1.23,.31,7.16,1.69,.12);
 box(body,navy,0,-.77,.31,7.16,2.12,.12);
 box(body,navy,0,2.37,.25,7.31,.44,.17);
 decal(body,label('KC   •   POCKET PRESS','#ffe232',null,156,1080),0,2.36,.37,2.78,.47);
 for(const s of [-1,1]){
 for(let j=0;j<9;j++)box(body,gold,s*(1.78+j*.209),2.37,.36,.111,.32,.011,0,0,-.42,false);
 for(const y of [-2.4,-.02,2.4])cyl(body,steel,s*3.76,y,.2,.084,.06,6,1,PI/2);
 }
 box(body,navy,0,-2.19,.26,7.2,.61,.23);
 box(body,steel,0,-2.19,.4,6.76,.118,.09);
 for(let j=-3;j<=3;j++)decal(body,label('›','#ffe594',null,184,148),j*.89,-2.19,.48,.3,.41);
 const slide=group(room,0,-2.19,.62);
 box(slide,navy,0,0,0,.9,.74,.24);
 box(slide,0x97eb2c,0,.04,.13,.8,.64,.22);
 decal(slide,label('>>','#ffffdf',null,165,300),0,.03,.26,.62,.43);
 const track=group(room,-3.05,-2.19,.49);box(track,0xc0f343,.5,0,0,1,.135,.04,0,0,0,false);
 const plastic=new T.MeshBasicMaterial({color:0xafffee,transparent:true,opacity:.14,depthWrite:false});
 const lanes=[];
 for(let i=0;i<4;i++){
 const lane=group(room,(i-1.5)*1.76,0,0),budHolder=group(lane),pouch=group(lane,0,-.76,.42),seal=group(pouch,0,.84,.7);
 box(lane,steel,0,1.25,.39,1.63,1.56,.08);
 box(lane,0x253348,0,1.25,.439,1.5,1.45,.04);
 decal(lane,shadow,0,1.07,.47,1.62,1.31);
 for(const s of [-1,1])bar(lane,0xaedbe0,[s*.77,1.8,.48],[s*.77,.58,.48],.031);
 box(pouch,0x75b4ba,0,0,0,1.39,1.89,.083);
 box(pouch,0x285161,0,0,.05,1.26,1.65,.035);
 for(const s of [-1,1]){
 box(pouch,0xa8e9df,s*.667,0,.36,.058,1.88,.63);
 path(pouch,[[s*.59,-.61,.72],[s*.56,-.09,.735],[s*.6,.45,.72]],0xe1fdfe)
 }
 const film=new T.Mesh(cube,plastic);pouch.add(film);film.position.z=.68;film.scale.set(1.34,1.8,.033);
 box(pouch,0x95dddc,0,-.88,.38,1.4,.129,.69);
 box(pouch,gold,0,.85,.11,1.44,.17,.18);
 box(pouch,navy,0,-.64,.72,.91,.28,.045);
 decal(pouch,label('KC','#ffdb32',null,173,320),0,-.64,.76,.52,.26);
 box(seal,0x9bf43e,0,0,0,1.44,.18,.11);
 box(seal,navy,0,0,.064,1.25,.036,.01);
 batch(seal,false);batch(pouch,false);batch(lane,false);
 lanes.push({lane,budHolder,pouch,seal})
 }
 // Vented steel covers fill the unused sides of the smaller presses.
 const guards=[-1,1].map(side=>{
 const g=group(room);
 box(g,navy,0,.27,.39,1.56,3.94,.13);
 box(g,0x39455b,0,.27,.47,1.45,3.82,.085);
 for(const x of [-.57,.57])for(const y of [-1.46,2])cyl(g,steel,x,y,.54,.065,.07,6,1,PI/2);
 for(let j=0;j<8;j++){
 box(g,navy,0,1.43-j*.29,.53,1.06,.14,.04,0,0,0,false);
 box(g,steel,0,1.5-j*.29,.55,1.06,.038,.04,0,0,0,false)
 }
 for(let j=-2;j<=2;j++)box(g,gold,j*.215,-1.04,.53,.13,.24,.04,0,0,-.42,false);
 batch(g,false);g.position.x=side*2.66;return g
 });
 batch(slide,false);batch(track,false);batch(body,false);
 return {room,cam,lanes,slide,track,guards}
}
function beginPress(batches,total){
 press??=makePress();
 const ids=[];
 for(const b of batches){
 for(let i=0;i<b.n&&ids.length<total;i++)ids.push(b.seed);
 if(ids.length===total)break
 }
 press.ids=ids;press.value=0;press.goal=0;press.total=total;
 pressView(0,0,false)
}
function pressTargets(){
 const {cam,slide}=press;
 return [slide.position,new V(3.05,-2.19,.62)].map(v=>{
 const p=v.clone().project(cam);return [(p.x+1)*viewW/2,(1-p.y)*viewH/2]
 })
}
function pressView(t,dt,holding){
 const {room,cam,lanes,ids,slide,track,total}=press;
 const half=Math.max(4.42,4.3*viewW/viewH);
 cam.left=-half;cam.right=half;cam.top=half*viewH/viewW;cam.bottom=-cam.top;
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(holding)press.goal=Math.min(1,press.goal+dt/.99);
 const rows=Math.ceil(total/4);
 press.value=Math.min(press.goal,press.value+dt/(.54+rows*.21));
 const progress=press.value,cycle=Math.min(rows-1,Math.floor(progress*rows)),u=progress*rows-cycle;
 const offset=4*cycle,visible=Math.min(4,total-offset);
 for(const guard of press.guards)guard.visible=visible<=2;
 slide.position.x=6.1*progress-3.05;track.scale.x=Math.max(.001,6.1*progress);
 slide.position.y=-2.19+(progress===0?.035*Math.sin(t*7):0);
 lanes.forEach(({lane,budHolder,pouch,seal},i)=>{
 const id=ids[offset+i];lane.visible=id!==undefined;if(!lane.visible)return;
 lane.position.x=(i-(visible-1)/2)*1.76;
 const hue=look(id);
 if(budHolder.userData.hue!==hue){
 budHolder.clear();budHolder.add(vault.budModels[hue].clone());budHolder.userData.hue=hue
 }
 const f=T.MathUtils.clamp((u-i*.135)/(.94-.135*(visible-1)),0,1);
 const settle=1-(1-f)*(1-f);
 budHolder.position.set(0,1.22-1.97*f*f,.95+.49*Math.sin(PI*f)-.19*f);
 budHolder.rotation.set(-.18,1.1*t+i+.93*f,.22*Math.sin(t*2.7+i)+f*(i%2?.29:-.29));
 budHolder.scale.setScalar(2.23-.59*settle);
 seal.visible=f>=.97;
 pouch.position.y=-.76-.055*Math.sin(f*PI);
 });
 renderer.render(room,cam);
 return progress
}
function pullPress(x,from,initial){
 const width=6.1*viewW/(press.cam.right-press.cam.left);
 press.goal=Math.min(1,Math.max(press.goal,initial+(x-from)/(.91*width)))
}

// Close-up work uses the selected planter and the plant from the room scene.
let stage,kit;
function loopMesh(g,r,tube,color){
 const hoop=new T.Mesh(new T.TorusGeometry(r,tube,7,40),new T.MeshBasicMaterial({color}));
 g.add(hoop);return hoop
}
function tools3D(){
 const base=group(scene),can=group(base),scissors=group(base),tray=group(base);
 const teal=0x1aa7aa;
 cyl(can,teal,.54,.25,0,.29,.56,14,.89);
 cyl(can,0x095061,.54,.538,0,.252,.025,14);
 for(const y of [-.014,.504])cyl(can,0x42dad9,.54,y,0,.302,.052,14);
 bar(can,teal,[.37,.133,0],[.015,.16,0],.067);
 bar(can,0xffb328,[.015,.17,0],[0,.071,0],.104);
 const hoop=loopMesh(can,.191,.037,0x29b9bd);hoop.position.set(.863,.25,0);
 const badge=decal(can,label('KC','#ffdb24',null,151,210),.54,.28,.3,.343,.32);
 batch(can);
 const arms=[];
 for(const dir of [-1,1]){
 const arm=group(scissors);arms.push(arm);
 const handle=loopMesh(arm,.078,.028,0xff6235);handle.position.y=-.247;handle.scale.y=1.19;
 bar(arm,0x323042,[0,-.177,0],[0,.035,0],.023);
 const blade=[[0,-.02,.008],[dir*.054,.033,.008],[dir*.007,.305,.008],[-dir*.021,.064,.008]];
 tri(arm,0xe5faff,blade[0],blade[1],blade[2],blade[0],blade[2],blade[3]);
 path(arm,[...blade,blade[0]]);batch(arm)
 }
 cyl(scissors,0xe18e23,0,0,.02,.035,.076,10,1,PI/2);batch(scissors);
 box(tray,0x8ba6b6,0,0,0,1.93,.07,.57);
 for(const dir of [-1,1]){
 box(tray,steel,0,.06,dir*.27,1.95,.14,.04);
 box(tray,0xb7cadd,dir*.96,.06,0,.048,.14,.55)
 }
 batch(tray);tray.position.set(0,.54,1.27);
 const drops=[];
 for(let i=0;i<72;i++){
 const mesh=new T.Mesh(new T.IcosahedronGeometry(.024),new T.MeshBasicMaterial({color:i%3?0x4cdcfe:0xe1fcff}));
 base.add(mesh);drops.push(mesh)
 }
 // Use local planter coordinates so moisture follows the soil and its pebbles.
 const moisture={value:0},dampCenter={value:new T.Vector2()},damp=paint.clone();
 damp.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{moisture,dampCenter});
 shader.vertexShader='varying vec3 earth;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n earth=position;');
 shader.fragmentShader='varying vec3 earth; uniform float moisture; uniform vec2 dampCenter;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(earth.y>.79 && abs(earth.x)<1.20 && abs(earth.z)<.86 && diffuseColor.r<.33){
 vec2 uv=earth.xz-dampCenter;
 float ripple=.024*sin(uv.x*22.)*cos(uv.y*16.)+.009*sin(uv.y*55.);
 float wet=1.-smoothstep(-.1,.13,length(uv)+ripple-.88*sqrt(moisture));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.29,.35,.53),wet*smoothstep(0.,.09,moisture));
 }`);
 };
 return {badge,base,can,scissors,arms,tray,drops,damp,moisture,dampCenter}
}
function beginJob(kind,index,n){
 render(state,index,0,0,true,sites[state.site]);
 for(const a of workers.values())a.root.visible=false;
 const cell=cells[index],g=cell.plant;
 cell.root.scale.setScalar(1);cell.root.rotation.y=0;Furniture.hide(scene);vault.root.visible=false;viewDesk(false);
 kit??=tools3D();
 const pouring=kind==='water',origin=cell.root.position;
 kit.base.visible=true;kit.base.position.copy(origin);
 kit.can.visible=pouring;kit.scissors.visible=kit.tray.visible=!pouring;
 for(const c of cells)c.root.visible=c===cell;
 cell.feedMark.visible=cell.drop.visible=cell.ring.visible=cell.spark.visible=false;
 if(!Rig.rack(index))cell.tools.visible=false;
 const rotation=g.rotation.clone(),scale=g.scale.x;
 g.rotation.set(0,0,0);
 const points=Array.from({length:n},(_,i)=>{
 const fruit=pouring?null:g.children[0].getObjectByName('bud'+i);
 const mesh=fruit?.children.find(m=>m.isMesh);
 if(mesh)mesh.material=paint.clone();
 return {fruit,mesh,f:0,cut:0,pos:fruit?.position.clone(),x:0,y:0}
 });
 stage={points,origin,kind,g,rotation,scale,turn:0,foliage:g.children[0].children.find(c=>c.isMesh),from:camera.position.clone(),quat:camera.quaternion.clone(),fov:camera.fov,arrived:false};
 if(pouring){
 stage.soil=cell.planterBox.children.find(q=>q.isMesh&&q.geometry!==planes);
 stage.soil.material=kit.damp;kit.moisture.value=0;kit.dampCenter.value.set(0,0);
 stage.landing=new V(0,.69,.24);stage.drip=stage.tilt=0;
 kit.drops.forEach(drop=>drop.visible=false)
 }
 return points
}
function endJob(){
 if(!stage)return;
 if(stage.soil)stage.soil.material=paint;
 const {points,g,rotation,scale,fov}=stage;
 for(const {fruit,pos,mesh} of points)if(fruit){
 g.children[0].add(fruit);fruit.position.copy(pos);fruit.rotation.set(0,0,0);fruit.scale.setScalar(1);
 mesh.material.dispose();mesh.material=paint
 }
 g.rotation.copy(rotation);g.scale.setScalar(scale);
 kit.base.visible=false;camera.fov=fov;camera.updateProjectionMatrix();stage=null;resize()
}
// Pick the closest visible bud surface. The ray also tests the branches and
// leaves, so a hidden bud cannot be clipped through the back of the plant.
function surface(x,y){
 if(!stage?.arrived||stage.kind!=='trim')return null;
 ray.setFromCamera(new T.Vector2(x/viewW*2-1,1-y/viewH*2),camera);
 const living=stage.points.filter(p=>!p.cut).map(p=>p.mesh);
 const hit=ray.intersectObjects(living,false)[0];
 if(!hit)return null;
 const leaf=ray.intersectObject(stage.foliage,false)[0];
 if(leaf&&leaf.distance<hit.distance-.008)return null;
 return {bud:stage.points.find(p=>p.mesh===hit.object),point:hit.point}
}
function turn(dir){
 if(stage?.kind==='trim')stage.turn+=dir*PI/6
}
function snip(x0,y0,x1,y1,time){
 if(!stage?.arrived||stage.kind!=='trim')return;
 // Subdivide fast pointer strokes to avoid skipping thin triangles.
 const steps=Math.ceil(Math.hypot(x1-x0,y1-y0)/3);
 const caught=new Set();
 for(let j=0;j<=steps;j++){
 const f=j/(steps||1),hit=surface(x0+(x1-x0)*f,y0+(y1-y0)*f);
 if(!hit||caught.has(hit.bud))continue;
 caught.add(hit.bud);
 const p=hit.bud;
 p.cut=Math.max(.001,time);
 stage.clip={time,point:hit.point.clone().sub(stage.origin)};
 kit.base.attach(p.fruit); // preserve the world transform when the branch lets go
 p.release=p.fruit.position.clone();p.startQ=p.fruit.quaternion.clone();
 p.mesh.material.emissive.set(0x000000);
 Rewards.snip(x0+(x1-x0)*f,y0+(y1-y0)*f,stage.points.filter(b=>b.cut).length)
 }
}
function diagnostics(){
 // Project the mesh centres only for UI regression tests. Gameplay uses surface().
 if(!stage)return [];
 return stage.points.map(p=>{
 if(!p.fruit)return [p.x,p.y,0];
 const q=project(p.fruit,0,.044,0);
 return [q.x,q.y,p.cut]
 })
}
function workView(t,dt,x,y,down,turning){
 const {origin:o,g,kind,points,from,quat,fov}=stage;
 const {base,can,scissors,tray,arms,drops}=kit;
 const pouring=kind==='water',tilt=pouring?.82:.174,focus=pouring?1.14:1.59,d=pouring?4.73:5.93;
 const a=state.still?1:1-Math.pow(1-Math.min(t/.48,1),3);
 const target=new V(0,focus+d*Math.sin(tilt),d*Math.cos(tilt)).add(o);
 camera.position.copy(target);camera.lookAt(o.x,focus,o.z);
 camera.quaternion.slerp(quat,1-a);camera.position.lerp(from,1-a);
 const ratio=Math.max(1,(pouring?1.24:.985)/camera.aspect);
 camera.fov=T.MathUtils.lerp(fov,360/PI*Math.atan(Math.tan(19*PI/180)*ratio),a);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 stage.arrived=a===1;
 if(pouring){
 const p=points[0],soil=stage.soil;
 const center=project(base,0,.71,.2);p.x=center.x;p.y=center.y;
 ray.setFromCamera(new T.Vector2(x/viewW*2-1,1-y/viewH*2),camera);
 g.updateWorldMatrix(true,true);
 const onPlant=ray.intersectObject(stage.foliage,false)[0];
 const hit=ray.intersectObject(soil,false)[0];
 const q=hit?.point.clone().sub(o);
 const valid=stage.arrived&&(!!onPlant||!!q&&q.y>.65&&Math.hypot(q.x,q.z)<.61);
 p.aimed=valid;
 const flow=valid&&down,reach=onPlant?.31:.53;
 const spot=valid?new V(q?.x??0,.69,onPlant?Math.max(.12,q?.z??.15):q.z):new V(.04,.69,.24);
 const radius=Math.hypot(spot.x,spot.z);
 if(radius>reach){spot.x*=reach/radius;spot.z*=reach/radius}
 stage.landing.lerp(spot,1-Math.exp(-dt*15));
 const land=stage.landing;
 stage.tilt+=((flow?1:0)-stage.tilt)*(1-Math.exp(-dt*10));
 can.scale.setScalar(.78);can.rotation.z=-.12+stage.tilt*.68;
 can.position.set(land.x+.39,1.84-.15*stage.tilt,land.z-.11);
 can.updateWorldMatrix(true,true);
 const spout=can.localToWorld(new V(0,.048,0)).sub(o);
 // Droplets keep their release position if the player moves the can.
 stage.drip=flow?Math.min(14,stage.drip+dt*120):0;
 for(const drop of drops){
 const d=drop.userData;
 if(!drop.visible&&stage.drip>=1){
 stage.drip--;drop.visible=true;
 d.start=spout.clone();d.end=land.clone();d.end.x+=rand(-.059,.059);d.end.z+=rand(-.068,.068);
 // Space releases within a frame, even on slow displays.
 d.speed=rand(3.56,3.81);d.age=(stage.drip/120-dt)*d.speed;d.dx=rand(-.18,.18);d.dz=rand(-.16,.16)
 }
 if(!drop.visible)continue;
 const f=d.age+=dt*d.speed;
 if(f<1){
 drop.position.copy(d.start).lerp(d.end,f);
 drop.position.y=T.MathUtils.lerp(d.start.y,d.end.y,.12*f+.88*f*f);
 drop.scale.set(.82,1+f*2.8,.82);drop.rotation.z=-Math.atan(.39/(.12+1.76*f))
 }else{
 const b=(f-1)*2;
 if(b>=1){drop.visible=false;continue}
 drop.position.set(d.end.x+d.dx*b,.706+.51*b*(1-b),d.end.z+d.dz*b);drop.scale.setScalar(1-b)
 }
 }
 if(flow){
 p.f=Math.min(1,p.f+dt/1.8);
 if(p.f===1)sound('grow')
 }
 kit.moisture.value=p.f;
 if(flow)kit.dampCenter.value.lerp(new T.Vector2(land.x*.47,land.z*.47),1-Math.exp(-dt*5));
 g.scale.setScalar(stage.scale+.035*p.f);
 g.rotation.z=Math.sin(13*t)*(flow?.041:.011);
 }else{
 for(const part of drops)part.visible=false;
 g.rotation.y+=(stage.turn-g.rotation.y)*(state.still?1:1-Math.exp(-dt*12));
 g.updateWorldMatrix(true,true);
 scissors.visible=!turning;
 const contact=turning?null:surface(x,y);
 for(let i=0;i<points.length;i++){
 const p=points[i];
 if(!p.cut){
 p.mesh.material.emissive.set(contact?.bud===p?0xffc125:0x965513);
 p.mesh.material.emissiveIntensity=contact?.bud===p?.92:.48+.22*Math.cos(t*5+i);
 }else{
 const f=Math.min(1,(t-p.cut)*2.25);
 const dest=new V((i-(points.length-1)/2)*1.57/points.length,.724,1.245);
 p.fruit.position.copy(p.release).lerp(dest,f);
 p.fruit.position.y+=(p.release.y-dest.y)*f*(1-f);
 p.fruit.quaternion.copy(p.startQ);
 p.fruit.rotateZ((i%2?1:-1)*f*1.41);
 p.fruit.scale.setScalar(stage.scale*(1-f*.49))
 }
 }
 ray.setFromCamera(new T.Vector2(x/viewW*2-1,1-y/viewH*2),camera);
 const plane=new T.Plane(new V(0,0,1),-o.z-1.19);
 const where=contact?.point||ray.ray.intersectPlane(plane,new V());
 const age=stage.clip?t-stage.clip.time:1;
 if(age<.135)scissors.position.copy(stage.clip.point);
 else if(where)scissors.position.copy(where).sub(o);
 scissors.position.z+=.038;
 scissors.rotation.set(-.19,.1,-.86);
 arms.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*(age<.135?.025:down?.24:.46))
 }
 renderer.render(scene,camera);
}

function center(i){
 const cell=cells[i];return project(cell.root,0,.05,0)
}
let salesFloor;
function drawShop(...args){
 salesFloor??=buildShopArt({T,renderer,group,box,cyl,bar,rock,batch,path,decal,label,texture,shade,ink,rand,loopMesh,leaf,baggie});
 return salesFloor.draw(...args)
}
return {onMeter,meterCenter,pour,drawShop,tillPoint:lane=>salesFloor?.tillPoint(lane),pickShop:(x,y)=>salesFloor?.pick(x,y),beginPress,pressView,pressTargets,pullPress,seedColor:id=>'#'+petals[look(id)][0].toString(16).padStart(6,'0'),skipFlight(){if(!deposit)return false;clearFlight();return true},viewDesk,onDesk,deliver,beginJob,workView,endJob,snip,turn,targets:diagnostics,init(){outside.visible=false;resize();window.addEventListener('resize',resize)},render,hit,center,hover:i=>hover=i,

 focusPot,pan(dx,dy){followPot=null;const k=zoom*[14,20,29,40][area]/viewH;panX+=dx*k;panZ+=dy*k},
 zoom(dz){followPot=null;zoom=T.MathUtils.clamp(zoom+dz,.43,1.38)},reset,quality:q=>{quality=q;resize()}};
})();
