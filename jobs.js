// Смысл игры: бар это лобби, главное на арене. Вдвоём отбиваемся от роботов, победили босса: корабль летит к следующей планете, в каюте новая игрушка, за болты сильнее оружие, и снова в бой.
// Здесь страница «Арена» (J): бой, оружейная, мелкие поручения жителей, коллекция игрушек; табло у портала на мостике и встреча победителей. Сам бой в combat.js.
// Поручения считаются из номера, поэтому у обоих одинаковые и не кончаются; по сети ходят только номера, счёт и номер рейса.
import * as THREE from 'three';import {P,pub,earn,el,btn} from './play.js';import {DRINKS} from './bar.js';import {WHO} from './lines.js';import {PLACES} from './travel.js';import {WORLDS,VOY,disc} from './helm.js';import {bag,rng,toy,toyGeo,drawToy} from './toys.js';import {prop} from './props.js';import {ZN} from './zones.js';
import {Board} from './board.js';import {GUNS,BOOST} from './guns.js';import {BOSSES} from './foes.js';
const tele0=C=>{const p=C.K.marks.tele0.p;return[p[0],p[1]+1.9,p[2]];},$=i=>document.getElementById(i),PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),V=new THREE.Vector3(),pick=a=>a[Math.floor(Math.random()*a.length)];
const pl=(n,a,b,c)=>{const q=n%100,r=n%10;return n+' '+(q>10&&q<20?c:r===1?a:r>1&&r<5?b:c);};
// ── заказы: кто угодно из жителей просит что угодно из любого бара ──
const FOLK=['beard','smoke','mira','rita','gek','stil','plush','bosun','punk','alien','cherry','baron','vera','doc','pilot'];
const BARS={bar:['в главном баре',0],cafe:['в кафе «Невесомость»',8],fang:['в баре «Пасть»',13],top:['в баре «Выше некуда»',15],ecl:['в баре «Затмение»',14]};
let MENU=null;const menu=()=>MENU||(MENU=DRINKS.map((d,i)=>({i,b:i<7?'bar':['cafe','fang','top','ecl'].find(k=>d[k]),d})).filter(q=>q.b&&!/^(cig|cigar|hook|plush)$/.test(q.d.k)));
const THANKS=['Спасибо! Выручаете','Вот это сервис! Держите болты','Ещё тёплое! Ну вы даёте','Ровно то, о чём мечталось','Быстрее, чем Шестерёнкин. Ему не говорите','За ваше здоровье, хозяева!','Лучший бар в этой галактике, честно'];
const CHEER=['Чемпионы вернулись! Наливайте им за счёт бара','Я видел бой на экране. Вы звери!','Роботы теперь боятся слова «бар»','За победителей! До дна!','Мои болты были на вас. Ну, почти все','Арена ваша! Наш бар гордится','Покажите ещё раз, как вы его в котёл!','Кто тут лучшие? Вы тут лучшие!'];
const NEED=['Мне бы «$»','Хозяева, хочется «$»','Умираю, хочу «$»','Если не трудно, принесите «$»'];
// ── игры и всё остальное. k: какое событие считать; n: сколько нужно; max: засчитать лучший результат; at: место на карте; r: болты; duo: только вдвоём
const M=(C,f)=>()=>f(C.K.marks);
const GAMES=C=>[
  {k:'cards',n:[1],t:()=>'Сыграть партию в карты',s:'Вдвоём или с капитаном Штилем: угол главного зала, у дартса',at:18,m:M(C,m=>[m.cards.x,1.3,m.cards.z]),r:25},
  {k:'cardswin',n:[1],t:()=>'Не остаться в дураках за карточным столом',s:'Карточный стол в главном зале, у дартса',at:18,m:M(C,m=>[m.cards.x,1.3,m.cards.z]),r:40},
  {k:'pot',n:[3,5,7],t:n=>'Забить '+pl(n,'шар','шара','шаров')+' в бильярд',s:'Любой из двух столов',at:3,m:M(C,m=>[m.pool[0].x,1.3,m.pool[0].z]),r:25},
  {k:'pool',n:[1],t:()=>'Доиграть партию в бильярд',s:'Вдвоём или с соперником за столом',at:3,m:M(C,m=>[m.pool[1].x,1.3,m.pool[1].z]),r:45},
  {k:'range',max:1,n:[120,200,300,400],t:n=>'Набрать '+n+' очков в тире',s:'Тир в игровом зале',at:3,m:M(C,m=>[m.range.cx,1.7,m.range.z]),r:30},
  {k:'a0',max:1,n:[300,600,1000],t:n=>'Набрать '+n+' в «Звездолёте»',s:'Автоматы у стены главного холла',at:0,m:M(C,m=>[m.arcades[0].m[3],1.7,m.arcades[0].m[11]]),r:30},
  {k:'a1',max:1,n:[300,600,1000],t:n=>'Набрать '+n+' в «Метеорах»',s:'Автоматы у стены главного холла',at:0,m:M(C,m=>[m.arcades[1].m[3],1.7,m.arcades[1].m[11]]),r:30},
  {k:'a2',max:1,n:[100,200,400],t:n=>'Набрать '+n+' в «Гайкопаде»',s:'Автоматы у стены главного холла',at:0,m:M(C,m=>[m.arcades[2].m[3],1.7,m.arcades[2].m[11]]),r:30},
  {k:'slot',n:[3,5,8],t:n=>'Запустить автоматы в казино '+pl(n,'раз','раза','раз'),s:'Любой автомат, любая ставка',at:2,m:M(C,m=>[m.slots[1].x,1.8,m.slots[1].z||-6]),r:25},
  {k:'roul',n:[2,3,4],t:n=>'Сыграть на рулетке '+pl(n,'раз','раза','раз'),s:'Крупье ждёт в казино',at:2,m:()=>[-16.75,1.6,-.55],r:30},
  {k:'cash',n:[1,2,3],t:n=>'Забрать выигрыш до взрыва ракеты'+(n>1?', '+pl(n,'раз','раза','раз'):''),s:'Автомат «Ракета» в казино',at:2,m:M(C,m=>[m.slots[3].x,1.8,m.slots[3].z||-6]),r:30},
  {k:'lap',n:[1,2],t:n=>'Проехать '+pl(n,'круг','круга','кругов')+' по трассе',s:'Автодром: садитесь в любую машину',at:6,m:()=>[31.4,1.6,17.2],r:35},
  {k:'lesson',n:[1],t:()=>'Сдать любой урок в автошколе',s:'Автодром: сядьте в машину и выберите урок',at:6,m:()=>[31.4,1.6,17.2],r:35},
  {k:'kg',max:1,n:[140,200,260],t:n=>'Ударить грушу на '+n+' кг',s:'Груша у ринга, бить с разбега и в паузе',at:4,m:M(C,m=>[m.bags[0][0],1.5,m.bags[0][2]]),r:25},
  {k:'punch',n:[10,20,30],t:n=>'Попасть по груше '+pl(n,'раз','раза','раз'),s:'Груша у ринга',at:4,m:M(C,m=>[m.bags[0][0],1.5,m.bags[0][2]]),r:25},
  {k:'box',n:[1],t:()=>'Провести бой на ринге',s:'Вдвоём или с кем-то из жителей',at:4,m:M(C,m=>[m.ring.x,1.9,m.ring.z]),r:45},
  {k:'helm',n:[1],t:()=>'Прыгнуть к другой планете с мостика',s:'Встаньте к штурвалу и выберите, куда лететь',at:7,m:M(C,m=>m.wheel.p),r:45}];
