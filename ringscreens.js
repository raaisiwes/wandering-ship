// Кольцо больших экранов под потолком главного холла и экраны на колонне бара. Все картинки лежат на одном листе,
// движение, смену кадров и помехи считает видеокарта: рисуется всё за один вызов.
import * as THREE from 'three';import {SAFE,U,cone} from './look.js';import {HALL,pol} from './hallplan.js';
const W=512,H=288,PI=Math.PI,F='Rubik,"Trebuchet MS",sans-serif',INK='#120c16',h1=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x);};
const fill=(g,c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill();},inkd=(g,w,f)=>{g.strokeStyle=INK;g.lineWidth=w;g.lineJoin='round';g.beginPath();f();g.stroke();};
// фигура с чернильным контуром
const shape=(g,c,f,w=9)=>{inkd(g,w,f);fill(g,c,f);};
const word=(g,s,x,y,z,c,al='center',max=470)=>{g.font=`900 ${z}px ${F}`;const w=g.measureText(s).width;if(w>max){z*=max/w;g.font=`900 ${z}px ${F}`;}g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(5,z*.2);g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);};
const back=(g,a,b,rays,c)=>{const q=g.createRadialGradient(W/2,H/2,20,W/2,H/2,330);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H);if(rays){g.fillStyle=c;for(let i=0;i<rays;i++){const t=i/rays*2*PI;g.beginPath();g.moveTo(W/2,H/2);g.arc(W/2,H/2,360,t,t+PI/rays);g.fill();}}};
const stars=(g,n,s)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(255,244,228,${.35+.6*h1(i+s)})`;const r=h1(i*3+s)>.85?3:1.8;g.fillRect(h1(i*7+s)*W,h1(i*11+s)*H,r,r);}};
const planet=(g,x,y,r,c,c2,rc)=>{const half=(a,b)=>{inkd(g,r*.34,()=>g.ellipse(x,y,r*1.75,r*.46,-.32,a,b));g.strokeStyle=rc;g.lineWidth=r*.18;g.beginPath();g.ellipse(x,y,r*1.75,r*.46,-.32,a,b);g.stroke();};half(PI,2*PI);shape(g,c,()=>g.arc(x,y,r,0,7));g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();fill(g,c2,()=>g.ellipse(x-r*.1,y+r*.42,r*1.1,r*.17,-.2,0,7));fill(g,c2,()=>g.ellipse(x+r*.2,y-r*.28,r*.8,r*.11,-.2,0,7));g.fillStyle='rgba(18,12,22,.42)';g.beginPath();g.arc(x,y,r,0,7);g.arc(x-r*.34,y-r*.3,r*1.02,0,7,true);g.fill('evenodd');g.restore();half(0,PI);};
const gear=(g,x,y,r,n,c)=>{const f=()=>{for(let i=0;i<n*4;i++){const a=(i+.5)/(n*4)*2*PI,q=i%4<2?r:r*.82;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();};shape(g,c,f,12);};
const cat=(g,x,y,s,c,c2)=>{g.save();g.translate(x,y);g.scale(s,s);const ears=k=>{g.moveTo(k*40,-52);g.lineTo(k*8,-34);g.lineTo(k*38,-6);g.closePath();};for(const k of[-1,1])shape(g,c,()=>ears(k),11);shape(g,c,()=>g.ellipse(0,-8,40,34,0,0,7),11);for(const k of[-1,1])fill(g,c2,()=>{g.moveTo(k*34,-40);g.lineTo(k*16,-30);g.lineTo(k*33,-14);g.closePath();});for(const k of[-1,1]){shape(g,'#fff6dc',()=>g.ellipse(k*16,-10,10,11,0,0,7),5);fill(g,INK,()=>g.ellipse(k*14,-9,4,8,0,0,7));}fill(g,'#ff8fa6',()=>{g.moveTo(-5,3);g.lineTo(5,3);g.lineTo(0,9);g.closePath();});g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(-6,10,6,0,PI);g.arc(6,10,6,0,PI);g.stroke();for(const k of[-1,1])for(const q of[-4,4]){g.beginPath();g.moveTo(k*24,6+q*.5);g.lineTo(k*52,4+q*2);g.stroke();}g.restore();};
const bolt=(g,x,y,s,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);shape(g,c,()=>g.rect(-9,-18,18,92),9);g.strokeStyle=INK;g.lineWidth=3;for(let i=0;i<7;i++){g.beginPath();g.moveTo(-9,4+i*10);g.lineTo(9,-1+i*10);g.stroke();}shape(g,c,()=>{for(let i=0;i<6;i++)g.lineTo(Math.cos(i*PI/3)*30,-34+Math.sin(i*PI/3)*20);g.closePath();},9);g.restore();};
// восемь кадров
const PAGES=[
  g=>{back(g,'#1e7f86','#06222c',18,'rgba(120,255,235,.10)');gear(g,W/2,122,106,14,'#e8a03a');shape(g,'#0f3440',()=>g.arc(W/2,122,76,0,7),9);planet(g,W/2,120,40,'#ff6f4a','#ffb35a','#9ffbe8');word(g,'СТРАНСТВУЮЩИЙ БОРТ',W/2,250,46,'#eafff6');},
  g=>{back(g,'#7a2fb8','#1a0836',0);stars(g,70,4);planet(g,404,74,34,'#ff5cb8','#ffa2dc','#ffe08a');shape(g,'#e8e2f0',()=>g.arc(190,132,92,0,7),12);shape(g,'#1c1236',()=>g.ellipse(190,128,74,70,0,0,7),8);cat(g,190,138,1.25,'#f0943c','#ffd2a0');word(g,'ГАЙКА ЗА ШТУРВАЛОМ',W/2,254,40,'#ffe08a');},
  g=>{back(g,'#d8541e','#3a0c0c',14,'rgba(255,220,140,.10)');shape(g,'rgba(255,236,214,.95)',()=>{g.moveTo(160,48);g.lineTo(352,48);g.lineTo(262,160);g.lineTo(262,204);g.lineTo(306,218);g.lineTo(206,218);g.lineTo(250,204);g.lineTo(250,160);g.closePath();},11);fill(g,'#ff3f86',()=>{g.moveTo(186,70);g.lineTo(326,70);g.lineTo(257,148);g.closePath();});shape(g,'#8fe04a',()=>g.arc(300,62,17,0,7),7);fill(g,'#ffe9a0',()=>g.arc(232,92,8,0,7));fill(g,'#ffe9a0',()=>g.arc(266,104,6,0,7));word(g,'КРУГЛЫЙ БАР',W/2,254,46,'#fff0d0');word(g,'НАЛИВАЕМ ПО КРУГУ',W/2,24,22,'#ffd98a');},
  g=>{back(g,'#b01f4a','#22061a',20,'rgba(255,120,120,.13)');bolt(g,200,120,1.35,-.75,'#d8d2c8');bolt(g,312,120,1.35,.75,'#f0b23a');word(g,'АРЕНА',W/2,216,68,'#ffe7c0');word(g,'вход через портал на мостике',W/2,264,24,'#ffb0a0');},
  g=>{back(g,'#2a6bd8','#081238',0);g.fillStyle='rgba(160,220,255,.16)';for(let i=0;i<16;i++)g.fillRect(h1(i+2)*300-40,i*18+4,180+h1(i)*240,4);g.save();g.translate(262,140);shape(g,'#e2452a',()=>{g.moveTo(-150,26);g.lineTo(-128,-14);g.lineTo(-40,-26);g.lineTo(4,-62);g.lineTo(70,-58);g.lineTo(104,-18);g.lineTo(152,-6);g.lineTo(152,30);g.closePath();},12);fill(g,'#9fe8ff',()=>{g.moveTo(-14,-26);g.lineTo(12,-50);g.lineTo(60,-48);g.lineTo(80,-22);g.closePath();});for(const x of[-92,94]){shape(g,'#1d1a22',()=>g.arc(x,32,35,0,7),8);fill(g,'#e0b040',()=>g.arc(x,32,14,0,7));}fill(g,'#ffb13d',()=>{g.moveTo(-154,0);g.lineTo(-216,10);g.lineTo(-154,22);g.closePath();});g.restore();word(g,'АВТОДРОМ',W/2,248,54,'#dff4ff');},
  g=>{back(g,'#0f8f5a','#04241c',16,'rgba(190,255,190,.09)');const die=(x,y,a,c,P)=>{g.save();g.translate(x,y);g.rotate(a);shape(g,c,()=>g.roundRect(-50,-50,100,100,18),12);for(const[u,v]of P)fill(g,INK,()=>g.arc(u*25,v*25,10,0,7));g.restore();};die(186,116,-.25,'#ffd23a',[[-1,-1],[1,1],[0,0],[-1,1],[1,-1]]);die(322,108,.3,'#ff6f9a',[[-1,-1],[1,1],[0,0]]);word(g,'ЧЁРНАЯ ДЫРА',W/2,222,52,'#f4ffe0');word(g,'болты туда, болты обратно',W/2,265,23,'#a8f0c0');},
  g=>{back(g,'#26306a','#070714',0);stars(g,110,9);planet(g,250,140,84,'#3f8ae0','#8fd0ff','#ffb0e0');planet(g,436,56,17,'#ffb04a','#ffe0a0','rgba(0,0,0,0)');fill(g,'#f4e8d0',()=>{g.moveTo(58,212);g.lineTo(128,196);g.lineTo(94,222);g.closePath();});g.strokeStyle='rgba(255,180,90,.8)';g.lineWidth=4;g.beginPath();g.moveTo(66,220);g.lineTo(18,246);g.stroke();},
  g=>{back(g,'#8a1f96','#12061f',0);g.fillStyle='rgba(255,140,240,.12)';for(let i=0;i<10;i++)g.fillRect(0,i*30,W,2);word(g,'ОРБИТА',W/2,92,104,'#ffd0f6');word(g,'танцы вниз по ступенькам',W/2,160,27,'#9ff4ff');}];
export class Ring{
  constructor(ctx,K,live){this.T={value:0};const s=ctx.low?.5:1,c=document.createElement('canvas');c.width=W*4*s;c.height=H*2*s;const g=c.getContext('2d');PAGES.forEach((f,i)=>{g.save();g.scale(s,s);g.translate((i%4)*W,(i>>2)*H);g.beginPath();g.rect(0,0,W,H);g.clip();f(g);g.restore();});
    const t=this.t=new THREE.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=ctx.low?2:6;
    const P=[],uv=[],a=[],I=[],S=HALL.scr,n=ctx.low?8:16;let k=0;
    // s: номер экрана, l: 1 прямой эфир, 0 заставки
    for(const{a0,a1,k:i}of K.marks.hallscr){const o=k,l=i===0||i===5?1:0;for(let j=0;j<=n;j++){const q=a0+(a1-a0)*j/n,[x,z]=pol(q,S.r);for(const v of[0,1]){P.push(x,v?S.y1:S.y0,z);uv.push(j/n,v);a.push(i,l);k++;}}for(let j=0;j<n;j++){const b=o+j*2;I.push(b,b+2,b+3,b,b+3,b+1);}}
    K.marks.barTvs.forEach((v,i)=>{const m=v.m,o=k;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=x*v.w/2,Y=y*v.h/2,Z=.004;P.push(m[0]*X+m[1]*Y+m[2]*Z+m[3],m[4]*X+m[5]*Y+m[6]*Z+m[7],m[8]*X+m[9]*Y+m[10]*Z+m[11]);uv.push((x+1)/2,(y+1)/2);a.push(20+i,v.k?0:1);k++;}I.push(o,o+1,o+2,o,o+2,o+3);});
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setAttribute('a',new THREE.Float32BufferAttribute(a,2));q.setIndex(I);
    this.m=new THREE.Mesh(q,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:t},live:{value:live},T:this.T,uBeat:U.uBeat,uClub:U.uClub,uA:U.uA},vertexShader:'attribute vec2 a;varying vec2 v,k;void main(){v=uv;k=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:SAFE+`uniform sampler2D map,live;uniform float T,uBeat,uClub,uA;varying vec2 v,k;float h(float x){return fract(sin(x*91.7)*43758.5);}
