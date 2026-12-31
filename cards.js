// Карточный стол: «Дурак подкидной» на 2-4 места. Правила в durak.js, здесь показ, сеть и ходы капитана.
import * as D from './durak.js';import {P,pub,say,el,btn,earn,nameOf} from './play.js';
export const CAP='Капитан Штиль',BOT2='Гек';const bot=id=>id==='b1'||id==='b2',RED=k=>k>1;
export class Cards{
  constructor(ctx,T){Object.assign(this,{ctx,T,k:'c',kind:'cards',title:'Подкидной дурак',pl:[],s:null,wait:0,paid:-1,gn:0});P.hooks.c=(d)=>this.recv(d);}
  pack(){return[this.pl,this.s?D.packS(this.s):0,this.gn];}
  recv(d){if(!Array.isArray(d)||!Array.isArray(d[0]))return false;const pl=d[0].slice(0,4).map(x=>String(x).slice(0,16));let s=null;if(d[1]){s=D.unpackS(d[1]);if(!s||s.h.length!==pl.length)return false;}this.pl=pl;this.gn=+d[2]||0;this.set(s);return true;}
  send(){pub('c',this.pack());}
  live(id){return bot(id)||id===this.ctx.myId?bot(id)||P.mode===this:this.ctx.peers().some(m=>m.id===id&&m.x&&m.x.k==='c');}
  name(id){return id==='b1'?CAP:id==='b2'?BOT2:id===this.ctx.myId?'Вы':nameOf(id)||'Гость';}
  get me(){return this.pl.indexOf(this.ctx.myId);}
  open(body,tools){this.body=body;this.box=el('div','cards');body.append(this.box);this.sel=-1;this.old='';
    this.t1=btn('Новая партия',()=>this.deal());this.t2=btn('',()=>{const cap=this.pl.includes('b1');this.pl=this.pl.filter(x=>x!=='b1');if(!cap)this.pl.push('b1');this.send();this.draw();});tools.append(this.t2,this.t1);
    const id=this.ctx.myId;if(!this.playing()||!this.pl.some(x=>!bot(x)&&this.live(x)&&x!==id)){this.s=null;this.pl=this.pl.filter(x=>x!==id&&!bot(x)&&this.live(x));this.pl.push(id);if(this.pl.length<2)this.pl.push('b1');this.send();}
    else if(!this.pl.includes(id)&&this.pl.length<4)this.queue=true;this.draw();}
  close(){this.queue=false;if(!this.playing()){this.pl=this.pl.filter(x=>x!==this.ctx.myId);this.s=null;this.send();}}
  playing(){return!!this.s&&this.s.ph==='play';}
  deal(){const pl=this.pl.filter(x=>this.live(x));if(!pl.includes(this.ctx.myId))pl.push(this.ctx.myId);for(const m of this.ctx.peers())if(m.x&&m.x.k==='c'&&!pl.includes(m.id)&&pl.length<4)pl.push(m.id);if(pl.length<2)pl.push('b1');const lost=this.s&&this.s.ph==='over'&&this.s.loser>=0?pl.indexOf(this.pl[this.s.loser]):-1;this.pl=pl;this.gn++;this.set(D.deal(pl.map(()=>''),Math.random,lost<0?-1:(lost+pl.length-1)%pl.length));this.send();this.ctx.Snd.fx('shuf');}
  set(s){const was=this.s;this.s=s;this.wait=0;if(P.mode===this){if(s&&was&&s.ph==='play'&&JSON.stringify(s.t)!==JSON.stringify(was.t))this.ctx.Snd.fx('card');if(s&&s.ph==='over'&&this.paid!==this.gn){this.paid=this.gn;const m=this.me;if(m>=0){if(s.loser===m){this.ctx.Snd.fx('lose');}else if(s.loser>=0){this.ctx.Snd.fx('win');earn(this.pl.length>2?35:25,'В дураках '+this.name(this.pl[s.loser])+'.');}}}this.draw();}}
  act(a,c,j){const m=this.me;if(m<0||!this.s)return;const s=D.play(this.s,m,a,c,j);if(!s){this.ctx.Snd.fx('tv',null,.3);return;}this.set(s);this.send();}
  card(c,cls='',f){const e=f?btn('',f,'card '+cls):el('div','card '+cls);if(c<0){e.classList.add('back');return e;}const s=D.su(c);if(RED(s))e.classList.add('red');e.append(el('b','',D.RANK[D.rk(c)]),el('i','',D.SUIT[s]));e.setAttribute('aria-label',D.RANK[D.rk(c)]+' '+['пики','трефы','бубны','червы'][s]);return e;}
  draw(){if(P.mode!==this)return;const b=this.box,s=this.s,m=this.me;b.replaceChildren();const others=this.pl.map((id,i)=>[id,i]).filter(([id])=>id!==this.ctx.myId);
    if(m>0)others.sort((a,c)=>((a[1]-m+9*this.pl.length)%this.pl.length)-((c[1]-m+9*this.pl.length)%this.pl.length));
    const top=el('div','row');for(const[id,i]of others){const d=el('div','seat'+(s&&s.ph==='play'&&(s.f===i||s.a===i)?' on':''));d.append(el('b','',this.name(id)));if(s){const f=el('div','fan');for(let k=0;k<Math.min(s.h[i].length,10);k++)f.append(this.card(-1,'xs'));d.append(f,el('span','',s.h[i].length?s.h[i].length+(s.ph==='play'?s.f===i?', отбивается':s.a===i?', ходит':'':''):'вышел'));}else d.append(el('span','',bot(id)?'готов играть':'за столом'));top.append(d);}b.append(top);
    const mid=el('div','mid');if(s){const dk=el('div','deck');if(s.d.length){const tr=this.card(s.d[0],'trump');dk.append(tr);if(s.d.length>1)dk.append(this.card(-1,'pile'));dk.append(el('span','',s.d.length));}else dk.append(el('span','suit'+(RED(s.k)?' red':''),D.SUIT[s.k]));mid.append(dk);
      const t=el('div','table');s.t.forEach(([a,d],j)=>{const q=el('div','pair');q.append(this.card(a,'',m===s.f&&d<0&&this.sel>=0?()=>{const c=this.sel;this.sel=-1;this.act('c',c,j);}:null));if(d>=0)q.append(this.card(d,'over'));t.append(q);});mid.append(t);}
    else mid.append(el('p','lead',this.queue?'Партия идёт. Сядете за неё со следующей раздачи.':'Козырь бьёт всё, шестёрок не жалко. Кто остался с картами, тот и дурак.'),btn('Раздать карты',()=>this.deal(),'big'));b.append(mid);
    this.t1.hidden=!s;this.t2.hidden=this.playing();this.t2.textContent=this.pl.includes('b1')?'Без капитана':'Позвать капитана';this.t2.hidden=this.t2.hidden||this.pl.filter(x=>!bot(x)).length<2;
    if(s&&m>=0){const act=el('div','acts'),op=s.t.some(q=>q[1]<0);if(s.ph==='play'){if(m===s.f&&op&&!s.take)act.append(btn('Беру',()=>this.act('take')));if(m!==s.f&&s.t.length&&!s.p[m]&&(s.take||!op))act.append(btn(s.take?'Пусть берёт':'Бито',()=>this.act('pass')));}else act.append(btn('Раздать ещё',()=>this.deal(),'big'));b.append(act);
      const hand=el('div','hand'),h=[...s.h[m]].sort((x,y)=>(D.su(x)===s.k)-(D.su(y)===s.k)||D.su(x)-D.su(y)||D.rk(x)-D.rk(y));hand.style.setProperty('--n',Math.max(6,h.length));for(const c of h){const can=m===s.f?D.canBeat(s,m,c)>=0:D.canAdd(s,m,c);const open=s.t.filter(q=>q[1]<0&&D.beats(c,q[0],s.k)).length;hand.append(this.card(c,(can?'can':'no')+(this.sel===c?' sel':''),()=>{if(m===s.f&&open>1){this.sel=this.sel===c?-1:c;this.draw();return;}this.sel=-1;this.act('c',c);}));}b.append(hand);}
    this.say();}
  say(){const s=this.s,m=this.me;if(!s){say('');return;}if(s.ph==='over'){say(s.loser<0?'Ничья: карты кончились у обоих':s.loser===m?'Вы остались в дураках':'В дураках '+this.name(this.pl[s.loser]));return;}if(m<0){say('Партия идёт, вы смотрите');return;}
    const op=s.t.some(q=>q[1]<0);say(m===s.f?s.take?'Вы берёте. Вам могут подкинуть ещё':!s.t.length?'Ждите хода':this.sel>=0?'Выберите карту, которую бьёте':op?'Отбивайтесь или берите':'Отбились! Ждём, не подкинут ли ещё':s.t.length?s.p[m]?'Ждём остальных':'Можно подкинуть карту того же достоинства':m===s.a?'Ваш ход':'Ходит '+this.name(this.pl[s.a]));}
  update(dt,vis,now){if(P.mode!==this)return;P.eph={k:'c'};const s=this.s;if(!s||s.ph!=='play')return;
    // кто ушёл из-за стола, за того доигрывает Гек
    const hum=this.pl.filter(x=>!bot(x)&&this.live(x)).sort();if(hum[0]!==this.ctx.myId)return;
    const gone=this.pl.findIndex(x=>!bot(x)&&!this.live(x));if(gone>=0){this.miss=(this.miss||0)+dt;if(this.miss>9){this.miss=0;this.pl[gone]=this.pl.includes('b2')?'b1':'b2';this.send();this.draw();}}else this.miss=0;
    this.wait+=dt;if(this.wait<1.15)return;
    for(let i=0;i<this.pl.length;i++)if(bot(this.pl[i])){const mv=D.think(s,i);if(!mv)continue;const n=D.play(s,i,...mv);if(!n)continue;this.set(n);this.send();return;}void now;}
  cam(cam,dt,t){const T=this.T,a=Math.atan2(this.ctx.me.w.x-T.x,this.ctx.me.w.z-T.z);cam.up.set(0,1,0);cam.position.set(T.x+Math.sin(a)*1.05,1.42+Math.sin(t*.7)*.004,T.z+Math.cos(a)*1.05);cam.lookAt(T.x-Math.sin(a)*.5,.92,T.z-Math.cos(a)*.5);}
}