const LIFE=C=>{const cat=()=>C.dev.cat&&C.dev.cat.p.map((v,i)=>v+(i===1?.6:0)),pn=()=>C.planet;return[
  {k:'talk',n:[3,4,5],t:n=>'Поболтать с жителями: '+n,s:'С каждым по разу',r:20,near:1},
  {k:'draw',n:[1],t:()=>'Нарисовать и сохранить картину',s:'Мастерская художника на втором этаже',at:9,m:()=>[-24.4,5.3,-2.6],r:45},
  {k:'hang',n:[1],t:()=>'Повесить картину на стену',s:'Мастерская, кнопка «Повесить на стену»',at:9,m:()=>[-24.4,5.3,-2.6],r:35},
  {k:'pet',n:[1,2],t:n=>'Погладить кошку Гайку'+(n>1?' два раза':''),s:'Гуляет по всему кораблю',r:15,m:cat,go:cat},
  {k:'feed',n:[1],t:()=>'Насыпать Гайке корм',s:'Миска у бара «Пасть»',at:13,m:M(C,m=>[m.catbowl[0],.6,m.catbowl[2]]),r:15},
  {k:'bell',n:[1],t:()=>'Позвонить в рынду',s:'Колокол на капитанском мостике',at:7,m:()=>[21.25,6.4,-18.3],r:15},
  {k:'song',n:[1],t:()=>'Поставить другую музыку',s:'Музыкальный автомат в главном зале',at:0,m:()=>[10.2,.7,8.9],r:12},
  {k:'mote',w:1,n:[2,3,4],t:n=>'Погладить пыльников на «Синьке»: '+n,s:'Наденьте маску и выйдите наружу',m:()=>{const w=C.me.w,L=pn().mo||[];let b=null,d=1e9;for(const q of L){const e=Math.hypot(q.p[0]-w.x,q.p[2]-w.z);if(e<d&&!(q.love>0)){d=e;b=q;}}return b&&[b.p[0],b.p[1]+.9,b.p[2]];},r:35},
  {k:'scope',w:1,n:[1],t:()=>'Найти наш корабль в подзорную трубу',s:'Смотровая площадка на «Синьке»',m:()=>{const s=pn().K.marks.scope;return[s[0],s[1]+.5,s[2]];},r:35},
  {k:'mask',w:1,n:[1],t:()=>'Выйти в маске на «Синьку»',s:'Портал на корабле стоит на капитанском мостике',m:()=>{const s=pn().K.marks.airlock;return[s[0],1.7,0];},r:25},
  {k:'order',x:'syn',w:1,n:[1],t:()=>'Заказать что-нибудь в баре «Выдох»',s:'Бар на планете «Синька»',m:()=>{const s=pn().map.places[1].l;return[s[0],1.7,s[2]];},r:30},
  {k:'buy',n:[1],t:()=>'Купить что-нибудь в торговом ряду',s:'Десять магазинов вокруг фонтана',at:5,m:M(C,m=>[m.fount[0],2,m.fount[2]]),r:30},
  {k:'hook',n:[2,3,4],t:n=>'Посидеть в кальянной: '+pl(n,'затяжка','затяжки','затяжек'),s:'Второй этаж, угол слева от большого окна',at:16,m:M(C,m=>[m.hookah[0],m.hookah[1]+1,m.hookah[2]]),r:18},
  {k:'order',x:'fang',n:[1],t:()=>'Заказать у Вишни в баре «Пасть»',s:'Клуб, стойка под балконом слева',at:13,m:()=>[-7.2,.7,16.4],r:18},
  {k:'order',x:'ecl',n:[1],t:()=>'Заказать что-нибудь в «Затмении»',s:'Клуб, вторая стойка',at:14,m:()=>[7.95,.7,16.6],r:18},
  {k:'order',x:'top',n:[1],t:()=>'Заказать что-нибудь в «Выше некуда»',s:'Бар на втором этаже',at:15,m:()=>[8.4,5.5,-12.2],r:18},
  {k:'tv',n:[1],t:()=>'Переключить телевизор в каюте',s:'Прилягте на кровать, пульт там',at:10,m:M(C,m=>[m.bed.x,4.9,m.bed.z]),r:12},
  {k:'hug',duo:1,n:[1],t:()=>'Обняться',s:'Подойдите друг к другу',m:'pal',r:25},
  {k:'kiss',duo:1,n:[1],t:()=>'Поцеловаться',s:'Подойдите друг к другу',m:'pal',r:25},
  {k:'cud',duo:1,n:[1],t:()=>'Полежать в обнимку в каюте',s:'Прилягте оба на кровать',at:10,m:M(C,m=>[m.bed.x,4.9,m.bed.z]),r:30},
  {k:'treat',duo:1,n:[1],t:()=>'Угостить друг друга в любом баре',s:'В меню бара выберите, кому налить',at:0,m:()=>[0,1.8,-1.1],r:25},
  {k:'gift',duo:1,n:[1],t:()=>'Подарить друг другу подарок',s:'В магазине переключите покупку на второго игрока',at:5,m:M(C,m=>[m.fount[0],2,m.fount[2]]),r:35}];};