vec3 page(float i,vec2 p){i=mod(i,8.);p=clamp(p,vec2(.004),vec2(.996));vec2 q=vec2((mod(i,4.)+p.x)*.25,(1.-floor(i/4.)+p.y)*.5);return pw(texture2D(map,q,-.4).rgb,vec3(2.2));}
void main(){vec2 p=v;float n=floor(k.x+.5),L=step(.5,k.y),ring=step(n,15.);
  // раз в минуту все экраны разом показывают герб, остальное время у каждого своя картинка
  float m=mod(T,60.),all=ring*step(48.,m),s=floor(T/9.+n*.37),u=fract(T/9.+n*.37)*9.,i=mix(floor(h(s*1.7+n*3.1)*8.),0.,all);if(all>.5)u=min(u,m-48.)+.4*n*.12;
  float g=exp(-u*5.)+.06*step(.985,h(floor(T*7.)+n)),row=floor(p.y*(18.+20.*h(floor(T*24.))));p.x+=g*(h(row+floor(T*24.))-.5)*.35*(1.-L);
  // медленный наезд
  p=(p-.5)*(1.-.035*sin(T*.5+n)*(1.-L))+.5;
  vec3 c;if(L>.5)c=pw(texture2D(live,p,-.3).rgb,vec3(2.2));else{float e=.004+.02*g;c=vec3(page(i,p+vec2(e,0.)).r,page(i,p).g,page(i,p-vec2(e,0.)).b);
    // у заставки клуба внизу живой эквалайзер, у герба бежит блик
    float b=floor(p.x*28.),hh=(.06+.20*h(b+floor(T*5.))*(.5+.5*sin(T*3.+b*.9)))*(.7+.9*max(uBeat,uClub));if(abs(i-7.)<.5)c=mix(c,mix(vec3(.1,.9,1.),vec3(1.,.1,.7),p.y*3.2),step(p.y,hh)*step(.16,fract(p.x*28.))*step(.12,fract(p.y*26.)));
    if(i<.5)c*=1.+.9*smoothstep(.10,.0,abs(p.x+p.y*.35-mod(T*.33+n*.05,1.9)+.3));c*=1.+1.6*g;}
  float f=fwidth(v.y)*130.,sl=mix(.84+.16*sin(v.y*817.),.92,smoothstep(.25,.6,f));vec2 e=smoothstep(vec2(0.),vec2(.03,.05),v)*smoothstep(vec2(0.),vec2(.03,.05),1.-v);
  gl_FragColor=vec4((c*1.28+.010)*sl*(.5+.5*e.x*e.y)*(.25+.75*uA),1.);}`}));
    this.m.frustumCulled=false;this.m.raycast=()=>{};ctx.world.add(this.m);
    // лучи прожекторов над подиумами
    const C=K.marks.podCones,[cg,cm]=cone(.16,1.20,C[0][1]-HALL.podY,'#a24cff',.085);this.c=new THREE.InstancedMesh(cg,cm,C.length);C.forEach((p,i)=>this.c.setMatrixAt(i,new THREE.Matrix4().makeTranslation(...p)));this.c.frustumCulled=false;this.c.renderOrder=17;this.c.raycast=()=>{};ctx.world.add(this.c);}
  update(T,vis){this.m.visible=this.c.visible=vis;this.T.value=T%7200;}
}
