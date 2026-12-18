'use strict';
function buildShopArt({T,renderer,group,box,cyl,bar,rock,batch,path,decal,label,texture,shade,ink,rand,loopMesh,leaf,baggie}){
 const PI=Math.PI,V=T.Vector3,s=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,180);
 const gold=0xffb72b,teal=0x18978c,cream=0xffe4a4,plum=0x442941,wood=0xae5336,blue=0x293251;
 const sun=new T.DirectionalLight(0xffddae,1.82);sun.position.set(-5,12,5);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-9,top:9,near:.2,far:34});
 sun.shadow.bias=-.00043;sun.shadow.normalBias=.022;
 s.add(sun,new T.HemisphereLight(0xfff2fa,0xffaa84,1.97));
 s.background=new T.Color(0x251930);
 const shell=group(s);
 const word=(g,txt,x,y,z,w,h,color='#ffdc3e',bg=null)=>decal(g,label(txt,color,bg,163,Math.max(170,Math.round(w/h*205))),x,y,z,w,h);
 const logo=texture(256,256,c=>{
 c.fillStyle='#ffcf32';c.beginPath();c.arc(128,128,119,0,2*PI);c.fill();
 c.strokeStyle='#301837';c.lineWidth=13;c.stroke();c.translate(128,151);
 for(let i=-3;i<=3;i++){
 c.save();c.rotate(.49*i);c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(-38,-27,0,-108+Math.abs(i)*14);c.quadraticCurveTo(38,-27,0,20);c.fillStyle='#91d738';c.lineWidth=6;c.fill();c.stroke();c.restore()
 }
 });
 // A cutaway storefront with a street visible through the window.
 // Painted sunset, layered street and neighbouring storefronts.
 const sky=texture(2048,1536,(c,w,h)=>{
 const gradient=c.createLinearGradient(0,0,0,h);
 ['#211b46','#59285c','#b94a6c','#f68755','#ffc969','#985064'].forEach((v,i)=>gradient.addColorStop(i/5,v));
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 c.fillStyle='#ffe095';c.beginPath();c.arc(801,1004,157,0,Math.PI*2);c.fill();
 for(let i=0;i<62;i++){
 c.fillStyle=i%2?'#ffd99760':'#f5818560';c.fillRect(rand(0,w),rand(600,1220),rand(45,264),rand(3,17))
 }
 for(let layer=0;layer<3;layer++){
 for(let x=0;x<w;){
 const width=rand(46,129),y=rand(1030,1290)+layer*78;
 c.fillStyle=['#a44c61','#723557','#492b52'][layer];c.fillRect(x,y,width,h-y);c.fillRect(x+width*.23,y-21,width*.54,22);c.fillRect(x+width*.62,y-51,4,54);
 for(let r=0;r<8;r++)for(let k=0;k<4;k++)if(rand()>.62){c.fillStyle='#ffb570ad';c.fillRect(x+6+k*(width-10)/4,y+12+r*22,7,12)}
 x+=width+2
 }
 }
 for(let x=0;x<w;x+=8)for(let y=0;y<h;y+=8){c.fillStyle='#2e153a28';c.fillRect(x,y,3,3)}
 });
 const horizon=new T.Mesh(new T.PlaneGeometry(118,88),new T.MeshBasicMaterial({map:sky}));
 horizon.position.set(0,33,-40);s.add(horizon);
 s.background=new T.Color(0x291e46);
 const street=group(shell);
 box(street,0x493f53,0,-.49,-10,114,.62,12);
 box(street,0x866463,0,-.53,-5,97,.53,29);
 for(let i=-13;i<=13;i++){
 box(street,0xac8b79,i*1.62,-.13,-5.4,1.62,.24,2.72);
 box(street,0xd5a182,i*1.62,-.167,-12.13,1.62,.25,2.52);
 box(street,i%3===0?0xd44238:cream,i*1.62,-.1,-6.85,1.6,.24,.19);
 box(street,0xffb54a,i*2.8,-.165,-8.94,1.69,.022,.071,0,0,0,false)
 }
 for(let i=0;i<7;i++)box(street,0xd3bcc1,-4.32,-.15,-7.28-i*.542,2.08,.015,.28,0,0,0,false);
 const shops=['SODA','HI-FI','COMICS','ARCADE','NIGHT OWL','DINER','CAFE','PAWN','HOTEL'];
 for(let i=-4;i<=4;i++){
 const home=group(street,i*5.82,0,-15.73),tone=[0x3d5075,0x95484b,0x296c72,0x995051,0x62467d][(i+5)%5],lit=[0xffcc65,0xf5735a,0x72d5cd][(i+6)%3];
 const h=5.2+((i*7+30)%5)*.91;
 box(home,tone,0,h/2,0,5.8,h,5.34);
 for(const y of [3.72,h])box(home,0x462441,0,y,0,6,.195,5.6);
 for(let k=0;k<3;k++){
 const x=(k-1)*1.71;
 box(home,ink,x,1.18,2.74,1.65,2.39,.15);
 box(home,k===1?0x314360:lit,x,1.18,2.839,1.43,2.13,.056);
 for(let r=4.71;r<h-.38;r+=1.84){
 box(home,ink,x,r,2.75,1.24,1.48,.18);
 box(home,rand()>.58?lit:0x475073,x,r,2.86,1.03,1.29,.083);
 box(home,plum,x,r+.12,2.94,1.13,.06,.04);
 box(home,plum,x,r,2.95,.055,1.35,.04);
 box(home,0xe2a277,x,r-.75,2.94,1.52,.13,.39)
 }
 }
 box(home,blue,0,3.16,2.86,5.43,.911,.23);
 word(home,shops[i+4],0,3.16,3.01,4.58,.81,['#54fff3','#ffdb69','#ff80b1'][(i+6)%3]);
 for(let j=0;j<10;j++)box(home,j%2?lit:plum,-2.43+j*.54,2.44,3.19,.55,.151,.98,.34);
 if(i%2){
 for(const x of [-.66,.66])bar(home,ink,[x,h,0],[x,h+1.23,0],.064);
 cyl(home,wood,0,h+1.9,0,1.02,1.8,10);cyl(home,ink,0,h+3,0,1.21,.55,10,.04);
 for(const y of [1.31,2.5])cyl(home,blue,0,h+y,0,1.04,.122,10)
 }else{
 box(home,blue,1,h+.71,0,2.1,1.38,1.72);bar(home,ink,[-1,h,0],[-1,h+2.44,0],.039)
 }
 }
 for(const x of [-12,-7.91,1.13,8.6,12.8]){
 const tree=group(street,x,0,-6.03);
 cyl(tree,wood,0,1.37,0,.156,2.75,7,.62);
 for(let k=0;k<6;k++)rock(tree,[0x155953,0x277f56,0x759631][k%3],Math.cos(k)*.49,2.49+.24*k,Math.sin(k)*.44,.81,.89,.78,k===0);
 box(tree,0x614047,0,.18,0,1,.36,1);
 }
 for(const x of [-10.1,-2.46,6.33,11]){
 cyl(street,ink,x,1.96,-6.53,.067,4,8);
 bar(street,ink,[x,3.91,-6.53],[x+.56,4.23,-6.6],.063);
 cyl(street,0xffcc61,x+.59,4.04,-6.59,.234,.32,9);cyl(street,ink,x+.59,4.29,-6.59,.3,.19,9,.43)
 }
 const traffic=[0xe4ac16,0x168c9e,0xde4252].map((color,i)=>{
 const car=group(s,0,-.122,i===1?-10.2:-7.94);
 box(car,color,0,.52,0,3.16,.62,1.33);
 box(car,blue,.065,1,0,1.76,.56,1.172);
 box(car,0x75bdd4,.08,1.02,.587,1.56,.41,.025);
 box(car,color,.08,1.34,0,1.87,.106,1.24);
 for(const d of [-1,1]){
 cyl(car,ink,d*1.03,.315,.64,.37,.2,10,1,PI/2);
 cyl(car,cream,d*1.03,.315,.76,.17,.05,8,1,PI/2);
 box(car,cream,d*1.497,.68,.59,.16,.19,.24)
 }
 batch(car,false);return car
 });
 // One shared atlas. Redraw only on a branch switch, including the six optional bays.
 const palettes=[
 ['#106251','#398668','#f7d05a','#132f32'],['#c25646','#eb915c','#ffdd79','#703654'],
 ['#80bee0','#c1e7ee','#fff8eb','#485595'],['#bb5833','#eeaf68','#53e0ce','#72223a'],
 ['#934438','#c07149','#f0c977','#104943'],['#563269','#8b498d','#ff95b1','#271d47'],
 ['#0d5457','#307a79','#ffd463','#172c42'],['#343259','#5c568e','#b8e2ff','#242344'],
 ['#164160','#21587d','#72ffec','#0d1835']
 ];
 const tileSize=64;
 const floor=texture(20*tileSize,27*tileSize,()=>{}),paving=new T.MeshLambertMaterial({map:floor});
 const mural=texture(1152,192,()=>{});
 function styleBranch(id){
 const [a,b,c,d]=palettes[id-1],ctx=floor.image.getContext('2d');
 ctx.fillStyle=d;ctx.fillRect(0,0,1280,1728);
 for(let i=0;i<20;i++)for(let j=0;j<27;j++){
 const x=i*64,y=j*64;
 ctx.fillStyle=(i+j)%2?a:b;ctx.fillRect(x+1,y+1,62,62);
 ctx.strokeStyle=c+'77';ctx.lineWidth=2;ctx.beginPath();
 if(id%3===1){ctx.moveTo(x+3,y+32);ctx.lineTo(x+32,y+3);ctx.lineTo(x+61,y+32);ctx.lineTo(x+32,y+61);ctx.closePath()}
 if(id%3===2){for(let k=0;k<3;k++){ctx.moveTo(x+3,y+6+k*21);ctx.lineTo(x+61,y+6+k*21)}}
 if(id%3===0)ctx.arc(x+32,y+32,21,0,2*PI);
 ctx.stroke()
 }
 // A painted roundel in the centre aisle ties the store sign to the floor.
 ctx.save();ctx.translate(640,(4.5+(id===1?2.85:3.5+1.5*Floor.included(id)))*tileSize);
 const radius=id===1?84:152;
 ctx.fillStyle=d;ctx.strokeStyle=c;ctx.lineWidth=6;
 ctx.beginPath();ctx.arc(0,0,radius,0,2*PI);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.arc(0,0,radius-13,0,2*PI);ctx.stroke();
 ctx.drawImage(logo.image,-radius*.51,-radius*.73,radius*1.02,radius*1.02);
 ctx.textAlign='center';ctx.fillStyle=c;ctx.font='bold '+Math.round(radius*.31)+'px Bangers';
 ctx.fillText(stores[id-1].name,0,radius*.59,radius*1.26);ctx.restore();
 floor.needsUpdate=true;
 const m=mural.image.getContext('2d');
 m.fillStyle=d;m.fillRect(0,0,1152,192);
 const circle=(x,y,r,color)=>{m.fillStyle=color;m.beginPath();m.arc(x,y,r,0,2*PI);m.fill()};
 for(let j=0;j<9;j++){
 m.save();m.translate(64+j*128,103);
 m.fillStyle=b;m.strokeStyle=c;m.lineWidth=6;
 if(id===1||id===7){
 for(let i=-3;i<=3;i++){m.save();m.rotate(i*.45);m.beginPath();m.ellipse(0,-22,9,54-7*Math.abs(i),0,0,2*PI);m.fillStyle=i%2?c:b;m.fill();m.restore()}
 if(id===7){m.fillStyle=c;m.fillRect(-44,23,88,18);circle(0,30,7,d)}
 }else if(id===2||id===4){
 circle(0,-21,48,c);
 for(let i=0;i<4;i++){m.fillStyle=d;m.fillRect(-49,-18+i*11,98,i+1)}
 if(id===4){m.fillStyle=a;m.fillRect(-63,-10,43,92);m.fillRect(19,18,54,64)}
 }else if(id===3){
 for(const x of [-32,0,32])circle(x,12-Math.cos(x)*23,x?24:38,c);
 m.fillStyle=c;m.fillRect(-35,4,70,28)
 }else if(id===5){
 for(let i=0;i<3;i++){m.beginPath();m.moveTo(0,-84+i*37);m.lineTo(-50,5+i*35);m.lineTo(50,5+i*35);m.fillStyle=i%2?c:b;m.fill()}
 }else if(id===6){
 for(let i=0;i<3;i++){m.beginPath();m.arc(0,12,55-i*12,PI,2*PI);m.stroke()}
 m.fillRect(-30,16,60,8)
 }else{
 for(let i=0;i<9;i++)circle((i*47)%126-63,(i*71)%180-90,2+i%3,c);
 circle(0,0,41,c);
 if(id===8)circle(15,-15,39,d);
 else{m.beginPath();m.ellipse(0,0,60,14,-.42,0,PI);m.stroke()}
 }
 m.restore()
 }
 mural.needsUpdate=true;
 const sign=fascia.image.getContext('2d');
 sign.fillStyle=d;sign.fillRect(0,0,1280,240);
 sign.lineWidth=7;sign.strokeStyle=c;sign.strokeRect(5,5,1270,230);
 sign.fillStyle=b;
 for(let k=0;k<18;k++){
 sign.globalAlpha=.21;sign.beginPath();sign.moveTo(195+k*74,10);sign.lineTo(126+k*74,230);sign.lineTo(155+k*74,230);sign.lineTo(224+k*74,10);sign.fill()
 }
 sign.globalAlpha=1;sign.drawImage(logo.image,36,21,196,196);
 sign.font='145px Bangers';sign.textAlign='center';sign.strokeStyle='#121623';sign.lineWidth=16;
 sign.strokeText(stores[id-1].name,739,171,946);sign.fillStyle=c;sign.fillText(stores[id-1].name,739,168,946);
 fascia.needsUpdate=true;
 const canvas=awning.image.getContext('2d');
 for(let k=0;k<10;k++){canvas.fillStyle=k%2?c:a;canvas.fillRect(k*60,0,60,180)}
 awning.needsUpdate=true;
 sun.color.set(id===2||id===4||id===5?0xffd6a1:id===3||id>=8?0xbcdeff:0xfff2d2)
 }
 function pave(parent,x,z,w,h){
 const geom=new T.PlaneGeometry(w,h),uv=geom.attributes.uv;
 for(let i=0;i<uv.count;i++){
 const X=x+(uv.getX(i)-.5)*w,Z=z+(.5-uv.getY(i))*h;
 uv.setXY(i,(X+10)/20,(22.5-Z)/27)
 }
 const tiles=new T.Mesh(geom,paving);
 tiles.rotation.x=-PI/2;tiles.position.set(x-parent.position.x,-.022,z-parent.position.z);
 tiles.receiveShadow=true;parent.add(tiles)
 }
 box(shell,ink,0,-.26,0,14,.46,9);
 pave(s,0,0,14,9);
 const edge=[-3.5,3.5].map(x=>{
 const g=group(s,x,0,4.5);
 box(g,0x5c3444,0,-.012,-.09,7,.015,.16);
 box(g,teal,0,.09,.015,7,.21,.12);
 box(g,gold,0,.23,.015,7,.07,.14);
 box(g,gold,0,-.22,.015,7,.12,.035);batch(g,false);return g
 });
 const sections=Array.from({length:12},(_,i)=>{
 const g=group(s),preview=group(s),x=i%2?3.5:-3.5,z=6+3*(i>>1);
 box(g,ink,x,-.26,z,7,.46,3);pave(g,x,z,7,3);
 // Match the side walls to each purchased run. Only exposed seams get a partition.
 const side=i%2?1:-1;
 const partition=group(s);
 function wall(parent,X){
 box(parent,teal,X,1,z,.16,2.04,3);
 box(parent,ink,X,.13,z,.18,.26,3);
 box(parent,gold,X,2.04,z,.2,.13,3);
 box(parent,wood,X,1,z+1.423,.205,2.09,.15);
 for(const offset of [-.75,0,.75])box(parent,0x137575,X,.97,z+offset,.169,1.76,.052);
 }
 wall(g,side*7);wall(partition,0);batch(partition,false);
 for(const d of [-1,1]){
 box(preview,gold,x+d*3.43,.04,z,.14,.08,3);
 box(preview,gold,x,.04,z+d*1.43,7,.08,.14)
 }
 batch(g,false);batch(preview,false);return {g,preview,partition}
 });
 box(shell,0x884555,2.4,2.75,-4.3,9.35,5.55,.32);
 box(shell,teal,2.38,.84,-4.02,9.42,1.65,.18);
 for(let i=0;i<23;i++)box(shell,0x155667,-2+i*.4,.87,-3.91,.07,1.6,.08);
 box(shell,cream,2.4,1.71,-3.91,9.33,.12,.19);
 for(const x of [-7,-4.58,-2.24,7])box(shell,0x462237,x,2.77,-4,.21,5.55,.35);
 const dividers=[-7,7].map(x=>{
 const g=group(s);
 box(g,teal,x,1.06,0,.24,2.12,9);
 box(g,gold,x,2.17,0,.3,.17,9);
 box(g,wood,x,3.6,-2.88,.24,3,2.76);
 batch(g,false);return g
 });
 for(const y of [.16,3.39,5.22])box(shell,0x236476,-4.63,y,-4.05,4.62,.17,.32);
 for(let i=0;i<10;i++){
 box(shell,i%2?0xffe092:0xec443c,-6.79+i*.481,4.81,-3.9,.482,.21,1.11,.29);
 box(shell,i%2?0xffe092:0xec443c,-6.79+i*.481,4.54,-3.39,.482,.38,.1)
 }
 box(shell,0x285469,-5.8,.32,-3.94,2.34,.64,.25);
 for(const x of [-6.72,-4.89]){
 box(shell,cream,x,2.1,-3.87,.043,1.12,.06,0,0,-.47,false)
 }
 box(shell,0x2a5359,-3.35,.008,-3.01,2.04,.038,1.7);
 word(shell,'WELCOME',-3.35,.039,-3.01,1.8,.52).rotation.x=-PI/2;
 const bell=group(shell,-3.31,3.35,-3.75);
 cyl(bell,gold,0,-.23,0,.19,.32,8,.47);rock(bell,cream,0,-.39,0,.08,.08,.08);
 batch(bell,false);
 const doorStates=['CLOSED','OPEN'].map((txt,i)=>word(shell,txt,-5.76,2.09,-3.81,1.86,.74,i?'#aff535':'#ff6650','#20192e'));
 const awning=texture(600,180,()=>{}),fascia=texture(1280,240,()=>{});
 decal(shell,awning,-4.626,4.54,-3.32,4.81,.38);
 decal(shell,awning,-4.626,4.92,-3.87,4.81,1.15,.29-PI/2);
 const art=decal(shell,mural,2.39,2.5,-3.87,9.1,1.55);
 const accents=[];
 const banner=group(shell,2.4,4.21,-3.78);
 box(banner,ink,0,0,0,8.35,1.87,.3);
 box(banner,gold,0,0,.16,8.11,1.62,.09);
 box(banner,0x282036,0,0,.24,7.95,1.46,.09);
 decal(banner,fascia,0,0,.34,7.96,1.47);
 for(let i=0;i<12;i++)for(const y of [-.82,.82])rock(banner,0xffed92,-3.82+i*.69,y,.24,.06,.06,.068,false);
 for(const x of [-5.16,5.86]){
 const lamp=group(shell,x,4.19,-2.1);
 cyl(lamp,ink,0,.86,0,.029,1.64);
 cyl(lamp,gold,0,.03,0,.53,.46,12,.37);
 cyl(lamp,0xffefa1,0,-.23,0,.45,.08,12)
 }
 for(let j=0;j<4;j++){
 const panel=group(s);accents.push(panel);
 box(panel,[0xa55347,0x743663,0x1ab696,0x2d4976][j],2.39,2.5,-4.07,9.1,1.53,.14);
 for(let i=0;i<7;i++){
 const x=-1.45+i*1.26;
 if(j===1){cyl(panel,ink,x,2.52,-3.897,.53,.092,16,1,PI/2);cyl(panel,i%2?gold:teal,x,2.52,-3.827,.23,.08,12,1,PI/2)}
 else if(j===3){box(panel,cream,x,2.55,-3.939,1,1.22,.08);decal(panel,logo,x,2.55,-3.871,.89,.89)}
 else box(panel,j?0xb8fc80:0x702f3c,x,2.51,-3.95,j?.24:.055,1.34,.07,0,0,j?-.35:0)
 }
 batch(panel,false)
 }
 // Cabinet, till lanes and back room crates.
 const rack=group(s,-4.23,0,.33);
 shade(rack,0,0,5.81,2.85);
 box(rack,ink,0,.59,0,4.41,1.16,1.32);
 box(rack,0x197e7c,0,.64,.67,4.18,.82,.13);
 box(rack,cream,0,1.2,0,4.54,.18,1.47);
 box(rack,wood,0,1.46,-.58,4.4,.38,.18);
 word(rack,'FRESH PICKS',0,.69,.755,2.3,.63,'#ffdf56');
 for(const x of [-1.71,1.71])decal(rack,logo,x,.64,.755,.63,.63);
 batch(rack,true);
 const spot=group(rack);
 for(const dx of [-1.95,1.95]){
 cyl(spot,ink,dx,2,-.66,.055,3.91);
 bar(spot,gold,[dx,3.88,-.66],[dx*.77,3.88,-.03],.072);
 cyl(spot,blue,dx*.77,3.72,0,.245,.34,9,.72);
 cyl(spot,0xffee89,dx*.77,3.523,0,.207,.07,9);
 }
 batch(spot,true);
 const extension=group(rack,0,1.88,-.55);
 box(extension,teal,0,.15,-.23,4.41,1.07,.17);
 box(extension,cream,0,.24,.03,4.46,.15,.89);batch(extension,false);
 const wings=[-1,1].map((side,index)=>{
 const g=group(s,side*8.5,0,0);
 box(g,ink,0,-.26,0,3,.46,9);
 pave(g,side*8.5,0,3,9);
 box(g,0x5c3444,0,-.012,4.41,3,.015,.16);
 box(g,gold,0,-.22,4.515,3,.12,.035);
 box(g,plum,0,2.5,-4.3,3.16,5,.34);
 box(g,teal,side*1.49,1,0,.18,2,8.9);
 box(g,gold,side*1.49,2,0,.22,.14,9);
 box(g,teal,0,.41,4.46,3,.84,.15);
 box(g,gold,0,.86,4.46,3,.1,.16);
 box(g,blue,0,1,-2,2.94,2,.93);
 word(g,index?'ANNEX':'EAST WING',0,3.75,-4,2.87,.76);
 for(const y of [2,2.85])box(g,cream,0,y,-1.95,3,.14,1);
 batch(g,false);return g
 });
 const shelf=[];
 for(let i=0;i<24;i++){
 const slot=group(i<8?rack:s,(i%4-1.5)*.962,i<4?1.32:2.21,i<4?.08:-.465);
 const lit=group(slot);box(lit,gold,0,-.02,0,.88,.068,.48);batch(lit,false);
 shelf.push({slot,lit})
 }
 const tills=[],staff=[];
 for(let i=0;i<2;i++){
 const x=1.09+i*3.47,till=group(s,x,0,-.65);
 shade(till,0,0,4.46,2.97);
 box(till,ink,0,.61,0,3.19,1.19,1.34);
 box(till,wood,0,.68,.7,3.1,1.01,.08);
 for(let l=-3;l<=3;l++)box(till,0xe68349,l*.405,.68,.76,.378,.95,.072);
 box(till,0xffbc63,0,1.29,0,3.33,.18,1.55);
 box(till,teal,0,.69,.85,2.11,.71,.1);
 const staffPlate=word(till,i?'NIA  •  02':'JO  •  01',0,.69,.94,1.95,.55,'#ffea9a');
 const vacant=word(till,'HIRE',0,.69,.945,1.89,.56,'#ff6254','#302036');
 box(till,blue,-.85,1.56,0,.93,.34,.8);
 box(till,cream,-.85,1.83,0,.92,.29,.62,-.24);
 box(till,ink,-.85,1.91,.315,.81,.27,.05,-.24);
 word(till,'$ KC',-.85,1.91,.365,.56,.26,'#80ff86');
 const drawer=group(till,-.85,1.547,.32);
 box(drawer,ink,0,0,0,.86,.07,.74);
 box(drawer,0x838598,0,0,.36,.95,.18,.11);
 const notes=[];
 for(let j=0;j<8;j++){
 const note=group(drawer,(j%2-.5)*.38,.06+.036*Math.floor(j/2),0);
 box(note,0x77dd68,0,0,0,.35,.043,.52);box(note,0xffd542,0,.025,0,.35,.02,.094);
 batch(note,false);notes.push(note)
 }
 batch(drawer,false);
 const receipt=group(till,-.87,1.98,0);box(receipt,cream,0,.2,0,.29,.51,.028,-.34);batch(receipt,false);
 batch(till,false);tills.push({till,drawer,notes,receipt,vacant,staffPlate});
 
 batch(till,false)
 }
 const safe=group(shell,5.23,0,-3.41);
 box(safe,blue,0,.93,0,2.9,1.86,.98);box(safe,ink,0,1,.48,2.63,1.34,.11);
 word(safe,'VAULT',0,1.98,0,1.84,.48);
 const bundles=[];
 for(let i=0;i<15;i++){
 const a=group(safe,(i%5-2)*.482,.51+Math.floor(i/5)*.34,.61);
 box(a,0x68bf49,0,0,0,.44,.292,.28);box(a,0xffc249,0,0,0,.11,.33,.32);batch(a,false);bundles.push(a)
 }
 for(let i=0;i<4;i++){
 const crate=group(shell,-1.39+(i%2)*1.14,.42+Math.floor(i/2)*.84,-3.21);
 box(crate,wood,0,0,0,1.13,.8,.87);box(crate,gold,0,0,.46,.97,.5,.06);
 decal(crate,logo,0,0,.51,.48,.48)
 }
 const palms=[];
 for(const x of [-6.32,6.32]){
 const pot=group(s,x,0,3.39);palms.push(pot);
 cyl(pot,wood,0,.44,0,.37,.87,9,1.43);cyl(pot,0xffbe74,0,.86,0,.56,.16,9);
 for(let i=0;i<9;i++)leaf(pot,[0,.88,0],i*2.41,-.37-i*.112,1.13,0,i%3);batch(pot,false)
 }
 batch(shell,false);
 for(const g of [rack,safe,...tills.map(a=>a.till)])g.traverse(m=>{if(m.isMesh&&!m.material.map)m.castShadow=true});
 // Keep soft contact shadows even when the renderer is in low quality mode.
 const chips=new Map();
 function chip(txt){
 if(!chips.has(txt)){
 const map=texture(384,96,(c,w,h)=>{
 c.fillStyle='#20152c';c.beginPath();c.roundRect(4,3,w-8,h-7,20);c.fill();
 c.strokeStyle=txt.includes('Sad')?'#ff8863':'#daaeff';c.lineWidth=5;c.stroke();
 c.font='55px Bangers';c.textAlign='center';c.fillStyle='#fff0cd';c.fillText(txt,w/2,67,w-28)
 });
 chips.set(txt,new T.SpriteMaterial({map,depthTest:false,depthWrite:false}))
 }
 return chips.get(txt)
 }

 const packs=new Map();
 function packet(h){
 if(packs.has(h))return packs.get(h).clone();
 const a=new T.Group();
 if(h<0){
 const k=Workshop.kind(-h);
 if(k===8){
 box(a,0x6d3099,0,.399,0,.65,.756,.138);
 for(const y of [.047,.755])box(a,gold,0,y,0,.68,.088,.16);
 decal(a,logo,0,.48,.074,.45,.45);word(a,'CARDS',0,.194,.08,.59,.173)
 }else if(k===4){
 rock(a,0x37dbc9,0,.25,0,.296,.28,.25);cyl(a,0x79fbe8,0,.592,0,.118,.53,9);
 for(const y of [.06,.84])cyl(a,0x2e3f78,0,y,0,y<.2?.29:.169,.084,10);
 bar(a,0x3881b5,[.12,.28,0],[.29,.526,0],.057);cyl(a,gold,.288,.56,0,.077,.127,7,1.35)
 }else if(k===5){
 bar(a,0x9b42d6,[-.27,.37,0],[.211,.113,0],.094);
 rock(a,0xff7bae,.214,.172,0,.178,.164,.166);
 cyl(a,plum,.214,.302,0,.114,.046);
 for(let j=0;j<3;j++)cyl(a,gold,-.08+j*.075,.266-j*.039,0,.107,.025,9,1,0,1.09)
 }else if(k===6){
 for(let j=0;j<4;j++)cyl(a,j%2?gold:ink,0,.075+j*.145,0,.333,.145,12)
 }else{
 const color=[0x9a5328,0xe63773,0x613035,0x853d9a,0,0,0,cream][k];
 box(a,color,0,.295,0,.712,.571,.325);
 box(a,gold,0,.557,0,.741,.067,.352);
 if(k===1)for(const x of [-.191,0,.191])rock(a,0xffbd3f,x,.315,.17,.089,.14,.069);
 else word(a,['HASH','','BITES','CHOCO','','','','PAPERS'][k],0,.297,.172,.638,.307)
 }
 batch(a,false);packs.set(h,a);return a.clone()
 }
 const bag=baggie(h);packs.set(h,bag);return bag.clone()
 }
 // Retail fixtures and cosmetics, batched separately from the shoppers.
 function bottle(parent,x,y,z,color,h=.46){
 cyl(parent,color,x,y+h*.45,z,.119,h*.9,8,.94);
 cyl(parent,cream,x,y+h*.47,z,.121,h*.34,8);
 cyl(parent,ink,x,y+h*.94,z,.124,h*.14,8)
 }
 const wares=[0xef6253,0xf9c721,0x28c7bc,0x6f9e32,0xec5eab,0x8a68cd];
 const lounge=group(s,4.41,0,-.63);
 box(lounge,plum,0,.62,0,3.12,1.24,1.11);
 box(lounge,teal,0,.668,.57,2.95,.94,.12);
 box(lounge,cream,0,1.28,0,3.24,.116,1.21);
 word(lounge,'GLASS  &  GIFTS',0,.698,.654,2.69,.53);
 batch(lounge,true);
 const gifts=[5000,6000,7000,8000].map((id,i)=>{
 const p=packet(-id);lounge.add(p);p.position.set(i*.77-1.15,1.34,.02);return p
 });
 const wall=group(s);
 const board=texture(1024,210,(c,w,h)=>{
 c.fillStyle='#202338';c.fillRect(0,0,w,h);
 c.fillStyle='#fcdea0';c.textAlign='center';c.font='59px Bangers';
 for(const [i,txt] of ['HOUSE PICKS','CANDY CLUB','FRESH GLASS'].entries()){
 const x=i*340+170;
 c.strokeStyle='#a68a57';c.lineWidth=6;c.strokeRect(x-164,6,328,198);
 c.fillStyle=['#a8e561','#ff7585','#70f7eb'][i];c.fillText(txt,x,68);
 for(let j=0;j<3;j++){
 c.fillStyle='#fff8ce';c.fillRect(x-124,96+j*32,135+(i*57+j*19)%62,7);
 c.fillStyle='#ffd87b';c.fillRect(x+82,94+j*32,36,9)
 }
 }
 });
 decal(wall,board,2.35,2.51,-3.824,7.4,1.41);
 const ivory=0xffedae;
 const hang=(g,x,y,z,seed)=>{
 for(const d of [-1,1])bar(g,ink,[x+d*.31,y+.147,z],[x,y+1.27,z],.019);
 cyl(g,seed%2?wood:teal,x,y,z,.252,.41,9,1.36);
 cyl(g,cream,x,y+.13,z,.34,.072,9);
 for(let j=0;j<7;j++){
 const a=j*2.4;
 rock(g,j%2?0x40862a:0x92b732,x+Math.cos(a)*.284,y+.257,z+Math.sin(a)*.274,.214,.151,.223,false);
 if(j%2===0)for(let k=0;k<4;k++)rock(g,k%2?0x1a7752:0x96c037,x+Math.cos(a)*.398,y+.127-k*.155,z+Math.sin(a)*.39,.109,.133,.124,false)
 }
 };
 hang(shell,-6.57,3.43,-2.07,1);hang(shell,6.49,3.59,-1.67,0);
 
 for(const x of [-6.93,6.93]){
 const side=Math.sign(x),g=group(shell,x,0,-.68,-side*PI/2);
 g.scale.z=.56;
 box(g,plum,0,.84,0,3.92,1.66,.39);
 for(let j=0;j<3;j++){
 box(g,wood,0,.39+j*.59,.17,3.99,.09,.56);
 for(let k=0;k<11;k++)bottle(g,-1.73+k*.343,.451+j*.59,.151,wares[(k+j)%6],.37+(k%3)*.05)
 }
 }
 for(let j=0;j<7;j++){
 const x=-6.85+j*.7;
 bar(shell,ink,[x,4.15,-3.79],[x+.7,4.15,-3.79],.023);
 rock(shell,j%2?0xffc42b:0xfff6b0,x,4.053,-3.79,.063,.103,.074,false)
 }
 for(const [i,a] of tills.entries()){
 const g=a.till;
 cyl(g,0xf4d399,1.22,1.59,-.31,.142,.44,9,1.16);
 cyl(g,plum,1.22,1.824,-.31,.173,.076,9);
 cyl(g,teal,1.22,1.609,-.31,.159,.13,9);
 for(let j=0;j<3;j++)box(g,j===1?gold:ivory,.949,1.408+j*.044,.304,.54,.036,.342,0,.12*j,0);
 const sign=group(g,1.03,1.594,.048,-.17);
 box(sign,ink,0,0,0,.614,.407,.061);
 word(sign,i?'VIP':'TIPS',0,.004,.039,.49,.305,'#b3ff90');
 batch(g,true)
 }
 const upgrades=[group(s),group(s),group(s),group(s)];
 const [neon,posters,garland,radio]=upgrades;
 for(const x of [-6.93,6.93]){
 const g=group(neon,x,2.19,0);
 box(g,0x5dfffc,0,.082,0,.11,.128,8.61);
 box(g,0xf73dad,0,-.09,0,.131,.116,8.62);
 }
 for(const dx of [-1,1]){
 const g=group(posters,6.69*dx,3.24,-2.89,-dx*1.18);
 box(g,ink,0,0,0,1.41,1.87,.097);
 box(g,dx===1?0xe34257:0x297981,0,0,.057,1.28,1.74,.055);
 decal(g,logo,0,.196,.094,1.12,1.12);
 word(g,dx===1?'NIGHT SHIFT':'KUSH CLUB',0,-.56,.111,1.12,.37)
 }
 for(let j=0;j<26;j++){
 const x=-6.94+j*.55,y=5.66-Math.abs(Math.sin(j/25*2*PI))*.43;
 bar(garland,ink,[x,y,-2.83],[x+.55,5.66-Math.abs(Math.sin((j+1)/25*2*PI))*.43,-2.83],.018);
 rock(garland,wares[j%6],x,y-.12,-2.83,.106,.148,.117)
 }
 for(const x of [-6.38,6.38]){
 const g=group(radio,x,0,1.94);
 box(g,blue,0,.75,0,.917,1.55,.71);
 for(const y of [.49,1.19]){
 cyl(g,ink,0,y,.378,.31,.081,12,1,PI/2);
 cyl(g,gold,0,y,.445,.146,.076,9,1,PI/2)
 }
 }
 batch(shell,false);[wall,...upgrades].forEach(g=>batch(g,false));

 function outfit(i){
 const model=new T.Group(),body=group(model),head=group(body,0,2.15,0);
 const shirt=[0xca305f,0xff7722,0x8642b5,0x254d82,0x22b99b,0xecaa2f,0x4776dd,0xffc925,0xeb4b23,0x3370bf,0x64e7af,0xfe86b1,0x732598,0xfff7ab,0x3adcd7][i];
 const skin=[0xc16a43,0xf9bf83,0x834638,0x9e553b,0xe79763,0x904534,0xf0b782,0x895337,0xf5a878,0xee9855,0x915034,0xd4956d,0x6e3422,0x7ed542,0xb294ff][i],hair=[0x352237,0x703328,0x231934,0x291932,0x4a2026,0x31182b,0xeb6743,0x992544,0xffdf83,0x24222a,0x251913,0x294576,0xd6a071,0x51873a,0x5e3789][i];
 const legs=[],arms=[];
 for(const d of [-1,1]){
 const leg=group(body,d*.173,.96,0);legs.push(leg);
 box(leg,i===2?0x335174:blue,0,-.38,0,.286,.82,.337);
 box(leg,ink,0,-.818,.064,.32,.223,.506);
 box(leg,cream,0,-.91,.079,.338,.07,.552);batch(leg,false);
 const arm=group(body,d*.419,1.665,0);arms.push(arm);
 cyl(arm,shirt,0,-.201,0,.164,.49,7,1.15);
 cyl(arm,skin,0,-.57,.008,.114,.39,7,1.13);
 rock(arm,skin,0,-.779,.045,.152,.181,.147);batch(arm,false)
 }
 cyl(body,shirt,0,1.365,0,.369,.854,8,1.18);
 box(body,ink,0,1.39,.37,.044,.749,.047);
 box(body,i>=4&&i<=6?0x243346:cream,0,1.276,.373,.56,.58,.062);
 if(i>=4&&i<=6){decal(body,logo,0,1.314,.415,.43,.43);box(body,cream,-.215,1.648,.364,.2,.122,.047)}
 else box(body,shirt,0,1.38,.421,.21,.153,.041);
 cyl(body,skin,0,1.856,0,.21,.33,9);
 rock(head,skin,0,0,0,.453,.485,.405);
 rock(head,skin,0,-.033,.393,.086,.107,.077,false);
 for(const d of [-1,1]){
 rock(head,skin,d*.405,-.046,0,.086,.103,.097);
 box(head,cream,d*.171,.031,.369,.148,.129,.05,0,d*.24);
 box(head,ink,d*.149,.028,.401,.075,.099,.028,0,d*.25);
 box(head,hair,d*.17,.147,.355,.192,.055,.064,0,d*.21,-d*.08);
 if(i===0||i===3||i===8||i===12){
 const rim=loopMesh(head,.122,.024,ink);rim.position.set(d*.167,.025,.411)
 }
 if(i===0||i===5)cyl(head,gold,d*.423,-.176,.039,.054,.142,6)
 }
 path(head,[[-.132,-.169,.338],[0,-.202,.345],[.135,-.149,.329]]);
 rock(head,hair,0,.312,-.06,.476,.286,.456);
 if(i>=13){head.scale.set(1.32,1.18,1.15);for(const side of [-1,1]){bar(head,skin,[.17*side,.24,0],[.37*side,.81,0],.034);rock(head,shirt,.37*side,.81,0,.095,.095,.095);rock(head,ink,.2*side,.06,.37,.155,.196,.087)}}else if(i===0||i===5||i===7||i===10){
 for(let k=0;k<8;k++)rock(head,hair,.352*Math.sin(k),.337+.073*Math.cos(3*k),.33*Math.cos(k),.199,.224,.187);
 rock(head,hair,0,.619,-.182,.321,.272,.24);box(head,i?gold:0xff497b,0,.432,0,.829,.096,.68)
 }else if(i===1||i===9){
 cyl(head,gold,0,.397,0,.498,.295,10,.73);
 for(let k=-1;k<=1;k++)box(head,ink,k*.181,.446,.042,.068,.268,.75)
 }else if(i===2||i===11){
 for(let k=-1;k<=1;k++)rock(head,0x3e134a,k*.33,.125,-.213,.246,.628,.307);
 cyl(head,0xe1445e,0,.396,.074,.554,.236,9,.69,0,-.12)
 }else{
 cyl(head,i===3?blue:shirt,0,.38,0,.462,.248,11,.78);
 box(head,i===3?ink:shirt,0,.292,.379,.809,.072,.489);
 if(i===3)rock(head,hair,0,-.264,.106,.386,.263,.29)
 }
 batch(head,false);batch(body,false);
 const paper=group(body);
 box(paper,0xd08a43,0,-.298,0,.535,.59,.295);
 box(paper,cream,0,0,0,.581,.082,.313);
 decal(paper,logo,0,-.316,.16,.365,.365);
 const handle=loopMesh(paper,.131,.026,0x754032);handle.position.y=.064;
 batch(paper,false);
 const carry=group(body);
 const scale=[1.03,.978,1,1.083,.99,.99,.96,1.04,1.09,.98,1.02,.95,1.06,.96,1][i];body.scale.setScalar(scale);
 return {model,body,head,legs,arms,paper,carry}
 }
 const templates=Array.from({length:15},(_,i)=>outfit(i));
 function person(i){
 const src=templates[i],root=group(s),dict=new Map();
 shade(root,0,0,1.98,1.32);
 const body=src.body.clone();root.add(body);
 body.traverse(m=>{if(m.isMesh&&!m.material.map)m.castShadow=true});
 const caption=new T.Sprite(chip('...'));root.add(caption);caption.scale.set(2.06,.515,1);caption.position.y=3.26;caption.renderOrder=6;caption.visible=false;
 function pair(a,b){dict.set(a,b);a.children.forEach((c,j)=>pair(c,b.children[j]))}
 pair(src.body,body);
 return {root,body,caption,head:dict.get(src.head),legs:src.legs.map(m=>dict.get(m)),arms:src.arms.map(m=>dict.get(m)),paper:dict.get(src.paper),carry:dict.get(src.carry)}
 }
 function display(g,id){
 const hue=id==null?null:id>=1000?-id:parseInt(Yard.seedColor(id).slice(1),16);
 if(g.userData.hue===hue)return;
 if(g.userData.pack)g.remove(g.userData.pack);
 g.userData.hue=hue;g.userData.pack=hue?packet(hue):null;
 if(hue)g.add(g.userData.pack)
 }
 function pose(a,x,z,angle,walk,t,reach=0,pack=null,paid=false){
 const stride=state.still?0:Math.sin(t*10)*walk;
 a.root.position.set(x,0,z);a.root.rotation.y=angle;
 a.body.position.y=state.still?0:.053*Math.abs(stride)+.012*Math.sin(t*4);
 a.head.rotation.y=.16*Math.sin(t*2);a.head.rotation.x=reach*.18;
 a.legs[0].rotation.x=stride*.47;a.legs[1].rotation.x=-stride*.47;
 a.arms[0].rotation.x=-stride*.39-reach*1.35;
 a.arms[1].rotation.x=pack!=null?-1.16:paid?-.29:stride*.39;
 display(a.carry,pack);a.carry.position.set(.36,1.11,.82);a.carry.scale.setScalar(.73);
 a.paper.visible=paid;a.paper.position.set(.48,.667,.298);
 a.paper.rotation.x=.19*stride
 }
 staff.push(person(4),person(5),person(6));
 const live=new Map(),ray=new T.Raycaster();
 const smooth=t=>Math.max(0,Math.min(1,t));
 function between(a,b,t){return a.map((x,i)=>x+(b[i]-x)*smooth(t))}
 function route(points,f){
 const lens=points.slice(1).map(([x,z],i)=>Math.hypot(x-points[i][0],z-points[i][1]));
 let remain=lens.reduce((a,b)=>a+b,0)*smooth(f);
 for(let i=0;i<lens.length;i++){
 if(remain<=lens[i]||i===lens.length-1){
 const a=points[i],b=points[i+1];
 return [...between(a,b,remain/(lens[i]||1)),Math.atan2(b[0]-a[0],b[1]-a[1]),1]
 }
 remain-=lens[i]
 }
 }
 function visitor(g,t,f){
 const net=!Build.active&&Build.route(f);
 if(net){
 const age=t-g.since,lane=Math.max(0,g.lane),desk=Build.pose(lane?'b':'a');
 if(g.phase==='enter')return route(net.enter,age/3);
 if(g.phase==='browse')return [...net.front,PI+Build.pose('rack').r*PI/2,0];
 if(g.phase==='line'){
 const path=net.lines[lane];
 if(age<2.5)return route(path,age/2.5);
 const slide=smooth((t-(g.moved??0))/.42);
 const [x,z]=route(path,1-Math.min(.85,(g.position+1-slide)*.24));
 return [x,z,PI+desk.r*PI/2,1-slide]
 }
 if(g.phase==='ready'||g.phase==='pay')return [...net.desks[lane],PI+desk.r*PI/2,0];
 const exit=g.lane<0?[...net.enter].reverse():net.exits[lane];
 return route(exit,age/4)
 }
 const age=t-g.since,x=1.09+3.47*g.lane,browse=[-4.78+g.side*1.72,1.89],till=[x,1.01];
 if(g.phase==='enter')return route([[-3.41,-6.3],[-3.41,-2.21],[-1.4,-1.53],[-1.4,1.92],browse],age/3);
 if(g.phase==='browse')return [...browse,PI,0];
 const q=Math.min(g.position??0,2.45);
 if(g.phase==='line'){
 const depth=1.01+1.24*q;
 if(age<2.5)return route([browse,[-1.3,2.08],[x,depth]],age/2.5);
 const slide=smooth((t-(g.moved??0))/.42);
 return [x,depth+(1-slide)*1.24,PI,1-slide]
 }
 if(g.phase==='pay'||g.phase==='ready')return [...till,PI,0];
 const left=g.sold==null?g.reason==='Empty shelf'?browse:[x,1.01+q*1.24]:till;
 return route([left,[left[0],3],[-1.47,2.98],[-1.49,-1.49],[-3.4,-2.43],[-3.4,-6.6]],age/4)
 }
 let lastId=-1,focus=new V(0,1.63,0),scale=1;
 function draw(f,name,follow,dt){
 const t=state.seconds;
 Build.place(rack,Build.pose('rack'));Build.place(lounge,Build.pose('b'));
 Build.place(palms[0],Build.pose('fernL'));Build.place(palms[1],Build.pose('fernR'));
 traffic.forEach((a,i)=>a.position.x=(((state.still?0:t)*(i===1?3.67:4.3)+i*15)%60-30)*(i===1?-1:1));
 if(lastId!==f.id){
 styleBranch(f.id);lastId=f.id;for(const a of live.values())a.root.removeFromParent();live.clear();scale=1;focus.set(0,1.63,0)
 }
 art.visible=!f.theme&&f.id!==1;wall.visible=!f.theme&&f.id===1;lounge.visible=!f.kit[2];
 gifts.forEach((p,i)=>p.visible=Workshop.count(f,5000+1000*i)>0);
 upgrades.forEach((g,i)=>g.visible=!!f.kit[11+i]);
 if(upgrades[2].visible)upgrades[2].position.y=state.still?0:.051*Math.sin(2.2*t);
 accents.forEach((g,i)=>g.visible=i===(f.theme?f.theme-4:0));
 doorStates.forEach((g,i)=>g.visible=!!i===f.open);
 bell.rotation.z=state.still?0:f.guests.some(g=>g.phase==='enter'&&t-g.since<1.5)?.42*Math.sin(t*13):0;
 spot.visible=!!f.kit[4];extension.visible=!!f.kit[8];
 bundles.forEach((a,i)=>a.visible=state.cash>=100*(i+1));
 for(let i=0;i<24;i++){
 const {slot,lit}=shelf[i];const p=f.stock[i];
 slot.visible=i>=8?!!f.kit[i>=16?10:9]:i<2||i<4&&!!f.kit[0]||!!f.kit[8];
 slot.visible=slot.visible&&i<Floor.baseSize(f);
 slot.position.x=(i%4-(f.kit[0]?1.5:.5))*.962;
 if(i>=8)slot.position.set((i>=16?8.64:-8.64)+(i%4-1.5)*.72,i%8<4?2.08:2.93,-1.91);
 display(slot,p?.id);lit.visible=!!p&&p.id===f.feature;
 }
 Furniture.draw(s,{box,cyl,bar,rock,batch,decal,label,shade},(slot,i)=>display(slot,f.stock[Floor.baseSize(f)+i]?.id));
 tills.forEach(({till,drawer,notes,receipt,vacant,staffPlate},i)=>{
 const desk=Build.pose(i?'b':'a');
 Build.place(till,desk);
 const serving=f.guests.find(g=>g.phase==='pay'&&g.lane===i),open=!i||!!f.kit[3],a=staff[i];
 till.visible=!i||!!f.kit[2];a.root.visible=open&&!Build.active;vacant.visible=!open;staffPlate.visible=open;
 const age=serving?(t-serving.since)*8/Floor.service(f):0;
 const elapsed=t-(f.receipts.find(r=>r.lane===i)?.at??-99);
 const hand=age>5.5?smooth((age-5.5)/1.3):elapsed<1?1-elapsed:0;
 drawer.position.z=.39+.54*(elapsed<1?1-elapsed:hand);receipt.visible=elapsed<1.25;
 receipt.position.y=2.02+.57*elapsed;
 notes.forEach((a,j)=>a.visible=state.cash>=(j+1)*10);
 pose(a,...Build.position(desk,0,-1.26),desk.r*PI/2,0,t,hand,hand>.39&&serving?(serving.extras?.[serving.scanned-1]||serving.pack).id:null)
 });
 const kit=staff[2];kit.root.visible=!!f.kit[1]&&!Build.active;
 const travel=f.trip?smooth(1-(f.trip.due-t)/2.5):0;
 const delivery=between([-.48,-2.5],Build.position(Build.pose('rack'),0,-1.28),travel);
 pose(kit,...delivery,Build.pose('rack').r*PI/2,f.trip?1:0,t,travel,f.trip?.pack.id);
 const extra=f.kit[10]?2:f.kit[9]?1:0,depth=Math.max(Floor.depth(f,0),Floor.depth(f,1));
 wings.forEach((g,i)=>g.visible=i<extra);dividers.forEach((g,i)=>g.visible=i>=extra);
 edge.forEach((trim,i)=>trim.position.z=4.5+3*Floor.depth(f,i));
 sections.forEach(({g,preview,partition},i)=>{
 const row=i>>1,side=i%2;
 g.visible=row<Floor.depth(f,side);
 partition.visible=g.visible&&row>=Floor.depth(f,1-side);
 preview.visible=f.previewSection>=15&&f.previewSection===15+i-2*Floor.included(f.id)
 });
 if(Build.active){
 for(const a of live.values())a.root.visible=false;
 renderer.render(s,Build.preview(s));return []
 }
 for(const [uid,a] of live)if(!f.guests.some(g=>g.uid===uid)){a.root.removeFromParent();live.delete(uid)}
 for(const g of f.guests){
 if(!live.has(g.uid))live.set(g.uid,person(g.who<4?g.who:g.who+3));
 const a=live.get(g.uid),[x,z,angle,walk]=visitor(g,t,f),age=t-g.since;
 a.root.visible=age>=0;
 const nameTag=regulars[g.who][0];
 a.caption.visible=!follow&&(g.phase==='browse'||g.phase==='pay'||g.phase==='leave'&&age<1.65);
 if(a.caption.visible){
 const status=g.mood?g.mood.matched?'Happy!':g.mood.offer?'No thanks':'Sad…':g.reason?'Left':g.sold!=null?'Paid':g.phase==='pay'?g.offerRep!=null?'Accepted!':g.matched===false?'Substitute':'Paying':g.want==null?'Hi!':CustomerRep.label(g.want)+'?';
 a.caption.scale.set(g.phase==='browse'?3.8:2.68,g.phase==='browse'?.85:.69,1);
 a.caption.material=chip(nameTag+' • '+status);
 }
 const reach=g.phase==='browse'?smooth(age):g.phase==='pay'?smooth(age*8/Floor.service(f)-6):0;
 pose(a,x,z,angle,walk,t+g.uid,reach,g.phase==='pay'&&age>.75*Floor.service(f)?null:(g.extras?.[g.scanned-1]||g.pack)?.id,g.sold!=null)
 // Animate the head and free arm after the ordinary walking pose has been applied.
 if(age<.88&&!Rewards.still()&&(g.phase==='pay'&&g.offerRep!=null||g.phase==='leave'&&g.mood?.offer)){
 const u=age/.88,beat=Math.sin(PI*u);
 if(g.mood?.matched===false){
 a.head.rotation.y+=.76*beat*Math.sin(PI*5*u);
 a.arms[0].rotation.x-=1.44*beat
 }else{
 a.head.rotation.x+=.51*beat*Math.sin(PI*4*u);
 a.arms[0].rotation.x-=2.35*beat
 }
 }
 }
 const target=live.get(follow)?.root.position,zoom=target?(cam.aspect<.8?.36:.53):1;
 const mix=state.still?1:1-Math.exp(-6*dt);
 scale+=(zoom-scale)*mix;focus.lerp(target?new V(target.x,1.49,target.z):new V(0,1.63,depth*1.5),mix);
 cam.aspect=innerWidth/innerHeight;
 const d=scale*Math.max(20.8+depth*3.7,(cam.aspect<.89?18:26.55)*(1+.18*extra)/cam.aspect+depth*1.8);
 const pitch=.469+.058*depth;
 const angle=.11+(1-scale)*1.75;
 cam.position.set(focus.x+d*Math.cos(pitch)*Math.sin(angle),focus.y+d*Math.sin(pitch),focus.z+d*Math.cos(pitch)*Math.cos(angle));
 cam.lookAt(focus);cam.updateProjectionMatrix();
 Showcase.render(s,cam,true);
 renderer.render(s,cam);
 const points=[];
 for(const g of f.guests)if(g.phase==='ready'){
 const v=live.get(g.uid).root.position.clone();v.y=3.19;v.project(cam);
 points[g.lane]={uid:g.uid,who:g.who,x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2}
 }
 return points
 }
 function pick(x,y){
 ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);
 for(const [uid,a] of live){
 const center=a.root.position.clone();center.y=1.45;
 if(ray.ray.distanceToPoint(center)<.944)return uid
 }
 const ground=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-1),new V());
 if(ground){
 const near=(p,w,d)=>Math.abs(ground.x-p.x)<(p.r%2?d:w)&&Math.abs(ground.z-p.z)<(p.r%2?w:d);
 if(near(Build.pose('rack'),2.45,1.46)||[...Build.extras('display'),...Build.extras('cases')].some(p=>near(p,1.14,.91)))return 'shelf';
 if(lounge.visible&&near(Build.pose('b'),1.8,1.39))return 'accessories';
 if(near(Build.pose('a'),1.8,1.39)||near(Build.pose('b'),1.8,1.39))return 'till'
 }
 return 0
 }
 function tillPoint(lane){
 const drawer=tills[lane]?.drawer;
 if(!drawer)return;
 const v=drawer.getWorldPosition(new V()).project(cam);
 return {x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2}
 }
 return {draw,pick,tillPoint}
}