import {MODES,SKILL,lastSet} from './teams.js';
export class Jobs{
  constructor(ctx){const L=ctx.LS;Object.assign(this,{ctx,k:'z2',kind:'jobs',title:'Арена',lock:false,zone:'h',L:[null,GAMES(ctx),LIFE(ctx)],c:new Map(),trk:cl(L.get('trk',-1)|0,-1,2),q:null,known:new Map(),met:new Set(),dirty:true,board:null,hs:'',seenN:0});
    const s=L.get('jobs',null);this.S=this.ok(s)||[[0,0,0],[0,0,0],[0,0,0]];this.lv=Math.max(0,L.get('voyn',0)|0);if(!s||!this.ok(s))this.skipDuo();P.S.o2={n:1,id:ctx.myId,d:this.lv};P.hooks.o2=(d,m)=>this.reach(d,m);
    P.S.o1={n:1,id:ctx.myId,d:this.S};P.hooks.o1=(d,m)=>this.merge(d,m);if(ctx.helm.voy!==this.lv)ctx.helm.setVoy(this.lv,true);
    const h=this.H=$('jobs');h.onclick=()=>{if(!P.mode&&ctx.me.on)ctx.enter2(this);};this.mk=$('mark');this.vo=$('voy');this.vo.onclick=()=>this.vo.classList.remove('on');this.sign();this.shelf();}
  ok(s){if(!Array.isArray(s)||s.length!==3)return null;const o=[];for(const q of s){if(!Array.isArray(q)||q.length!==3||!q.every(v=>Number.isInteger(v)&&v>=0&&v<1e7))return null;o.push(q.slice());}return o;}
  get total(){return this.S[0][2]+this.S[1][2]+this.S[2][2];}
  duo(){return this.ctx.peers().length>0;}
  // дело номер i в очереди s: одинаковое у обоих игроков
  job(s,i){const key=s+':'+i;let J=this.c.get(key);if(J)return J;const r=rng(i*31+s*7+3);
    if(s===0){const w=FOLK[bag(i,FOLK.length,3)],B=menu(),q=B[bag(i,B.length,71)],b=BARS[q.b];J={s,i,k:'give',n:1,who:w,item:q.i,b,t:WHO[w]+' ждёт: '+q.d.n,sub:'Возьмите '+b[0]+' и отнесите',r:20+Math.round(q.d.p*1.1/5)*5};}
    else{const A=this.L[s],d=A[bag(i,A.length,s===1?19:29)],a=Math.floor(r()*d.n.length),n=d.n[a];J={s,i,k:d.k,x:d.x,n,d,max:d.max,duo:d.duo,w:d.w,t:d.t(n),sub:d.s,at:d.at,r:d.r+(d.n.length>1?a*5:0)};}
    this.c.set(key,J);if(this.c.size>60)this.c.delete(this.c.keys().next().value);return J;}
  cur(s){return this.job(s,this.S[s][0]);}
  // дела для двоих не выпадают, пока второго игрока нет
  skipDuo(){for(let k=0;k<30&&this.cur(2).duo&&!this.duo();k++)this.S[2]=[this.S[2][0]+1,0,this.S[2][2]];}
  save(){this.ctx.LS.set('jobs',this.S);this.dirty=true;}
  send(){pub('o1',this.S.map(q=>q.slice()));}
  // ── событие в игре: k что случилось, v сколько, x подробность ──
  did(k,v=1,x){if(!this.ctx.me.on)return;let hit=false;for(let s=0;s<3;s++){const J=this.cur(s),q=this.S[s];if(J.k!==k||J.x&&J.x!==x)continue;if(k==='talk'){if(this.met.has(x))continue;this.met.add(x);}
      const p=J.max?Math.max(q[1],Math.min(J.n,Math.floor(v))):Math.min(J.n,q[1]+v);if(p<=q[1])continue;q[1]=p;hit=true;if(this.trk!==s)this.track(s);if(p>=J.n)this.finish(s,J);else this.ctx.Snd.fx('blip',null,.6);}
    if(hit){this.save();this.send();}}
  finish(s,J){this.S[s]=[this.S[s][0]+1,0,this.S[s][2]+1];if(s===2){this.met.clear();this.skipDuo();}this.pay(J,'');}
  pay(J,who){const two=this.duo(),b=Math.round(J.r*(two?1.5:1));setTimeout(()=>{if(!this.ctx.me.on)return;earn(b,(who?who+': ':'Дело сделано: ')+J.t+(two?'. Вдвоём больше':''));this.ctx.Snd.fx('win',null,.6);},J.s===0&&!who?1500:500);this.flash=[J.s,this.ctx.now+1.6];}
  // ── победа на арене: следующий рейс. Прав тот, у кого номер больше ──
  won(lv){if(lv<=this.lv)return;this.lv=lv;this.ctx.LS.set('voyn',lv);pub('o2',lv);this.ctx.helm.setVoy(lv);this.shelf();this.dirty=true;}
  reach(d,m){if(!Number.isInteger(d)||d<0||d>1e6)return false;if(d<this.lv){setTimeout(()=>pub('o2',this.lv),60);return true;}if(d>this.lv){this.lv=d;this.ctx.LS.set('voyn',d);this.shelf();this.dirty=true;if(!(this.ctx.combat&&this.ctx.combat.on))this.ctx.helm.setVoy(d,true);if(P.mode===this)this.fill();}return true;}
  // чемпионы вернулись в бар: жители хлопают и поздравляют, потом корабль прыгает к новой планете
  welcome(lv,mine){const C=this.ctx,t=C.now;C.Snd.fx('cheer',null,1);C.hearts&&C.hearts(6);C.crown&&C.crown(600);const w=C.me.w,L=C.dev.crowd.L.filter(l=>l.p&&l.f&&!(l.q&&l.q.lie)&&Math.abs(l.p[1]-w.y)<2).map(l=>[Math.hypot(l.p[0]-w.x,l.p[2]-w.z),l]).filter(q=>q[0]<16).sort((a,b)=>a[0]-b[0]).slice(0,3),A=CHEER.slice().sort(()=>Math.random()-.5);L.forEach(([,l],i)=>setTimeout(()=>{if(!P.mode&&C.me.on&&!(C.combat&&C.combat.on))C.tell(l,A[i]);},700+i*3600));this.q={lv:this.lv,mine,t:t+5};}
  skip(s){this.S[s]=[this.S[s][0]+1,0,this.S[s][2]];if(s===2){this.met.clear();this.skipDuo();}this.save();this.send();this.ctx.Snd.fx('shuf',null,.6);this.fill();}
  // чужой счёт: у каждой очереди прав тот, кто ушёл дальше. Первую сверку с вошедшим не празднуем, это старые дела
  merge(d,m){const o=this.ok(d);if(!o)return false;const t=this.known.get(m&&m.id),live=t!==undefined&&this.ctx.now>t+3&&this.ctx.me.on;if(t===undefined&&m)this.known.set(m.id,this.ctx.now);const S=this.S;let more=false,ch=false;
    for(let s=0;s<3;s++){const a=S[s],b=o[s],J=this.cur(s),dn=Math.max(a[2],b[2]);if(b[2]>a[2]&&live)this.pay(J,m.n||'Второй игрок');const n=b[0]>a[0]?[b[0],b[1],dn]:b[0]<a[0]?[a[0],a[1],dn]:[a[0],Math.max(a[1],b[1]),dn];if(n[0]!==a[0]&&s===2)this.met.clear();if(n.some((v,i)=>v!==a[i]))ch=true;if(n.some((v,i)=>v!==b[i]))more=true;S[s]=n;}
    if(ch){this.save();if(P.mode===this)this.fill();}
    if(more)setTimeout(()=>this.send(),60);return true;}
  // ── заказы ──
  holds(){const J=this.cur(0),d=this.ctx.me.drink;return!!d&&d.i===J.item;}
  man(){return this.ctx.dev.crowd.L.find(l=>l.id===this.cur(0).who);}
  // действие рядом с тем, кто ждёт
  offer(w){if(!this.holds())return null;const l=this.man();if(!l||!l.p||Math.abs(l.p[1]-w.y)>1.5||Math.hypot(l.p[0]-w.x,l.p[2]-w.z)>2.1)return null;const z=l.q&&l.q.lie&&!l.go;return{l:(z?'Оставить у кровати: ':'Отдать заказ: ')+DRINKS[this.cur(0).item].n,f:()=>{this.ctx.empty();this.ctx.Snd.fx('clink');if(!z)this.ctx.tell(l,pick(THANKS));this.did('give');}};}
  // тот, кто ждёт заказ, сам говорит, чего хочет
  wish(l){const J=this.cur(0);if(l.id!==J.who||this.holds())return null;const n=DRINKS[J.item].n.replace(/[«»]/g,'');return pick(NEED).replace('$',n)+'. Его дают '+J.b[0];}
  // ── где это: точка для метки и куда перенестись ──
  spot(J){const C=this.ctx,on=!!(C.planet&&C.planet.k),tp=()=>on?[C.planet.map.places[0].l[0],1.8,0]:tele0(C);if(J.s===0){if(on)return tp();if(this.holds()){const l=this.man();return l&&l.p?[l.p[0],l.p[1]+(l.h||1.6)+.25,l.p[2]]:null;}const p=PLACES[J.b[1]].l;return[p[0],p[1]+1.75,p[2]];}
    if(J.w){if(!on)return tp();return J.d.m();}if(on)return tp();if(J.d.near){const w=C.me.w;let b=null,d=1e9;for(const l of C.dev.crowd.L){if(!l.f||!l.p||this.met.has(l.id)||l.q&&l.q.lie&&!l.go)continue;const e=Math.hypot(l.p[0]-w.x,l.p[2]-w.z)+Math.abs(l.p[1]-w.y)*3;if(e<d){d=e;b=l;}}return b&&[b.p[0],b.p[1]+(b.h||1.6)+.25,b.p[2]];}
    if(J.d.m==='pal'){const p=C.peers()[0];return p?[p.p[0],p.p[1]+2.0,p.p[2]]:null;}return J.d.m?J.d.m():null;}
  goTo(J){const C=this.ctx,on=!!(C.planet&&C.planet.k),face=(p,q)=>Math.atan2(-(q[0]-p[0]),-(q[2]-p[2]));C.leave();const by=(p,q)=>{const n=C.dev.crowd.nav,a=n&&n.ready?n.closest(q[0],q[1],q[2],2.4):null,s=a?[a.x,a.y,a.z]:p;C.travel([s[0],s[1],s[2],face(s,q)]);};
    if(on&&!J.w){C.travel(C.planet.map.places[0].p);C.toast('Это на корабле: встаньте в портал');return;}if(J.w&&!on){C.travel(PLACES[17].p);C.toast('Это на планете «Синька»: встаньте в портал и выберите планету');return;}
    if(J.w){const p=C.planet.map.places,i={mote:3,scope:5,mask:2,order:1}[J.k];if(p[i].out)C.planet.wear(true);C.travel(p[i].p);return;}
    if(J.s===0&&!this.holds()){C.travel(PLACES[J.b[1]].p);return;}if(J.s===0){const l=this.man();if(l){const e=l.go||!l.q||!l.q.e?l.p:l.q.e;by(e,l.go?[l.p[0]+.6,l.p[1],l.p[2]+.6]:e);const c=l.p;setTimeout(()=>{C.me.yaw=face([C.me.w.x,0,C.me.w.z],c);},300);}return;}
    if(J.at!==undefined){C.travel(PLACES[J.at].p);return;}const q=this.spot(J);if(!q){C.toast('Сейчас туда не попасть');return;}by(q,q);setTimeout(()=>{C.me.yaw=face([C.me.w.x,0,C.me.w.z],q);},300);}
  track(s){this.trk=s;this.ctx.LS.set('trk',s);this.dirty=true;}
  // ── рейс ──
  landed(v){const C=this.ctx,w=WORLDS[VOY];this.shelf();this.dirty=true;if(!C.me.on||C.combat&&C.combat.on)return;this.card('Рейс '+(v+1),w.n,w.s,'Здесь новая арена. Босс: '+BOSSES[v%BOSSES.length].n+'. '+(C.TOUCH?'Нажмите «Арена»':'В бой: J'),undefined);C.Snd.fx('win');}
  card(a,b,s,x,v,len=9){if(P.mode){this.wait=()=>this.card(a,b,s,x,v,len);return;}this.wait=null;const o=this.vo;o.replaceChildren();const d=el('div');d.append(el('small','',a),el('b','',b),el('p','',s));if(x)d.append(el('p','x',x));if(v!==undefined){const c=document.createElement('canvas');c.width=220;c.height=230;drawToy(c.getContext('2d'),v,110,214,205);o.append(c);}o.append(d);o.classList.add('on');clearTimeout(this.ct);this.ct=setTimeout(()=>o.classList.remove('on'),len*1000);}
  hello(){const C=this.ctx,L=C.LS;if(L.get('ahi',0))return;L.set('ahi',1);setTimeout(()=>{if(C.me.on&&!C.combat.on)this.card('Здесь отдыхают чемпионы арены','Добро пожаловать на борт','Встаньте вдвоём против роботов: четыре волны и босс. Победили: болты, новая игрушка в каюту, и корабль летит к следующей планете. За болты сильнее оружие, напиток в баре даёт бонус на бой.',C.TOUCH?'Кнопка «Арена» слева вверху':'В бой: портал на капитанском мостике или клавиша J',undefined,16);},4200);}
  // ── табло у портала (board.js) ──
  sign(){const C=this.ctx;this.gt=new Board(C,C.K.marks.boards);if(document.fonts)document.fonts.ready.then(()=>{this.dirty=true;});}
  paint(g,c){const n=g.attributes.position.count,a=new Float32Array(n*3),q=new THREE.Color(c);for(let i=0;i<n*3;i+=3)a.set([q.r,q.g,q.b],i);g.setAttribute('color',new THREE.BufferAttribute(a,3));return new THREE.Mesh(g,this.mat||(this.mat=prop('plush').children[0].material));}
  draw(){this.gt.draw(this.lv,WORLDS[VOY]||WORLDS[0],this.ctx.combat&&this.ctx.combat.board);}
  // ── полка с игрушками в каюте: последние пятнадцать ──
  shelf(){const C=this.ctx,L=[];for(let v=this.lv;v>=0&&L.length<15;v--)L.push(v);const key=L.join();if(key===this.shk)return;this.shk=key;if(!this.sh){const s=this.sh=new THREE.Group();s.position.set(-12.50,3.8,-5.48);s.rotation.y=-PI/2;for(let r=0;r<3;r++){const b=this.paint(new THREE.BoxGeometry(1.42,.028,.20),'#7a4a2c');b.position.set(0,1.72+r*.325,.10);s.add(b);for(const x of[-1,1]){const q=this.paint(new THREE.BoxGeometry(.022,.07,.16),'#c89a4a');q.position.set(x*.60,1.675+r*.325,.085);s.add(q);}}C.world.add(s);}
    if(this.tm)for(const m of this.tm){this.sh.remove(m);m.geometry.dispose();}this.tm=L.map((v,i)=>{const m=new THREE.Mesh(toyGeo(v,C.low,.62),this.mat);m.scale.setScalar(1.12);m.position.set(((i%5)-2)*.272,1.735+(2-Math.floor(i/5))*.325,.105);m.rotation.y=((v*7)%5-2)*.09;this.sh.add(m);return m;});}
  // ── каждый кадр ──
  update(dt,vis,t){const C=this.ctx,q=this.q;for(const m of C.peers())if(!this.known.has(m.id))this.known.set(m.id,t+4);if(P.mode===this){P.eph={k:this.k};const i=C.combat.invite();if((i&&i.id)!=this.ik)this.fill();}if(q&&t>q.t&&C.me.on&&!P.mode&&!(C.combat&&C.combat.on)&&C.helm.leap(q.lv,q.mine))this.q=null;
    const h=C.zoneOf(C.cam.position.x,C.cam.position.y,C.cam.position.z);this.gt.g.visible=ZN.n;this.sh.visible=h==='k'||Math.hypot(C.cam.position.x+12.5,C.cam.position.z+5.5)<7;if(this.dirty){this.dirty=false;this.draw();this.rows();}
    if(this.wait&&!P.mode&&C.me.on)this.wait();if(C.me.on){if(this.flash&&t>this.flash[1]){this.flash=null;this.rows();}this.mark(t);}}
  rows(){const H=this.H;H.hidden=false;const h=el('div','jh');h.append(el('b','','Арена'),el('span','','бой '+(this.lv+1)),el('kbd','','J'));H.replaceChildren(h);for(let s=0;s<3;s++){const J=this.cur(s),r=el('div','jr'+(s===this.trk?' on':'')+(this.flash&&this.flash[0]===s?' fl':''));r.append(el('i'),el('span','',s===0&&this.holds()?'Отнести: '+WHO[J.who]+', '+DRINKS[J.item].n:J.t),el('em','',J.n>1?this.S[s][1]+'/'+J.n:'+'+J.r));H.append(r);}}
  // метка: где дело, за которым следим. Видна сквозь стены, у края экрана показывает, куда повернуть
  mark(t){const C=this.ctx,e=this.mk,h=this.holds();if(h!==this.hh){this.hh=h;this.rows();if(h&&this.trk!==0)this.track(0);}const J=this.trk<0?null:this.cur(this.trk),fst=!J&&!this.lv&&!C.LS.get('arn',0)&&!(C.planet&&C.planet.k),p=P.mode||C.dev.pair.slot!==null||C.dev.pair.st||C.tele&&C.tele.busy||C.combat.on||C.combat.busy||!J&&!fst?null:J?this.spot(J):tele0(C),w=C.me.w,d=p?Math.hypot(p[0]-w.x,p[2]-w.z):0,dy=p?p[1]-w.y:0;if(!p||d<(J?1.7:3.4)&&Math.abs(dy)<3){if(!e.hidden)e.hidden=true;return;}
    V.set(...p).applyMatrix4(C.cam.matrixWorldInverse);const back=V.z>-.1;V.set(...p).project(C.cam);let x=V.x,y=V.y;if(back){x=-x;y=-1.2;}const W=innerWidth,H=innerHeight,mx=1-150/W,mt=1-(H<520?110:130)/H*1.6,mb=1-150/H,q=Math.max(Math.abs(x)/mx,y>0?y/mt:-y/mb);let out=back||q>1;if(q>1){x/=q;y/=q;}e.hidden=false;e.style.transform=`translate(${((x*.5+.5)*W).toFixed(1)}px,${((.5-y*.5)*H).toFixed(1)}px)`;e.classList.toggle('out',out);if(out)e.firstChild.style.transform=`rotate(${Math.atan2(x*W,y*H)}rad)`;else e.firstChild.style.transform='';
    if(t>(this.mt||0)){this.mt=t+.2;const nm=!J?'Портал на арену':J.s===0?h?WHO[J.who]:DRINKS[J.item].n:J.t,s=(dy>2.9&&!(J&&J.w)?'2 этаж, ':dy<-1.6&&!(J&&J.w)?'1 этаж, ':'')+Math.round(d)+' м';e.children[1].textContent=nm;e.children[2].textContent=s;}}
  // ── страница «Арена» ──
  open(body){this.vo.classList.remove('on');this.root=el('div','jb');body.append(this.root);this.fill();this.ctx.pitLand().catch(()=>{});}
  close(){this.root=null;}
  key(c,on){if(!on)return;if(c==='KeyJ')this.ctx.leave();if(c==='Enter')this.fight();}
  fight(){this.ctx.LS.set('arn',1);this.ctx.combat.start();}
  fill(){const o=this.root,C=this.ctx;if(!o||P.mode!==this)return;const sc=o.scrollTop,redo=()=>this.fill(),[v,Z]=this.head(redo),G=this.guns(redo),L=this.list(redo),A=this.shelfBox(redo);const c1=el('div','jc1'),c2=el('div','jc2');c1.append(G);c2.append(L,A);o.replaceChildren(v,...(Z?[Z]:[]),c1,c2);o.scrollTop=sc;}
  // какой бой: планета, босс, режим
  head(redo){const C=this.ctx,B=C.combat,lv=this.lv,w=WORLDS[VOY]||WORLDS[0],inv=B.invite();this.ik=inv&&inv.id;
    const v=el('section','jv'),c=document.createElement('canvas');c.width=c.height=220;disc(c.getContext('2d'),110,110,50,w);const d=el('div');const set=lastSet(C.LS),md=inv?(Array.isArray(inv.x.M)?inv.x.M[0]?2:1:0):set.md,duel=C.LS.get('duel',null);d.append(el('small','',md?'Планета '+w.n:'Бой '+(lv+1)+(lv?', побед: '+lv:'')),el('b','',md?MODES[md].n:w.n),el('p','',md===0?'Четыре волны роботов и босс: '+BOSSES[lv%BOSSES.length].n+'. Победа: болты, новая игрушка и следующая планета. Проиграли: ничего не пропадает.':'Кто первым наберёт очки, тот и победил. Оружие открыто всё и у всех одинаковое. Выбили: через пару секунд вы снова в бою.'));if(md===2&&Array.isArray(duel))d.append(el('p','','Счёт ваших встреч: '+(duel[0]|0)+' : '+(duel[1]|0)));const bs=!md&&B.arms.boost&&BOOST[B.arms.boost];if(!md)d.append(el('p','n',bs?'Бонус от напитка: '+bs.n+', '+bs.s:'Выпейте или съешьте что-нибудь в баре: будет бонус на бой'));const go=btn(inv?'Присоединиться: '+(inv.n||'второй игрок')+' уже там':'В бой!',()=>this.fight(),'jgo');v.append(c,d,go);
    // какой бой: волны, вместе против команды, друг против друга
    const Z=el('section','jm');if(!inv){const save=o=>{C.LS.set('mode',{...set,...o});redo();},ch=(L,cur,f)=>{const g=el('div','jmc');L.forEach(([n,k])=>{const b=btn(n,()=>f(k));b.setAttribute('aria-pressed',k===cur);g.append(b);});return g;},row=(s,...q)=>{const r=el('div','jmr');r.append(el('span','',s),...q);return r;},K=el('div','jmk');MODES.forEach((m,i)=>{const b=btn('',()=>save({md:i}));b.append(el('b','',m.n),el('small','',m.s));b.setAttribute('aria-pressed',i===md);K.append(b);});Z.append(K);if(md){const k=md===2?'vz':'sz';Z.append(row('Игроков в команде',ch([[md===2?'1 на 1':'1 на 1',1],['2 на 2',2],['3 на 3',3]],set[k],q=>save({[k]:q}))),row('Роботы',ch(SKILL.map((n,i)=>[n,i]),set.bl,q=>save({bl:q}))),el('small','','Пустые места займут роботы. До четырёх человек, команду можно сменить в капсуле перед прыжком'));}}
    return[v,inv?null:Z];}
  // оружейная
  guns(redo){const C=this.ctx,B=C.combat;const G=el('section','jw');G.append(el('h3','','Оружейная'),el('small','','Всё, что куплено и усилено, остаётся навсегда. Какие пять взять с собой, выбирают в меню: '+(C.TOUCH?'три полоски вверху':'Esc')+', «Снаряжение»'));const row=(k,name,lvl,desc,val,pic)=>{const r=el('div','jwr'),x=el('div'),own=lvl>=0,cost=B.arms.cost(k);if(pic)r.append(pic);else r.append(el('i','jwi '+k));x.append(el('b','',name+(lvl>0?' +'+lvl:'')),el('small','',desc),el('span','',val));const b=btn('',()=>{if(B.arms.up(k)){C.Snd.fx('win',null,.6);redo();}else C.toast('Не хватает '+pl(cost-P.bolts,'болта','болтов','болтов')+'. Победите на арене или выполните поручение');});b.append(el('span','',own?'Усилить':'Купить'),el('em','',String(cost)));b.classList.toggle('no',P.bolts<cost);r.append(x,b);G.append(r);};
    const f=v=>String(Math.round(v*10)/10).replace('.',',');GUNS.forEach((g,i)=>{const l=B.arms.g[i],a=B.arms.dmg(i,Math.max(0,l))*g.pel,b=B.arms.dmg(i,l+1)*g.pel;const m=(g.use||1);row(i,g.n,l,g.s,l<0?'урон '+f(a*m):'урон '+f(a*m)+' → '+f(b*m),this.icon(i));});row('hp','Здоровье',B.arms.hp,'Сколько ударов вы выдержите',B.arms.maxHp+' → '+(B.arms.maxHp+15));row('sh','Щит',B.arms.sh,'Сам восстанавливается, если не попадают',B.arms.maxSh+' → '+(B.arms.maxSh+10));
    return G;}
  // поручения
  list(redo){const L=el('section','jl');L.append(el('h3','','Поручения жителей'),el('small','','Подработка между боями: болты на оружие'));for(let s=0;s<3;s++){const J=this.cur(s),q=this.S[s],r=el('article','jc');r.dataset.s=s;const x=el('div');x.append(el('b','',s===0&&this.holds()?'Отнести: '+WHO[J.who]+', '+DRINKS[J.item].n:J.t),el('small','',s===0&&this.holds()?'Метка в зале покажет, где '+WHO[J.who]:J.sub));if(J.n>1){const b=el('div','jp'),i=el('i');i.style.width=100*q[1]/J.n+'%';b.append(i);x.append(b,el('small','',(J.max?'Лучший результат: ':'Готово: ')+q[1]+' из '+J.n));}const two=this.duo(),a=el('div','ja');a.append(btn('Перенестись',()=>this.goTo(J),'go'),btn(this.trk===s?'Метка здесь':'Показать дорогу',()=>{this.track(this.trk===s?-1:s);redo();}),btn('Другое',()=>{this.skip(s);redo();}));a.children[1].setAttribute('aria-pressed',this.trk===s);r.append(el('em','','+'+Math.round(J.r*(two?1.5:1))),x,a);L.append(r);}
    return L;}
  // коллекция игрушек
  shelfBox(redo){const lv=this.lv;const A=el('section','jt'),n=lv+1;A.append(el('h3','',pl(n,'игрушка','игрушки','игрушек')+' в коллекции'),el('small','','Каждая победа приносит новую. Последние стоят на полке в вашей каюте'));const g=el('div','jg');const max=Math.min(n,this.all||12);for(let k=0;k<max;k++){const i=lv-k,f=el('figure'),e=document.createElement('canvas');e.width=150;e.height=160;const nm=drawToy(e.getContext('2d'),i,75,150,140);f.append(e,el('figcaption','',nm));f.title=nm;g.append(f);}{const f=el('figure','q'),e=document.createElement('canvas');e.width=150;e.height=160;drawToy(e.getContext('2d'),lv+1,75,150,140,'#0d090c');f.append(e,el('figcaption','','За победу над боссом'));g.prepend(f);}A.append(g);if(n>max)A.append(btn('Показать ещё',()=>{this.all=(this.all||12)+48;redo();}));
    return A;}
  // картинка оружия: снимок настоящей модели, один раз
  icon(i){const im=el('img','jwi');im.alt='';im.width=132;im.height=66;const k=GUNS[i].k,I=this.ic||(this.ic={});if(!I[k]){try{const C=this.ctx,R=C.renderer,W=264,H=132,rt=new THREE.WebGLRenderTarget(W,H,{samples:4}),sc=new THREE.Scene(),g=prop(k),old=R.getRenderTarget(),cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha();g.rotation.set(0,PI/2+.35,.05);sc.add(g);sc.add(new THREE.HemisphereLight(0xffffff,0x554466,2.4));g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),m=b.getCenter(V),z=Math.max((b.max.x-b.min.x)/2,(b.max.y-b.min.y))*1.08,cam=new THREE.OrthographicCamera(-z,z,z/2,-z/2,.01,10);cam.position.set(m.x,m.y,m.z+3);cam.updateMatrixWorld();R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam);const px=new Uint8Array(W*H*4);R.readRenderTargetPixels(rt,0,0,W,H,px);R.setRenderTarget(old);R.setClearColor(cc,ca);rt.dispose();const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),D=q.createImageData(W,H),s=v=>255*Math.pow(v/255,1/2.2);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=(y*W+x)*4,e=((H-1-y)*W+x)*4;for(let n=0;n<3;n++)D.data[e+n]=s(px[a+n]);D.data[e+3]=px[a+3];}q.putImageData(D,0,0);I[k]=c.toDataURL();}catch(e){console.warn('картинка оружия',e);I[k]='data:,';}}im.src=I[k];return im;}
  peer(){return{a:{k:'use',R:{p:[-.10,1.16,.36],n:[0,.6,-1],f:[.3,.6,.6],grip:'flat'},hp:.2}};}
}
