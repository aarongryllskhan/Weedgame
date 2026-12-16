'use strict';
// Batch each low-poly design once per finish. The two scenes reuse geometry and materials.
const Furniture=(()=>{
 const models=new Map(),layers=new WeakMap(),T=THREE;
 const colors=[0x13afa6,0xea5767,0xe09d35,0x9451cb,0x679e39];
 const cream=0xffe3ab,wood=0xa55532,coal=0x261d34,gold=0xffc63e,steel=0x55617a;
 function model(type,tint,{box,cyl,bar,rock,batch,decal,label,shade}){
 const key=type+':'+tint;
 if(models.has(key))return models.get(key);
 const g=new T.Group(),v=colors[tint];
 const b=(...args)=>box(g,...args),c=(...args)=>cyl(g,...args);
 const badge=(txt,x,y,z,w,h)=>decal(g,label(txt,'#ffdf62','#1d1630',150,Math.floor(w/h*200)),x,y,z,w,h);
 const feet=(w,d)=>{for(const i of [-1,1])for(const j of [-1,1])b(coal,i*w,.15,j*d,.115,.3,.11)};
 if(type==='chair'||type==='sofa'){
 const w=type==='chair'?1.31:2.65;
 feet(w/2-.21,.42);b(coal,0,.28,0,w,.22,1.18);b(v,0,.72,-.42,w,1.13,.32,-.1);
 for(const i of [-1,1])b(v,i*(w-.2)/2,.56,.03,.22,.64,1.16);
 b(v,0,.47,.16,w-.36,.27,.84);b(cream,0,.5,.586,w-.45,.034,.035);
 for(let i=0;i<Math.round(w*2);i++)c(gold,-w*.31+i*w*.62/(Math.round(w*2)-1),1.02,-.199,.05,.036,7,1,Math.PI/2);
 if(w>2)b(gold,-.75,.85,.15,.56,.6,.22,-.42,0,.23)
 }else if(type==='table'){
 feet(.68,.34);b(wood,0,.52,0,1.68,.15,.94);b(v,0,.605,0,1.54,.034,.81);
 for(let j=0;j<2;j++)b(j?gold:cream,-.37,.65+.05*j,.07,.49,.052,.57,0,.23*j);
 c(coal,.4,.8,-.12,.157,.32,9);c(gold,.4,.92,-.12,.161,.072,9)
 }else if(type==='book'){
 b(coal,0,1.14,-.3,1.85,2.28,.15);
 for(const i of [-1,1])b(v,i*.87,1.15,0,.13,2.3,.73);
 for(let j=0;j<4;j++){
 b(wood,0,.12+j*.71,0,1.68,.115,.75);
 if(j===3)break;
 for(let n=0;n<8;n++){
 const x=n*.193-.69,h=.42+.05*((n+j)%4),y=.179+j*.71;
 b(colors[(n+2*j)%5],x,y+h/2,.02,.18,h,.49);b(cream,x,y+h*.74,.272,.15,.052,.02)
 }
 }
 }else if(type==='cases'){
 b(coal,0,.92,-.42,2.16,1.84,.16);
 for(const x of [-1,1])b(v,x,.92,0,.13,1.84,.99);
 for(const y of [.16,.89,1.62])b(cream,0,y,0,2,.1,.98);
 for(const x of [-.6,0,.6])for(const y of [.5,1.22]){
 b(wood,x,y,.02,.55,.53,.73);b(gold,x,y,.39,.28,.15,.03)
 }
 badge('CASE STOCK',0,1.53,.5,1.8,.31)
 }else if(type==='display'){
 b(coal,0,.53,0,2.14,1.05,.99);b(v,0,.59,.49,2,.74,.09);
 b(cream,0,1.07,0,2.17,.12,1.03);b(wood,0,1.19,-.42,2.16,.19,.18);
 badge('TOP PICKS',0,.59,.545,1.61,.46);
 for(const x of [-.48,.48])b(gold,x,1.14,0,.83,.04,.65)
 }else if(type==='power'||type==='locker'){
 const w=type==='power'?1.15:1.63;
 b(coal,0,1,0,w,2,.86);
 for(let i=0;i<(type==='locker'?2:1);i++){
 const x=type==='locker'?i*.8-.4:0;
 b(v,x,1,.415,type==='locker'?.75:1,1.84,.09);
 for(let j=0;j<3;j++)b(coal,x,1.6+.09*j,.465,.45,.045,.035);
 b(cream,x+.19,.87,.504,.064,.32,.09);
 if(type==='locker')badge('KC',x,1.34,.472,.49,.26)
 }
 if(type==='power'){
 badge('POWER',0,1.34,.479,.85,.31);
 for(let i=0;i<3;i++)c(i?0xabff44:gold,-.28,.64+.17*i,.49,.067,.07,9,1,Math.PI/2)
 }
 }else if(type==='cactus'){
 c(v,0,.33,0,.326,.65,9,1.25);c(cream,0,.58,0,.42,.108,9);c(wood,0,.667,0,.381,.055);
 c(0x52b75b,0,1.19,0,.145,1.05,8);rock(g,0x63dc73,0,1.715,0,.146,.15,.146);
 for(const i of [-1,1]){
 const y=1.16+i*.15;
 bar(g,0x3c974c,[0,y,0],[i*.31,y,0],.092);
 c(0x59bb47,i*.31,y+.14,0,.092,.38,7)
 }
 rock(g,0xff5e88,0,1.88,0,.117,.103,.108)
 }else if(type==='lamp'){
 c(coal,0,.077,0,.342,.149,10);c(gold,0,1,0,.043,1.91,9);
 c(v,0,1.99,0,.4,.52,12,.62);c(cream,0,1.74,0,.41,.068,12);
 rock(g,0xffdc45,0,1.638,0,.136,.156,.136)
 }else if(type==='arcade'){
 b(coal,0,1,0,1.12,2,.8);b(v,0,.56,.39,1.03,1,.11);
 for(const i of [-1,1])b(v,i*.55,1.23,-.04,.08,1.83,.85);
 b(steel,0,1.47,.355,.96,.62,.15,-.17);b(0x38f5ea,0,1.48,.439,.83,.47,.035,-.17);
 badge('HIGH SCORE',0,1.933,.418,1,.24);
 b(coal,0,1.067,.39,1.11,.108,.37);
 c(gold,-.28,1.19,.49,.033,.18);rock(g,0xe63855,-.28,1.32,.49,.098,.09,.09);
 for(let i=0;i<3;i++)c(i?gold:v,.05+.15*i,1.14,.485,.061,.056)
 }else{
 b(v,0,.8,0,1.05,1.6,.73);b(coal,0,.86,.365,.96,1.4,.07);
 for(const y of [.53,1.23]){
 c(steel,0,y,.426,.321,.07,12,1,Math.PI/2);
 c(gold,0,y,.481,.19,.063,12,1,Math.PI/2)
 }
 }
 shade(g,0,0,1.82,1.3);batch(g,false);models.set(key,g);return g
 }
 function draw(scene,helpers,merchandise=null){
 let layer=layers.get(scene);
 if(!layer){layer=new T.Group();layers.set(scene,layer);scene.add(layer)}
 const items=Build.plan?.items||[];
 layer.visible=items.length>0;if(!layer.visible)return;
 let cursor=0,shelf=0;
 for(const item of items){
 if(item.stored)continue;
 let node=layer.children[cursor++];
 if(!node){node=new T.Group();layer.add(node)}
 node.visible=true;
 if(node.userData.kind!==item.type+item.tint){
 node.clear();node.userData.kind=item.type+item.tint;
 node.add(model(item.type,item.tint,helpers).clone());
 if(['display','cases'].includes(item.type))for(const x of [-.48,.48]){
 const slot=new T.Group();slot.position.set(x,item.type==='cases'?1.7:1.18,0);node.add(slot)
 }
 }
 Build.place(node,item);
 if(['display','cases'].includes(item.type)&&merchandise){
 const slots=item.type==='cases'?Floor.rackSize(state.floorData[Floor.index]):2;
 merchandise(node.children[1],shelf);merchandise(node.children[2],shelf+1);shelf+=slots
 }
 }
 for(;cursor<layer.children.length;cursor++)layer.children[cursor].visible=false
 }
 return {draw,finishes:colors.length,hide(scene){const l=layers.get(scene);if(l)l.visible=false}}
})();
