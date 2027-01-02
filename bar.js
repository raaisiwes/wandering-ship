// Люди за стойками: бармен Шестерёнкин, крупье Мадам Рулет и общий класс для всех баров и магазинов. Движения, разговоры, меню напитков.
import * as THREE from 'three';import {P,pub,el,btn,earn,say} from './play.js';import {prop,pmat,pcol} from './props.js';import {heroReady} from './hero.js';import {friend} from './friend.js';import {HALL} from './hallplan.js';
const PI=Math.PI;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ez=x=>{x=cl(x);return x*x*(3-2*x);},V=new THREE.Vector3(),V2=new THREE.Vector3(),pick=a=>a[Math.floor(Math.random()*a.length)];
export const DRINKS=[
  {n:'Пыль с Марса',p:20,k:'glass',c:'#e2622a',s:'Острая, хрустит. Мир теплеет',fx:'warm'},
  {n:'Туманность',p:30,k:'glass',c:'#b06cff',s:'Лиловая. Цвета разбегаются',fx:'neb'},
  {n:'Невесомость',p:40,k:'glass',c:'#6fe0ff',s:'Пузырьки вверх, ноги следом',fx:'float'},
  {n:'Сверхновая',p:50,k:'glass',c:'#ffd23a',s:'Вспышка! И очень быстрые ноги',fx:'nova'},
  {n:'Чёрная дыра',p:70,k:'glass',c:'#241a3a',s:'Пространство гнётся. Держитесь',fx:'hole'},
  {n:'Пиво «Тёмная сторона»',p:15,k:'mug',c:'#c9742c',s:'Честная кружка, пена набекрень',fx:'beer'},
  {n:'Какао с зефирками',p:10,k:'cup',c:'',s:'Обнимает изнутри. Приводит в порядок',fx:'cocoa'}];
