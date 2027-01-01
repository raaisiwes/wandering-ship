// Второй игрок: плюшевый космонавт, собранный из мягких форм.
import * as THREE from 'three';import {material} from './look.js';import {heroParts,bodyOf,heroReady,sipCycle} from './hero.js';
let FLOOR=null;export const setFloor=f=>{FLOOR=f;}; // высота пола под сиденьем, чтобы стопы стояли на полу
import {prop} from './props.js';import {Dress,wearOk} from './wear.js';
export const HERO=6,GUY=7,SKIN={6:'hero',7:'guy'};export const body=s=>bodyOf(SKIN[s]||s);
export const SUITS=['#e8794a','#3fa9a0','#e9b63c','#d9668c','#8f77d1','#d8d2c4'];
export const FINE={k:1}; // подробность людей вдали: меньше число, раньше упрощаются
const STILL=/^(body|lie|cud|dance|clip|hug|kiss)$/; // позы, в которых ногами управляет сама поза
const cache={};
const geo=(k,f)=>cache[k]||(cache[k]=f());
const uvScale=(g,s)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*s,u.getY(i)*s);return g;};
const cap=(r,h)=>geo('c'+r+h,()=>uvScale(new THREE.CapsuleGeometry(r,h,6,14),2.4));
const ball=(r,a=1)=>geo('b'+r+a,()=>uvScale(new THREE.SphereGeometry(r,22,16).scale(1,a,1),3));
let BLOB=null;const blob=()=>{if(!BLOB){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.45,'rgba(0,0,0,.34)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);BLOB=[new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})];}const m=new THREE.Mesh(...BLOB);m.renderOrder=11;return m;};
export function friend(X,suit,name){
  const root=new THREE.Group(),mk=c=>{const m=material('plush',X,{dyn:1});m.color.set(c);return m;},A=mk(SUITS[(+suit||0)%SUITS.length]),W=mk('#efe6d6'),D=mk('#3b3440'),V=new THREE.MeshStandardMaterial({color:'#15121f',roughness:.08,metalness:.3,envMapIntensity:.9}),E=new THREE.MeshBasicMaterial({color:new THREE.Color(1.05,.8,.5)}),P=mk('#e58a9b');
  const add=(p,g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q;},piv=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
  let body,head,aL,aR,lL,lR,mats=[A,W,D,V,E,P];
  const model=typeof suit==='string'?suit:SKIN[suit];let hero=null;if(model&&heroReady(model)){hero=heroParts(root,model);head=hero.head;}else{const fb=typeof suit==='string'?3:suit;if(model)A.color.set(SUITS[fb%6]);
  body=piv(root,0,0,0);add(body,ball(.27,1.12),A,0,.74,0);add(body,ball(.17,.8),W,0,.72,.15);const belt=add(body,geo('belt',()=>new THREE.TorusGeometry(.235,.03,8,26)),D,0,.6,0);belt.rotation.x=Math.PI/2;
  add(body,cap(.13,.18),W,0,.82,-.25);add(body,ball(.03),E,.1,.8,.275);add(body,ball(.03),P,-.08,.86,.235);
  head=piv(body,0,1.0,0);add(head,ball(.29,.94),W,0,.24,0);const vis=add(head,ball(.235,.82),V,0,.235,.085);vis.scale.z=.95;for(const s of[-1,1]){add(head,ball(.028,1.3),E,s*.085,.25,.303);const ear=add(head,cap(.075,.13),A,s*.17,.53,-.02);ear.rotation.z=-s*.28;add(head,ball(.032,.7),P,s*.145,.18,.29);}
  const arm=s=>{const g=piv(body,s*.245,.9,0),m=add(g,cap(.082,.2),A,s*.04,-.16,0);m.rotation.z=s*.22;add(g,ball(.088),W,s*.08,-.32,.01);return g;},leg=s=>{const g=piv(body,s*.13,.56,0);add(g,cap(.1,.2),A,0,-.2,0);const b=add(g,ball(.12,.75),D,0,-.46,.035);b.scale.z=1.25;return g;};
  aL=arm(1);aR=arm(-1);lL=leg(1);lR=leg(-1);}
  let tag=null,tagName='',tagC='';
  const setName=(n,col='#fff')=>{if(n===tagName&&col===tagC)return;tagName=n;tagC=col;if(tag){head.remove(tag);tag.material.map.dispose();tag.material.dispose();tag=null;}if(!n)return;const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.font='700 52px "Rubik","Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=10;g.strokeStyle='rgba(20,14,12,.85)';g.lineJoin='round';g.strokeText(n,256,50);g.fillStyle=col;g.fillText(n,256,50);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;tag=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true}));tag.scale.set(.95,.178,1);tag.position.y=hero?.40:.83;tag.renderOrder=30;head.add(tag);};
  setName(name);
  const S={x:0,y:0,z:0,yaw:0,ph:0,sp:0,sit:0,wave:0,lie:0,hug:0,seed:0,mv:0,init:false};const sh=blob();root.add(sh);let held=null,heldK='',dr=null,lookY=0,lookP=0;
  // предметы: m.d в одной руке, m.d2 в другой
  // оружие держим готовым: его меняют часто, а остальное после себя убираем из памяти видеокарты
  const guns={},mkp=(k,c)=>/^(blaster|gun\d+)$/.test(k)?guns[k]||(guns[k]=prop(k)):prop(k,c),rmp=o=>{if(o&&!Object.values(guns).includes(o))o.traverse(q=>{if(q.geometry)q.geometry.dispose();});};
  const got={R:'',L:''};let held2=null,heldO=null;const drinkG=m=>{const D=m.d,E=m.d2,k=D?D.k+(D.c||'')+(D.h||''):'';if(k!==heldK){heldK=k;rmp(held);held=D?mkp(D.k,D.c):null;if(hero){const h=D&&(D.k==='corn'?'L':D.h||'R');for(const q of'LR')if(got[q]==='1'){hero.give(q,null);got[q]='';}if(D){hero.give(h,held);got[h]='1';}}else{if(aR.userData.p)aR.remove(aR.userData.p);aR.userData.p=held;if(held){held.position.set(-.08,-.36,.12);held.scale.setScalar(1.25);aR.add(held);}}}
    if(hero){const k2=E?E.k+(E.c||'')+(E.h||'L'):'';if(k2!==(held2||'')){held2=k2;for(const q of'LR')if(got[q]==='2'){hero.give(q,null);got[q]='';}rmp(heldO);heldO=null;if(E){const h=E.h||'L';hero.give(h,heldO=mkp(E.k,E.c));got[h]='2';}}}};
  const shade=m=>{const A=m.a&&m.a.k,li=A==='lie'||A==='cud'||m.noShade;sh.visible=!li;if(li)return;const y=m.s?(m.fl===undefined?-.45:m.fl):0;sh.position.set(0,y+.012-(hero?0:(root.position.y-S.y)),m.s?.18:0);const k=m.s?1:Math.max(.35,1-(hero&&hero.air||0)*1.6);sh.scale.set(.78*k,1,(m.s?1.05:.70)*k);};
  return{root,S,suit,hero,sh,setName,body:bodyOf(hero?model:''),get held(){return held;},place(x,y,z,yaw){S.x=x;S.y=y;S.z=z;if(yaw!==undefined)S.yaw=yaw;S.init=true;},update(dt,t,m,cam){ // m: последнее сообщение игрока
    const[tx,ty,tz]=m.p,far=Math.hypot(tx-S.x,ty-S.y,tz-S.z);if(!S.init||far>4){S.x=tx;S.y=ty;S.z=tz;S.yaw=m.r[0];S.init=true;}if(m.snap){S.x=tx;S.y=ty;S.z=tz;}
    const k=1-Math.exp(-dt*9),ox=S.x,oz=S.z,oy=S.y;S.x+=(tx-S.x)*k;S.y+=(ty-S.y)*k;S.z+=(tz-S.z)*k;let dy=(m.fy??m.r[0])-S.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));S.yaw+=dy*k;
    const v=(Math.hypot(S.x-ox,S.z-oz)+Math.abs(S.y-oy)*.7)/Math.max(dt,.001);S.sp+=(Math.min(4.5,v)-S.sp)*Math.min(1,dt*10);if(m.sp!==undefined)S.sp+=(m.sp-S.sp)*Math.min(1,dt*14);else if(m.a&&!m.go&&(STILL.test(m.a.k)||v<.28))S.sp=0; /* кто едет по полу, у того шагают ноги, чем бы ни были заняты руки */S.ph+=S.sp*dt*3.4;if(S.sp>.25){const q=(m.dir!==undefined?m.dir:Math.atan2(-(S.x-ox),-(S.z-oz)))-S.yaw,a=Math.atan2(Math.sin(q),Math.cos(q)),d=Math.atan2(Math.sin(a-S.mv),Math.cos(a-S.mv));S.mv+=S.sp<.5?d:d*Math.min(1,dt*8);S.mv=Math.atan2(Math.sin(S.mv),Math.cos(S.mv));}m.mv=S.mv;if(m.s&&m.fl===undefined&&FLOOR){if(S.fk!==tx+tz){S.fk=tx+tz;S.fl=FLOOR(tx,tz,ty,m.fy??m.r[0])-ty;}m.fl=S.fl;}S.sit+=((m.s?1:0)-S.sit)*Math.min(1,dt*8);S.wave+=((m.w?1:0)-S.wave)*Math.min(1,dt*8);
    if(m.at){const h=S.y+(m.s?.62:1.5),wx=m.at[0]-S.x,wz=m.at[2]-S.z;let q=Math.atan2(-wx,-wz)-S.yaw;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)>1.9)q=0;const kk=1-Math.exp(-dt*4);lookY+=(q-lookY)*kk;lookP+=(-Math.atan2(m.at[1]-h,Math.hypot(wx,wz))-lookP)*kk;m.look=[lookY,lookP];}
    drinkG(m);
    if(hero){root.position.set(S.x,S.y,S.z);root.rotation.y=S.yaw+Math.PI;if(cam){const d=cam.distanceTo(root.position)/FINE.k;hero.lod(d<(hero.lite?2.2:4.5)?(hero.lite?1:0):d<(hero.lite?5:11)?(hero.lite?2:1):2);}hero.blink(t,S.wave);hero.pose(S,t,m,dt);if(m.o||dr){dr=dr||new Dress(hero);dr.set(m.o,hero.fp);dr.update(t,S.sp);}if(m.fall||S.fell){const e=m.fall||0;S.fell=e>0;root.rotation.order='YXZ';root.rotation.x=-1.52*(e*e*(3-2*e));root.position.y+=.13*e;}if(m.roll||S.rolled){const a=m.roll||0,h=.38,z=-h*Math.sin(a);S.rolled=!!m.roll;m.noShade=S.rolled;root.rotation.order='YXZ';root.rotation.x=a;root.position.y+=h-h*Math.cos(a)-.10*Math.sin(a/2);root.position.x+=Math.sin(root.rotation.y)*z;root.position.z+=Math.cos(root.rotation.y)*z;}shade(m);return;}shade(m);
    const A=m.a,li=A&&(A.k==='lie'||A.k==='cud')?1:0,hg=A&&(A.k==='hug'||A.k==='kiss')?1:0;S.lie+=(li-S.lie)*Math.min(1,dt*4);S.hug+=(hg-S.hug)*Math.min(1,dt*8);const ch=A&&A.k==='cheer'?1:0,sip=m.d&&!m.d.off?sipCycle(t+S.seed*7.3,11):0;
    const sw=Math.sin(S.ph)*Math.min(1,S.sp/2)*(1-S.sit),bob=Math.abs(Math.cos(S.ph))*.045*Math.min(1,S.sp/2)+Math.sin(t*1.9)*.008+ch*Math.abs(Math.sin(t*8))*.06;
    root.position.set(S.x,S.y+bob-S.sit*.5+S.lie*.26,S.z);root.rotation.set(0,S.yaw+Math.PI,0);body.position.set(0,0,0);body.rotation.x=S.sp*.03-S.lie*1.45;body.rotation.z=Math.sin(S.ph)*.05*Math.min(1,S.sp/2)-(li?(A.side||1)*.28:0);
    lL.rotation.x=sw*.8-S.sit*1.45;lR.rotation.x=-sw*.8-S.sit*1.45;aL.rotation.set(-sw*.7-S.sit*.55-S.hug*1.35-ch*2.6,S.hug*.35,.1-S.hug*.3+S.lie*.4);aR.rotation.set(sw*.7-S.sit*.55-S.hug*1.35-ch*2.6-(m.d?.5+sip*1.25:0),-S.hug*.35-sip*.4,-.1-S.wave*(2.5+Math.sin(t*11)*.35)+S.hug*.3-S.lie*.4);
    lL.position.y=lR.position.y=.56;const lk=m.look||[0,0];head.rotation.x=-m.r[1]*.6+lk[1]*.6+(A&&A.k==='kiss'?.14:0)+S.lie*.35;head.rotation.y=lk[0]*.7;head.rotation.z=Math.sin(t*1.1)*.03+S.wave*.12+S.hug*.12;},
    dispose(){setName('');hero&&hero.dispose();for(const m of mats)m.dispose();}};
}
