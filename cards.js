// Карточный стол: «Дурак подкидной» на 2-4 места. Правила в durak.js, карты на сукне в cardtable.js, здесь рука, сеть и ходы капитана.
import {PerspectiveCamera,Vector3} from 'three';import * as D from './durak.js';import {Table,picture,cell,CW,CH} from './cardtable.js';import {P,pub,say,el,btn,earn,nameOf} from './play.js';
export const CAP='Капитан Штиль',BOT2='Гек';const bot=id=>id==='b1'||id==='b2',RED=k=>k>1;
const NAMES=['пики','трефы','бубны','червы'];
export class Cards{
  constructor(ctx,T){Object.assign(this,{ctx,T,k:'c',kind:'cards',title:'Подкидной дурак',pl:[],s:null,wait:0,paid:-1,gn:0,fov:52,hp:[],air:new Set(),thw:{},ln:-1});this.tb=new Table(ctx,T);P.hooks.c=(d)=>this.recv(d);}
  pack(){return[this.pl,this.s?D.packS(this.s):0,this.gn];}
  recv(d){if(!Array.isArray(d)||!Array.isArray(d[0]))return false;const pl=d[0].slice(0,4).map(x=>String(x).slice(0,16));let s=null;if(d[1]){s=D.unpackS(d[1]);if(!s||s.h.length!==pl.length)return false;}this.pl=pl;this.gn=+d[2]||0;this.set(s);return true;}
  send(){pub('c',this.pack());}
  live(id){return bot(id)||id===this.ctx.myId?bot(id)||P.mode===this:this.ctx.peers().some(m=>m.id===id&&m.x&&m.x.k==='c');}
  name(id){return id==='b1'?CAP:id==='b2'?BOT2:id===this.ctx.myId?'Вы':nameOf(id)||'Гость';}
  get me(){return this.pl.indexOf(this.ctx.myId);}
  open(body,tools){this.body=body;this.sit();this.box=el('div','cards');body.append(this.box);this.sel=-1;this.old='';
    this.t1=btn('Новая партия',()=>this.deal());this.t2=btn('',()=>{const cap=this.pl.includes('b1');this.pl=this.pl.filter(x=>x!=='b1');if(!cap)this.pl.push('b1');this.send();this.draw();});tools.append(this.t2,this.t1);
    const id=this.ctx.myId;if(!this.playing()||!this.pl.some(x=>!bot(x)&&this.live(x)&&x!==id)){this.s=null;this.pl=this.pl.filter(x=>x!==id&&!bot(x)&&this.live(x));this.pl.push(id);if(this.pl.length<2)this.pl.push('b1');this.send();}
    else if(!this.pl.includes(id)&&this.pl.length<4)this.queue=true;this.draw();}
  close(){this.queue=false;if(!this.playing()){this.pl=this.pl.filter(x=>x!==this.ctx.myId);this.s=null;this.send();}this.air.clear();this.still();}
  playing(){return!!this.s&&this.s.ph==='play';}
  deal(){const pl=this.pl.filter(x=>this.live(x));if(!pl.includes(this.ctx.myId))pl.push(this.ctx.myId);for(const m of this.ctx.peers())if(m.x&&m.x.k==='c'&&!pl.includes(m.id)&&pl.length<4)pl.push(m.id);if(pl.length<2)pl.push('b1');const lost=this.s&&this.s.ph==='over'&&this.s.loser>=0?pl.indexOf(this.pl[this.s.loser]):-1;this.pl=pl;this.gn++;this.set(D.deal(pl.map(()=>''),Math.random,lost<0?-1:(lost+pl.length-1)%pl.length));this.send();this.ctx.Snd.fx('shuf');}
  set(s){const was=this.s,R={},me=P.mode===this;this.s=s;this.wait=0;if(me)for(const e of this.box.querySelectorAll('.hand .card'))R[e.dataset.c]=e.getBoundingClientRect();
    if(me){if(s&&s.ph==='over'&&this.paid!==this.gn){this.paid=this.gn;const m=this.me;if(m>=0){this.ctx.did('cards');if(s.loser!==m)this.ctx.did('cardswin');if(s.loser===m){this.ctx.Snd.fx('lose');}else if(s.loser>=0){this.ctx.Snd.fx('win');earn(this.pl.length>2?35:25,'В дураках '+this.name(this.pl[s.loser])+'.');}}}this.draw();}
    this.lay(was,s,R);}
  // ── карты на сукне ──
  // угол места игрока за столом: у вошедших из сети по креслу, у капитана своё кресло, остальным напротив
  ang(i){const id=this.pl[i],K=this.ctx.K,T=this.T,of=n=>Math.atan2(K.seats[n][0]-T.x,K.seats[n][2]-T.z);if(id===this.ctx.myId)return this.tb.a;if(id==='b1')return of(40);const m=this.ctx.peers().find(q=>q.id===id);if(m&&m.s&&Math.hypot(m.p[0]-T.x,m.p[2]-T.z)<2)return of(m.s-1);return this.tb.a+Math.PI*(1+(i%2?.5:0)*(this.pl.length>2?1:0));}
  held(i){return this.pl[i]!=='b2';}
  hold(){return this.pl.includes('b1')&&this.pl.some(x=>!bot(x)&&this.live(x));}
  thr(id){const k=(this.tb.t-(this.thw[id]===undefined?-9:this.thw[id]))/.62;return k<1?k:undefined;}
  rect(c){const e=P.mode===this&&this.box.querySelector('.hand [data-c="'+c+'"]');return e?e.getBoundingClientRect():{left:innerWidth/2-30,top:innerHeight-60,width:60,height:85};}
  pose(c){const s=this.s,T=this.tb,m=P.mode===this?this.me:-1;let k;if(!s)return null;if((k=s.d.indexOf(c))>=0)return T.deck(k);for(let j=0;j<s.t.length;j++){if(s.t[j][0]===c)return T.slot(j,s.t.length,0);if(s.t[j][1]===c)return T.slot(j,s.t.length,1);}
    for(let i=0;i<s.h.length;i++)if((k=s.h[i].indexOf(c))>=0)return i===m?T.screen(this.rect(c)):this.held(i)?T.hand(this.ang(i)):T.fan(this.ang(i),k,s.h[i].length);
    k=this.hp.indexOf(c);if(k<0)k=this.hp.push(c)-1;return T.heap(k,c);}
  still(){const T=this.tb;if(!this.s){T.gather(true);return;}for(let c=0;c<36;c++)T.put(c,this.pose(c));}
  sit(){const T=this.T,w=this.ctx.me.w;this.tb.a=Math.atan2(w.x-T.x,w.z-T.z);this.tb.sides();this.cp=null;this.still();}
  loc(s){const o=Array(36).fill('x');s.d.forEach(c=>o[c]='d');s.h.forEach((h,i)=>h.forEach(c=>o[c]='h'+i));s.t.forEach(([a,b],j)=>{o[a]='t'+j;if(b>=0)o[b]='u'+j;});return o;}
  land(){const T=this.tb;if(T.t-(this.sn||0)>.045){this.sn=T.t;this.ctx.Snd.fx('card',P.mode===this?null:[this.T.x,this.T.y,this.T.z],.9);}}
  // что изменилось между двумя положениями партии, то и летит: ход на стол, бито в сторону, добор из колоды
  lay(was,s,R){const T=this.tb,m=P.mode===this?this.me:-1,fresh=this.ln!==this.gn;this.ln=this.gn;if(!s||!this.near){this.hp=[];this.air.clear();this.still();if(P.mode===this)this.draw();return;}
    const snd=()=>this.land(),to=(c,o)=>{const mine=m>=0&&s.h[m].includes(c);if(mine){this.air.add(c);const e=this.box.querySelector('.hand [data-c="'+c+'"]');if(e)e.style.visibility='hidden';o={...o,h:.05,end:()=>{this.air.delete(c);const q=this.box&&this.box.querySelector('.hand [data-c="'+c+'"]');if(q)q.style.visibility='';}};}T.fly(c,this.pose(c),o);};
    if(fresh||!was){this.hp=[];this.air.clear();for(const o of T.C)o.Q.length=0;T.gather(false);this.ctx.Snd.fx('shuf',m>=0?null:[this.T.x,this.T.y,this.T.z]);let q=0;for(let k=0;k<6;k++)for(const h of s.h)if(h[k]!==undefined)to(h[k],{d:.55+.075*q++,t:.34,h:.10,sp:.9,end:snd});s.d.forEach((c,k)=>T.fly(c,T.deck(k),{d:k?.45:.7+.075*q,t:k?.12:.4,h:k?0:.16,end:k?null:snd}));return;}
    const A=this.loc(was),B=this.loc(s),mv=[...Array(36).keys()].filter(c=>A[c]!==B[c]),on=c=>B[c][0]==='t'||B[c][0]==='u',h0=c=>A[c][0]==='h',done=new Set(),n0=was.t.length;let base=.12,sk=0;
    for(const c of mv)if(h0(c)){const i=+A[c][1],skip=!on(c);if(i===m){this.air.delete(c);if(R[c])T.start(c,T.screen(R[c]));}this.thw[this.pl[i]]=T.t;
      if(on(c)){T.fly(c,this.pose(c),{t:.42,h:i===m?.10:.13,sp:(c%2?1:-1)*(i===m?1.1:1.9),end:snd});done.add(c);}
      else if(i!==+B[c][1]||B[c]==='x'){let j=i===was.f?was.t.findIndex(([a,b])=>b<0&&D.beats(c,a,was.k)):-1;T.fly(c,j>=0?T.slot(j,n0,1):T.slot(n0+sk,n0+sk+1,0),{t:.42,h:.12,sp:1.3,end:snd});sk++;base=1.15;}void skip;}
    const X=mv.filter(c=>B[c]==='x'&&!done.has(c)),H=mv.filter(c=>B[c][0]==='h'&&A[c]!=='d'),N=mv.filter(c=>B[c][0]==='h'&&A[c]==='d').sort((x,y)=>was.d.indexOf(y)-was.d.indexOf(x));
    X.forEach((c,q)=>to(c,{d:base+q*.03,t:.40,h:.05,sp:1.2,end:q?null:snd}));H.forEach((c,q)=>to(c,{d:base+q*.05,t:.40,h:.10,sp:.5,end:snd}));const b2=X.length+H.length?base+.42+.03*(X.length+H.length):.1;N.forEach((c,q)=>to(c,{d:b2+q*.12,t:.36,h:.10,sp:.8,end:snd}));
    // остальные чуть сдвигаются: стол шире, веер короче
    for(let c=0;c<36;c++)if(!mv.includes(c)&&(on(c)||B[c][0]==='h'&&+B[c][1]!==m&&!this.held(+B[c][1])))T.fly(c,this.pose(c),{t:.22,h:0});for(const c of mv)if(on(c)&&!done.has(c))T.fly(c,this.pose(c),{end:snd});}
  // камера за столом: сукно целиком между подписями сверху и рукой снизу на любом экране
  fit(){const W=innerWidth,H=innerHeight,T=this.T,a=this.tb.a,C=this.fc||(this.fc=new PerspectiveCamera()),wide=W>H,big=wide&&H>520,ph=(big?29:wide?47:60)*Math.PI/180,hw=Math.min(wide&&H<=480?66:84,(W-30)/4.1),y0=big?H*.525:wide?56:Math.min(230,H*.27),y1=H-(wide?hw*1.42+(big?26:16):hw*1.42+136),S=Math.sin(a),K=Math.cos(a),v=new Vector3(),pt=(u,b)=>v.set(T.x+K*u-S*b,T.y,T.z-S*u-K*b).project(C);C.fov=this.fov=big?70:wide?50:58;C.aspect=W/H;C.updateProjectionMatrix();let d=1.3,b0=0;const L=new Vector3(),p=new Vector3();
    for(let i=0;i<30;i++){L.set(T.x-S*b0,T.y,T.z-K*b0);p.set(L.x+S*Math.cos(ph)*d,L.y+Math.sin(ph)*d,L.z+K*Math.cos(ph)*d);C.position.copy(p);C.up.set(0,1,0);C.lookAt(L);C.updateMatrixWorld();const t=pt(0,.33),ty=(1-t.y)/2*H,l=pt(-.54,.2),x=Math.abs(l.x),q=pt(0,-.22),by=(1-q.y)/2*H,k=Math.max((by-ty)/Math.max(60,y1-y0),big?0:x*W/(W-20));d*=1+(k-1)*.6;d=Math.max(.7,Math.min(1.95,d));b0+=((y0+y1)/2-(ty+by)/2)/H*d*.8;b0=Math.max(-.6,Math.min(.6,b0));}
    this.cp={p,L,W,H,n:0};}
  // подписи и кнопки, привязанные к месту на столе
  spot(u,v,cam){const S=Math.sin(this.tb.a),K=Math.cos(this.tb.a),q=new Vector3(this.T.x+K*u-S*v,this.T.y+.01,this.T.z-S*u-K*v).project(cam);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight];}
  mark(cam){if(this.cnt){const[u,v]=this.tb.dk,[x,y]=this.spot(u,v-CH*.72,cam);this.cnt.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,0)`;}
    for(const e of this.box.querySelectorAll('.aim')){const j=+e.dataset.j,P0=this.tb.slot(j,this.s.t.length,0).p,q=new Vector3(P0.x,P0.y,P0.z).project(cam),x=(q.x+1)/2*innerWidth,y=(1-q.y)/2*innerHeight,k=innerHeight/2/Math.tan(cam.fov*Math.PI/360)/cam.position.distanceTo(P0);const w=Math.max(44,CW*k*1.1),h=Math.max(44,CH*k*.95);Object.assign(e.style,{width:w+'px',height:h+'px',transform:`translate(${x-w/2}px,${y-h/2}px)`});}}
  act(a,c,j){const m=this.me;if(m<0||!this.s)return;const s=D.play(this.s,m,a,c,j);if(!s){this.ctx.Snd.fx('tv',null,.3);return;}this.set(s);this.send();}
  card(c,cls,f){const e=btn('',f,'card '+cls),su=D.su(c),[x,y]=cell(c);if(RED(su))e.classList.add('red');e.dataset.c=c;if(picture()){e.classList.add('pic');e.style.backgroundImage=`url(${picture()})`;e.style.backgroundPosition=x/8*100+'% '+y/4*100+'%';}else e.append(el('b','',D.RANK[D.rk(c)]),el('i','',D.SUIT[su]+'\uFE0E'));e.setAttribute('aria-label',D.RANK[D.rk(c)]+' '+NAMES[su]);return e;}
  draw(){if(P.mode!==this)return;const b=this.box,s=this.s,m=this.me;b.replaceChildren();this.cnt=null;const others=this.pl.map((id,i)=>[id,i]).filter(([id])=>id!==this.ctx.myId),word=n=>n+(n%10===1&&n%100!==11?' карта':n%10>1&&n%10<5&&(n%100<10||n%100>20)?' карты':' карт');
    if(m>0)others.sort((a,c)=>((a[1]-m+9*this.pl.length)%this.pl.length)-((c[1]-m+9*this.pl.length)%this.pl.length));
    const top=el('div','row');for(const[id,i]of others){const d=el('div','seat'+(s&&s.ph==='play'&&(s.f===i||s.a===i)?' on':''));d.append(el('b','',this.name(id)),el('span','',s?s.h[i].length?word(s.h[i].length)+(s.ph==='play'?s.f===i?', отбивается':s.a===i?', ходит':'':''):'вышел':bot(id)?'готов играть':'за столом'));top.append(d);}b.append(top);
    if(!s){const mid=el('div','mid');mid.append(el('p','lead',this.queue?'Партия идёт. Сядете за неё со следующей раздачи.':'Козырь бьёт всё, шестёрок не жалко. Кто остался с картами, тот и дурак.'),btn('Раздать карты',()=>this.deal(),'big'));b.append(mid);}
    else{const c=this.cnt=el('div','cnt'+(RED(s.k)?' red':''));c.append(el('b','',s.d.length?s.d.length:'козырь'),el('i','',D.SUIT[s.k]+'\uFE0E'));c.setAttribute('aria-label','В колоде '+s.d.length+', козырь '+NAMES[s.k]);b.append(c);
      if(m===s.f&&this.sel>=0)s.t.forEach(([a,d],j)=>{if(d>=0||!D.beats(this.sel,a,s.k))return;const e=btn('',()=>{const c=this.sel;this.sel=-1;this.act('c',c,j);},'aim');e.dataset.j=j;e.setAttribute('aria-label','Побить: '+D.RANK[D.rk(a)]+' '+NAMES[D.su(a)]);b.append(e);});}
    this.t1.hidden=!s;this.t2.hidden=this.playing();this.t2.textContent=this.pl.includes('b1')?'Без капитана':'Позвать капитана';this.t2.hidden=this.t2.hidden||this.pl.filter(x=>!bot(x)).length<2;
    if(s&&m>=0){const act=el('div','acts'),op=s.t.some(q=>q[1]<0);if(s.ph==='play'){if(m===s.f&&op&&!s.take)act.append(btn('Беру',()=>this.act('take')));if(m!==s.f&&s.t.length&&!s.p[m]&&(s.take||!op))act.append(btn(s.take?'Пусть берёт':'Бито',()=>this.act('pass')));}else act.append(btn('Раздать ещё',()=>this.deal(),'big'));b.append(act);
      const hand=el('div','hand'),h=[...s.h[m]].sort((x,y)=>(D.su(x)===s.k)-(D.su(y)===s.k)||D.su(x)-D.su(y)||D.rk(x)-D.rk(y));hand.style.setProperty('--n',Math.max(6,h.length));for(const c of h){const can=m===s.f?D.canBeat(s,m,c)>=0:D.canAdd(s,m,c);const open=s.t.filter(q=>q[1]<0&&D.beats(c,q[0],s.k)).length,e=this.card(c,(can?'can':'no')+(this.sel===c?' sel':''),()=>{if(m===s.f&&open>1){this.sel=this.sel===c?-1:c;this.draw();return;}this.sel=-1;this.act('c',c);});if(this.air.has(c))e.style.visibility='hidden';hand.append(e);}b.append(hand);}
    this.mark(this.ctx.cam);this.say();}
  say(){const s=this.s,m=this.me;if(!s){say('');return;}if(s.ph==='over'){say(s.loser<0?'Ничья: карты кончились у обоих':s.loser===m?'Вы остались в дураках':'В дураках '+this.name(this.pl[s.loser]));return;}if(m<0){say('Партия идёт, вы смотрите');return;}
    const op=s.t.some(q=>q[1]<0);say(m===s.f?s.take?'Вы берёте. Вам могут подкинуть ещё':!s.t.length?'Ждите хода':this.sel>=0?'Выберите карту, которую бьёте':op?'Отбивайтесь или берите':'Отбились! Ждём, не подкинут ли ещё':s.t.length?s.p[m]?'Ждём остальных':'Можно подкинуть карту того же достоинства':m===s.a?'Ваш ход':'Ходит '+this.name(this.pl[s.a]));}
  update(dt,vis,now){const c=this.ctx.cam.position,me=P.mode===this;this.near=me||!!vis&&Math.hypot(c.x-this.T.x,c.z-this.T.z)<11&&Math.abs(c.y-1.5)<2;this.tb.update(dt,this.near);if(!me)return;P.eph={k:'c'};const s=this.s;if(!s||s.ph!=='play')return;
    // кто ушёл из-за стола, за того доигрывает Гек
    const hum=this.pl.filter(x=>!bot(x)&&this.live(x)).sort();if(hum[0]!==this.ctx.myId)return;
    const gone=this.pl.findIndex(x=>!bot(x)&&!this.live(x));if(gone>=0){this.miss=(this.miss||0)+dt;if(this.miss>9){this.miss=0;this.pl[gone]=this.pl.includes('b2')?'b1':'b2';this.send();this.draw();}}else this.miss=0;
    this.wait+=dt;if(this.tb.busy)this.wait=Math.min(this.wait,.45);if(this.wait<1.15)return;
    for(let i=0;i<this.pl.length;i++)if(bot(this.pl[i])){const mv=D.think(s,i);if(!mv)continue;const n=D.play(s,i,...mv);if(!n)continue;this.set(n);this.send();return;}void now;}
  cam(cam,dt,t){if(!this.cp||this.cp.W!==innerWidth||this.cp.H!==innerHeight)this.fit();const c=this.cp;cam.up.set(0,1,0);cam.position.copy(c.p);cam.position.y+=Math.sin(t*.7)*.002;cam.lookAt(c.L);if(c.n<3||this.box.querySelector('.aim')||t%.5<dt){c.n++;cam.updateMatrixWorld();this.mark(cam);}}
}