export const drinkProp=(i,up)=>{const d=DRINKS[i];return d?{k:d.k,c:d.c||undefined,up}:null;};
const LINES={hi:['Добро пожаловать на «Странствующий борт»! Шестерёнкин к вашим услугам.','Опять вы! То есть: какая радость, опять вы!','Садитесь. Табурет почти не кусается.'],make:['Минуту. Уже кручусь.','Взболтать, не взрывать. Помню.','Рецепт секретный: я его сам забыл.'],done:['Прошу. Не пролейте, пол этого не любит.','Готово! За гравитацию!','Ваше. Пейте медленно, вселенная подождёт.'],busy:['Секунду! Рук у меня всего две.'],loan:['Понимаю. Вот тридцать болтов из банки «на чай». Вернёте удачей.','Держите тридцать. Никому не говорите, у меня репутация.'],no:['Болтов маловато. Могу одолжить тридцать.'],idle:['Знаете, почему борт странствующий? Навигатор пропил карту.','Кот спит на втором стуле слева. Не будите, он капитан порта.','Я умею двести коктейлей. Сто девяносто три запрещены.','За каютой наверху лучший вид на туманность.','На рулетке ставьте на красное. Или на чёрное. Я бармен, а не гадалка.']};
// человек за стойкой: модель, взгляд, разговор. Место и поворот задаёт тот, кто его поставил (группа g, своя ось z смотрит на гостей)
const Q=new THREE.Quaternion();
export class Man{
  constructor(ctx,id){this.ctx=ctx;this.id=id;this.g=new THREE.Group();(ctx.men||(ctx.men=[])).push(this);this.w=ctx.world;this.f=null;this.seed=id.charCodeAt(2)*.37+id.length;this.talk=this.till=0;}
  // модель догружается, когда до неё дошла очередь или когда человека пора показать
  ready(vis){if(this.f)return true;if(!heroReady(this.id)){if(vis&&!this.ask_){this.ask_=1;this.ctx.model&&this.ctx.model(this.id);}return false;}const f=this.f=friend(this.ctx.X,this.id,'');if(f.hero){f.hero.lite=this.ctx.low;if(this.tint)this.tint.forEach((c,i)=>{const q=new THREE.Color(c);f.hero.tint[i].set(q.r,q.g,q.b,i===1?11:8);});}f.S.seed=this.seed%1;this.hy=f.hero?f.hero.eyeY-.075:1.55;this.w.add(f.root);return true;}
  show(v){this.g.visible=v&&!!this.f;if(this.f)this.f.root.visible=v;}
  say(s,t=this.ctx.now,sec=3.6){this.text=s;this.till=t+sec;this.g.getWorldPosition(V2);const d=this.ctx.voiceOf&&this.ctx.voiceOf(this.id,s);this.talk=t+(d?d.len:Math.min(sec,.5+s.length*.05));if(!d)this.ctx.Snd.fx('hop',[V2.x,V2.y+1.4,V2.z],.4);}
  // m: a что делают руки, at куда смотрит (мир), tk рот, d предмет
  draw(dt,t,m){this.g.updateWorldMatrix(true,false);this.g.getWorldPosition(V);this.g.getWorldQuaternion(Q);V2.set(0,0,1).applyQuaternion(Q);const yaw=Math.atan2(-V2.x,-V2.z);this.f.update(dt,t,{p:[V.x,V.y,V.z],r:[yaw,0],snap:1,tk:t<this.talk?.34+.40*Math.sin(t*17):0,...m},this.ctx.cam.position);}
  give(h,o){const H=this.f.hero;if(!H||this['o'+h]===o)return;this['o'+h]=o;H.give(h,o||null);if(o&&o.userData.hold==='rag'){const q=H.H[h];o.position.copy(q.tool.palm).addScaledVector(q.N,.014);o.quaternion.setFromUnitVectors(V.set(0,-1,0),q.N);}}
}
// тряпка для стаканов и стойки
const rag=()=>{const g=new THREE.PlaneGeometry(.17,.15,8,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x*(1-.35*Math.abs(y)*4),y*.9,.014*Math.sin(x*60+y*22)+.010*Math.sin(y*70)-.8*(x*x+y*y));}g.computeVertexNormals();const o=new THREE.Mesh(pcol(g,'#c9bfa8'),pmat('').clone());o.material.side=THREE.DoubleSide;const r=new THREE.Group();r.add(o);o.rotation.x=-PI/2;o.position.set(0,0,.01);r.userData.hold='rag';return r;};
const SEQ=6.6,ARC=2.6; // ARC: радиус, по которому меряем дугу круглой стойки
export class Bar extends Man{
  constructor(ctx,o={}){super(ctx,o.man||'gear');const main=!Object.keys(o).length;if(main)o={round:HALL.bar.man,mid:[HALL.x,0,HALL.z],arc:ARC,z:-PI/2*ARC,z0:-PI*ARC,z1:PI*ARC}; // главная стойка круглая: z это дуга, бармен ходит вокруг колонны
    Object.assign(this,{bar:true,k:'b',kind:'bar',title:'Бар',z:-1.6,z0:-5,z1:.6,L:LINES,at:null,ang:0,bx:8.95,c0:8.46,c1:7.80,cy:1.182,ask:'Что наливаем?',job:null,q:[],mug:null,who:'me',seenB:0,nextSay:14,...o});const R=this.root=new THREE.Group();ctx.world.add(R);R.add(this.g);if(this.at){R.position.set(...this.at);R.rotation.y=PI/2*(this.turn||1)+this.ang;}this.g.position.set(this.bx,0,this.z);this.g.rotation.y=-PI/2;this.pz=this.z;this.move(this.z);
    const sh=this.sh=new THREE.Group(),L=(p,c)=>sh.add(new THREE.Mesh(pcol(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),20),c),pmat('')));L([[0,0],[.032,0],[.035,.004],[.044,.120],[.0445,.126]],'#858d94');L([[.0455,.116],[.047,.120],[.047,.128],[.0455,.132]],'#a87a30');L([[.0445,.128],[.043,.145],[.032,.168],[.022,.176],[.022,.180]],'#9aa2a8');L([[.0235,.178],[.0235,.204],[.018,.212],[0,.213]],'#6a7278');sh.children.forEach(o=>o.geometry.scale(.88,.94,.88));sh.userData={hold:'wrap',r:.037,hy:.08};this.gl=prop('glass','#dfeef2');this.rag=rag();this.out=new THREE.Group();R.add(this.out);this.jet=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0035,1,7).translate(0,-.5,0),new THREE.MeshBasicMaterial());this.jet.visible=false;this.out.add(this.jet);
    P.hooks[this.k]=(d,m)=>{if(!Array.isArray(d)||!DRINKS[d[0]]||typeof d[1]!=='string'||!Number.isFinite(d[2]))return false;const o={i:d[0],to:d[1].slice(0,16),z:cl(d[2],this.z0-.2,this.z1+.2),from:m&&m.id};if(P.S[this.k]||d[3])this.push(o);return true;};}
  push(o){if(this.q.length<4)this.q.push(o);}
  // место бармена вдоль стойки и разница двух мест; у круглой стойки путь короче через любую сторону
  dz(a,b){const d=a-b;return this.round?d-Math.round(d/(2*PI*this.arc))*2*PI*this.arc:d;}
  move(z){if(!this.round){this.pz=this.g.position.z=z;return;}this.pz=z=this.dz(z,0);const a=-z/this.arc,r=this.round+this.bx,o=this.mid;this.root.position.set(o[0]+Math.cos(a)*r,o[1],o[2]+Math.sin(a)*r);this.root.rotation.y=PI-a;this.g.position.z=0;}
  // где на стойке стоит заказ: в осях root
  cz(J){return this.round?this.dz(J.z,this.pz):J.z;}
  // свои оси: стойка вдоль z, гость со стороны меньших x; кафе повёрнуто на четверть круга, «Пасть» (turn -1) в другую сторону
  loc(p){if(this.round){const x=p[0]-this.mid[0],z=p[2]-this.mid[2];return[this.bx+this.round-Math.hypot(x,z),p[1]-this.mid[1],-Math.atan2(z,x)*this.arc];}const o=this.at;if(!o)return p;const c=Math.cos(this.ang),s=Math.sin(this.ang),dx=p[0]-o[0],dz=p[2]-o[2],gx=dx*c-dz*s,gz=dx*s+dz*c,y=p[1]-o[1];return this.turn<0?[gz,y,-gx]:[-gz,y,gx];}
  wor(x,y,z){if(this.round){const a=-z/this.arc,r=this.round+this.bx-x,o=this.mid;return[o[0]+Math.cos(a)*r,y+o[1],o[2]+Math.sin(a)*r];}const o=this.at;if(!o)return[x,y,z];const c=Math.cos(this.ang),s=Math.sin(this.ang),gx=this.turn<0?-z:z,gz=this.turn<0?x:-x;return[o[0]+gx*c+gz*s,y+o[1],o[2]-gx*s+gz*c];}
  near(w){const q=this.loc([w.x,w.y,w.z]);return q[0]>6.2&&q[0]<(this.nx||7.75+(this.at?.3:0))&&q[2]>this.z0-.9&&q[2]<this.z1+.9&&q[1]<1&&q[1]>-.6;}
  open(body,tools){const me=this.ctx.me;this.vz=cl(this.loc([me.w.x,me.w.y,me.w.z])[2],this.z0,this.z1);const m=this.menu=el('div','menu');body.append(m);this.ui();void tools;say(this.ask);if(!this.job)this.say(pick(this.L.hi),this.ctx.now);}
  close(){}
  ui(){const m=this.menu,C=this.ctx,peer=C.peers()[0],cp=C.coupons();m.replaceChildren();if(!peer)this.who='me';if(peer){const w=el('div','who');for(const[k,s]of[['me','Себе'],['you',peer.n||'Второму'],['all','Обоим']]){const b=btn(s,()=>{this.who=k;this.ui();});b.setAttribute('aria-pressed',this.who===k);w.append(b);}m.append(w);}
    DRINKS.forEach((d,i)=>{if(this.only?!d[this.only]:d.shopOnly)return;const n=this.who==='all'?2:1,f=Math.min(cp,n),c=d.p*(n-f),b=btn('',()=>this.order(i,n,f,c));const g=el('i');g.style.background=(d.c||'#d9668c').split(',')[0];b.append(g,el('b','',d.n),el('em','',c?c+' б.':'даром'),el('small','',d.s));m.append(b);});
    if(P.bolts<20)m.append(btn('Одолжить болтов',()=>{if(P.bolts>=20)return;earn(30,'');this.say(pick(this.L.loan),C.now,4.5);this.ui();},'big'));}
  order(i,n,f,c){const C=this.ctx,peer=C.peers()[0];if(this.q.length>2){this.say(pick(this.L.busy),C.now);return;}if(P.bolts<c){this.say(pick(this.L.no),C.now);C.Snd.fx('lose',null,.4);return;}if(c)earn(-c);if(f)C.coupon(-f);const to=this.who==='all'?'*':this.who==='you'&&peer?peer.id:C.myId,o={i,to,z:this.vz,from:C.myId};pub(this.k,[i,to,+this.vz.toFixed(2),1]);this.push(o);C.did('order',1,this.only||'bar');if(to!==C.myId&&peer)C.did('treat');this.say(pick(this.L.make),C.now);this.ui();}
  serve(o){const C=this.ctx,me=C.myId;if(o.to===me||o.to==='*'){C.give(o.i);if(o.from!==me){const m=C.peers().find(q=>q.id===o.from);C.toast((m&&m.n||'Второй игрок')+' угощает: '+DRINKS[o.i].n);C.Snd.fx('hug');}}}
  update(dt,vis,t){const C=this.ctx,me=C.me,on=P.mode===this;if(on)P.eph={k:this.k};if(!this.job&&this.q.length)this.job={...this.q.shift(),t:0};
    const J=this.job;let tz=this.z;if(J)tz=J.t<1.5?this.round?J.z+.9:cl(J.z+.9,this.z0,this.z1+.1):J.z;else{let b=9;for(const p of[me.on?{p:[me.w.x,me.w.y,me.w.z]}:null,...C.peers()])if(p){const q=this.loc(p.p);if(q[0]>4&&q[0]<8.4&&q[1]<1&&q[1]>-1&&q[2]<this.z1+1.4&&q[2]>this.z0-3){const d=Math.hypot(q[0]-7,this.dz(q[2],this.pz));if(d<b){b=d;tz=cl(q[2],this.z0,this.z1);}}}}
    const st=cl(this.dz(tz,this.pz)*Math.min(1,dt*2.4),-1.5*dt,1.5*dt);this.move(this.pz+st);const vz=st/Math.max(dt,.001);
    if(J){const a=J.t;J.t+=dt;const u=J.t,ev=x=>a<x&&u>=x;if(vis){const S=(n,x,v)=>C.Snd.fx(n,this.wor(x,1.3,J.z),v),fd=this.fry(J.i);if(ev(1.1))S('clinkG',10);const wy=this.way(J.i);if(ev(1.7)&&wy!=='take')S(fd?'sizz':'shake',9);if(ev(2.5)&&wy!=='take')S(fd?'hop':'shake',9);if(ev(3.4))S(fd?'hop':/^(glass|mug|cup|can|bowl)$/.test(DRINKS[J.i].k)?'pour':'puff',8.6);if(ev(5.2))S('reel',8.4,.8);}
      if(ev(this.way(J.i)==='fry'?4.9:3.25)){if(this.cupM)this.out.remove(this.cupM);const d=DRINKS[J.i],c=this.cupM=prop(d.k,d.c||undefined);c.traverse(o=>{if(o.material&&o.material.uniforms&&o.material.uniforms.gl&&o.material.uniforms.gl.value===.35)c.userData.lq=o;});this.out.add(c);}if(ev(4.9))this.say(pick(this.L.done),t);if(this.cupM){this.cupM.visible=u<SEQ;const e=ez((u-4.9)/1.1);this.cupM.position.set(this.c0+(this.c1-this.c0)*e,this.cy,this.cz(J));this.cupM.rotation.y=e*3;}if(u>=SEQ){this.serve(J);this.job=null;if(this.cupM)this.out.remove(this.cupM);this.cupM=null;if(on)this.ui();}}
    const was=!!this.f,up=this.ready(vis);if(up&&!was)this.f.S.init=false;this.show(vis);if(!vis)return;
    if(up)this.act(dt,t,J,Math.abs(vz)>.12);
    if(me.on&&!on&&!J&&this.near(me.w)){if(t>this.nextSay){this.nextSay=t+26+Math.random()*20;this.say(pick(this.L.idle),t,5.5);}if(!this.hail){this.hail=true;this.wv=t+1.6;if(t>this.till||!this.till)this.say(pick(this.L.hi),t,4);}}else if(!this.near(me.on?me.w:{x:0,y:0,z:0}))this.hail=false;}
  fry(i){return!!this.pan&&/^(bowl|burger|donut)$/.test(DRINKS[i].k);}
  // ── руки: своя ось x влево, y вверх, z к гостю; стойка на высоте cy, стакан стоит в zc перед барменом
  act(dt,t,J,go){const C=this.ctx,hy=this.hy,cy=this.cy,zc=this.bx-this.c0,he=zc-.05,H=this.f.hero;if(!H)return;
    let a=null,at=C.cam.position.toArray(),R=null,L=null,x={},oR=null,oL=null,jet=0;const lq=this.loc(at),near=Math.hypot(lq[0]-this.bx+1.5,lq[1]-1.4,this.dz(lq[2],this.pz))<5.5,flat=(s,px,pz)=>({p:[s*px,cy+.015,pz],n:[0,-1,.05],f:[-s*.25,0,1],tool:'palm',grip:'flat'});
    if(!near)at=this.wor(4,1.3,this.pz+1.6*Math.sin(t*.21+this.seed));
    if(J){const j=J.t,d=DRINKS[J.i],m=this.way(J.i),c=this.cupM,cx=this.cz(J)-this.g.position.z;
      if(j<1.45){const e=ez(j/.9);R=m==='take'?{p:[-.20,.92-.2*e,.30],n:[.5,-.3,-.2],f:[.2,-.8,.5],grip:'claw'}:{p:[-.30,hy+.10*e,.20],n:[.5,0,.8],f:[.1,.9,.3],grip:'claw'};L=flat(1,.22,he);x=m==='take'?{lean:.30*e,hp:.25*e}:{tw:-.18*e,hp:-.20*e,hy:-.35*e};at=null;}
      else if(m==='fry'&&j<4.9){const u=(j-1.45)/3.45*3,k=u%1<.74?Math.max(0,Math.sin((u%1)*PI*1.35)):0;R={p:[-.13,1.10+.05*k,.24],t:[.25,.10+.35*k,1],tool:H.H.R.tool.bar,grip:'bar',hard:1};L=flat(1,.24,he);x={hp:.12-.22*k};at=null;this.panUp(k,u,J);}
      else if(m==='mix'&&j<3.25){const w=Math.sin(j*25)*.045,q=ez((j-1.45)/.35);oR=this.sh;R={p:[-.13,hy-.44+.07*q+w,.29+w*.4],t:[.30,1,.10],tool:'hold'};L={p:[-.065,hy-.235+.07*q+w,.30+w*.4],n:[-.25,-1,-.1],f:[-.75,.1,.5],tool:'palm',grip:'claw'};x={hr:.05*Math.sin(j*12),sd:.02*Math.sin(j*12),hy:.1};}
      else if(m==='mix'&&j<4.85&&c){const q=ez((j-3.25)/.4)*(1-ez((j-4.5)/.35));oR=this.sh;const v=V2.set(.30+.52*q,1-1.60*q,.10).normalize().toArray();R={p:[cx-.115*q-.12*(1-q),cy+.17+.085*q,Math.min(zc-.02,.50)],t:v,tool:'hold'};L={p:[cx+.055,cy+.045,Math.min(zc-.03,.50)],n:[-1,0,.1],f:[-.1,-.05,1],tool:'palm',grip:'wrap'};x={lean:.10+Math.max(0,zc-.50)*.5,hp:.28};at=null;jet=q>.9?1:0;}
      else if(c){const p=c.position,z=this.bx-p.x,far=Math.min(z,.60),e=ez((j-4.9)/1.1);const g=(s,y)=>({p:[cx+s*.055,y,far-.01],n:[-s,0,.1],f:[-s*.1,-.05,1],tool:'palm',grip:'wrap'});if(j<4.9){R=g(-1,p.y+.045);L=g(1,p.y+.045);x={lean:.10,hp:.22};at=null;}else{if(e<.8)R=g(-1,p.y+.045);else R={p:[-.24,cy+.10,.36],n:[.3,.5,.8],f:[-.2,.6,.8],tool:'palm',grip:'flat'};L=flat(1,.24,he);x={lean:.10+.14*Math.sin(Math.min(1,e)*PI),hp:-.05};}}
      if(c&&m==='take'&&j<4.9){const q=ez((j-3.3)/1.3);c.position.set(this.bx-(zc-.22*(1-q)),cy-.34*(1-q)+.05*Math.sin(q*PI),this.cz(J));}
      if(c&&m==='mix'&&c.userData.lq)c.userData.lq.scale.y=Math.max(.02,ez((j-3.62)/1.0));if(d.c)this.jet.material.color.set(d.c.split(',')[0]);}
    else{const u=t*.9+this.seed*5,n=Math.floor(u/11),q=u%11,k=(n*7+Math.floor(this.seed*3))%5,sp=t<this.talk;
      if(sp&&q<99){const s=Math.sin(t*3.1);R={p:[-.22-.05*s,hy-.42+.04*s,.34],n:[.25,.55,-.3],f:[-.1,.35,1],tool:'palm',grip:'flat'};L=flat(1,.24,he);x={lean:.06,hp:.03*Math.sin(t*2.6),hr:.04*Math.sin(t*1.3)};}
      else if(k<2){oL=this.gl;oR=this.rag;const w=t*5.5;L={p:[.06,hy-.47,.31],t:[.18,1,.12],tool:'hold'};R={p:[-.02+.018*Math.cos(w),hy-.41+.022*Math.sin(w),.315],n:[.75,-.35,-.1],f:[.35,-.35,.8],tool:'palm',grip:'claw'};x={hp:near&&q%7>3?.02:.24,lean:.03};if(!(near&&q%7>3))at=null;}
      else if(k===2){R=flat(-1,.27,he);L=flat(1,.27,he);x={lean:.15+.02*Math.sin(t*.8),hp:-.08,sd:.03*Math.sin(t*.5)};}
      else if(k===3){oR=this.rag;const w=t*2.4;R={p:[-.12+.15*Math.sin(w),cy+.022,he-.05+.07*Math.cos(w)],n:[0,-1,.05],f:[.15,0,1],tool:'palm',grip:'flat'};L=flat(1,.26,he);x={lean:.17,hp:.16,tw:.05*Math.sin(w)};if(q%6>2)at=null;}
      else a={k:'arms'};}
    this.pan&&(this.pan.visible=!!J&&this.way(J.i)==='fry'&&J.t>1.45&&J.t<4.9)||this.fly&&(this.g.remove(this.fly),this.fly=null);
    this.give('R',oR);this.give('L',oL);if(!a)a={k:'use',R,L,...x};this.draw(dt,t,{a,at:at||undefined,go,w:t<this.wv&&!J?1:0});
    this.jet.visible=!!jet;if(jet){V.copy(H.H.R.p);const c=this.cupM.position;this.jet.position.set(c.x,c.y+.175,c.z);this.jet.scale.y=.14;}}
  way(i){const k=DRINKS[i].k;return this.fry(i)?'fry':k==='glass'?'mix':'take';}
  // повар подбрасывает заказ на сковороде
  panUp(k,u,J){const P_=this.pan;P_.position.set(-.07,1.10+.05*k,.24+.28);P_.rotation.set(-.10-.35*k,PI-.25,0,'YXZ');if(!this.fly){const d=DRINKS[J.i];this.fly=prop(d.k==='bowl'?'burger':d.k,d.c||undefined);this.g.add(this.fly);}this.fly.position.set(P_.position.x,P_.position.y+.03+k*.34,P_.position.z);this.fly.rotation.x=(u%1<.74?(u%1)/.74:0)*PI*2;}
  key(){}
  stand(){return null;}
  cam(cam,dt,t){const z=this.vz;cam.up.set(0,1,0);const ph=cam.aspect<1;cam.position.set(...this.wor(ph?6.6:7.15,1.62+Math.sin(t*.8)*.004,z+.1));cam.lookAt(...this.wor(9.3,ph?.75:1.02,this.pz+this.dz(z+.1,this.pz)*.25));}
}
export class Croupier extends Man{
  constructor(ctx,R,roul){super(ctx,'rulet');this.R=R;this.ro=roul;ctx.world.add(this.g);this.g.position.set(R.x-.35,0,R.z-1.06);this.nextSay=9;}
  update(dt,vis,t){const up=this.ready(vis);this.show(vis);if(!vis)return;const s=this.ro.s,sp=s&&s.win>=0?s.t:-1,RR=this.R,ty=RR.y,hy=this.hy,x0=this.g.position.x,nx=x0+cl((((sp>=0&&sp<7?RR.x-.62:RR.x-.3)-x0)*Math.min(1,dt*2)),-dt,dt),wx=RR.x+RR.wx-nx;this.g.position.x=nx;
    if(up){let R,L,x={},at=this.ctx.cam.position.toArray();const fl=(q,a,b)=>({p:[q*a,ty+.02,b],n:[0,-1,.05],f:[-q*.2,0,1],tool:'palm',grip:'flat'}),open=(q,a,y,b)=>({p:[q*a,y,b],n:[-q*.2,.9,-.1],f:[q*.25,.15,1],tool:'palm',grip:'flat'});const near=V.set(...at).distanceTo(V2.set(nx,1.4,RR.z))<6;
      if(sp>=0&&sp<1.4){const w=sp*7;R={p:[cl(wx,-.55,0)+.10*Math.cos(w),ty+.16,.56+.10*Math.sin(w)],n:[0,-1,0],f:[-.3,-.1,1],tool:'tip',grip:'pinch'};L=fl(1,.24,.46);x={lean:.18,hp:.2,tw:-.12};at=[RR.x+RR.wx,1,RR.z];}
      else if(sp>=0&&sp<7.2){R=fl(-1,.24,.46);L=fl(1,.24,.46);x={lean:.13,hp:.12};at=[RR.x+RR.wx,1,RR.z];}
      else if(sp>=7.2&&sp<10.4){const e=Math.sin((sp-7.2)*1.3);R=fl(-1,.22,.46);L=open(1,.24+.20*Math.abs(e),ty+.16+.06*e,.46);x={lean:.08,hr:.06};}
      else if(s&&s.win<0){const e=Math.sin(t*1.7);R=open(-1,.28+.04*e,ty+.18,.42);L=open(1,.30-.04*e,ty+.18,.42);x={lean:.07,hp:-.04,tw:.05*e};}
      else{const q=(t*.8+2)%24;if(q<8){R=fl(-1,.23,.44);L=fl(1,.23,.44);x={lean:.10};}else if(q<16){R={p:[-.05,hy-.52,.24],n:[.2,0,-1],f:[1,-.2,.15],tool:'palm',grip:'flat'};L={p:[.06,hy-.50,.27],n:[-.2,0,-1],f:[-1,-.2,.15],tool:'palm',grip:'flat'};}else{const e=Math.sin(t*1.2);R=fl(-1,.23,.44);L={p:[.16+.16*e,ty+.03,.50],n:[0,-1,0],f:[0,0,1],tool:'palm',grip:'flat'};x={lean:.14,hp:.16};at=null;}if(!near)at=[RR.x+2*Math.sin(t*.2),1.3,RR.z+3];}
      this.draw(dt,t,{a:{k:'use',R,L,...x},at:at||undefined,go:Math.abs(nx-x0)>dt*.12});}
    const me=this.ctx.me;if(me.on&&!P.mode&&t>this.nextSay&&Math.hypot(me.w.x-this.R.x,me.w.z-this.R.z)<2.6){this.nextSay=t+38;this.say(pick(['Делайте ставки! Или хотя бы делайте вид.','Стол открыт. Зеро сегодня в настроении.','Колесо честное: я его сама смазываю.']),t,4);}}
}
